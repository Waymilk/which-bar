'use strict'

let authModule
try {
  authModule = require('whichbar-auth')
} catch (err) {
  authModule = require('../common/whichbar-auth')
}
const { resolveOpenid } = authModule

const db = uniCloud.database()
const dbCmd = db.command
const ACTION_TYPES = ['like', 'dislike', 'checkin', 'want']

function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getThisSaturday() {
  const now = new Date()
  const day = now.getDay()
  const diff = day === 6 ? 0 : (6 - day + 7) % 7
  const saturday = new Date(now)
  saturday.setDate(now.getDate() + diff)
  return formatDate(saturday)
}

function getActionKey(actionType) {
  if (actionType === 'checkin') {
    return formatDate(new Date())
  }
  if (actionType === 'want') {
    return getThisSaturday()
  }
  return 'once'
}

function getCountField(actionType) {
  return `${actionType}Count`
}

async function getBar(barId) {
  const barRes = await db.collection('bars').doc(barId).get()
  return barRes.data && barRes.data[0]
}

exports.main = async (event, context) => {
  const barId = event.barId
  const actionType = event.actionType

  if (!barId || !ACTION_TYPES.includes(actionType)) {
    return {
      success: false,
      message: '缺少或不支持的操作参数'
    }
  }

  let auth
  try {
    auth = await resolveOpenid(event, context)
  } catch (err) {
    return {
      success: false,
      message: err.message || '无法获取用户 openid'
    }
  }

  const openid = auth.openid
  if (!openid) {
    return {
      success: false,
      message: '无法获取用户 openid'
    }
  }

  const bar = await getBar(barId)
  if (!bar) {
    return {
      success: false,
      message: '酒吧不存在'
    }
  }

  const actionKey = getActionKey(actionType)
  const now = Date.now()

  if (actionType === 'like' || actionType === 'dislike') {
    const oppositeType = actionType === 'like' ? 'dislike' : 'like'
    const oppositeRes = await db.collection('bar_actions').where({
      barId,
      openid,
      actionType: oppositeType,
      actionKey: 'once',
      status: 'active'
    }).limit(1).get()

    if (oppositeRes.data && oppositeRes.data.length) {
      await db.collection('bar_actions').doc(oppositeRes.data[0]._id).update({
        status: 'cancelled',
        updatedAt: now
      })
      await db.collection('bars').doc(barId).update({
        [getCountField(oppositeType)]: dbCmd.inc(-1),
        updatedAt: now
      })
    }
  }

  const existsRes = await db.collection('bar_actions').where({
    barId,
    openid,
    actionType,
    actionKey,
    status: 'active'
  }).limit(1).get()

  if (existsRes.data && existsRes.data.length) {
    return {
      success: true,
      alreadyDone: true,
      bar: await getBar(barId)
    }
  }

  await db.collection('bar_actions').add({
    barId,
    openid,
    actionType,
    actionKey,
    status: 'active',
    createdAt: now,
    updatedAt: now
  })

  await db.collection('bars').doc(barId).update({
    [getCountField(actionType)]: dbCmd.inc(1),
    updatedAt: now
  })

  return {
    success: true,
    alreadyDone: false,
    bar: await getBar(barId)
  }
}
