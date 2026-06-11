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

function getThisSaturday() {
  const now = new Date()
  const day = now.getDay()
  const diff = day === 6 ? 0 : (6 - day + 7) % 7
  const saturday = new Date(now)
  saturday.setDate(now.getDate() + diff)
  const y = saturday.getFullYear()
  const m = String(saturday.getMonth() + 1).padStart(2, '0')
  const d = String(saturday.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

exports.main = async (event, context) => {
  const { barId, eventId, nickname = '匿名群友', gender = 'unknown', anonymous = true } = event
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

  if (!barId || !eventId) {
    return {
      success: false,
      message: '缺少报名参数'
    }
  }

  if (!openid) {
    return {
      success: false,
      message: '无法获取用户 openid'
    }
  }

  const eventRes = await db.collection('events').doc(eventId).get()
  const currentEvent = eventRes.data && eventRes.data[0]
  if (!currentEvent) {
    return {
      success: false,
      message: '酒局不存在'
    }
  }

  const memberRes = await db.collection('event_members').where({
    eventId,
    openid,
    status: 'joined'
  }).limit(1).get()

  if (memberRes.data && memberRes.data.length) {
    return {
      success: true,
      alreadyJoined: true,
      joinedCount: currentEvent.joinedCount || 0
    }
  }

  const now = Date.now()
  await db.collection('event_members').add({
    eventId,
    barId,
    openid,
    nickname,
    gender,
    anonymous,
    status: 'joined',
    createdAt: now
  })

  await db.collection('events').doc(eventId).update({
    joinedCount: dbCmd.inc(1),
    updatedAt: now
  })

  const actionKey = getThisSaturday()
  const wantRes = await db.collection('bar_actions').where({
    barId,
    openid,
    actionType: 'want',
    actionKey,
    status: 'active'
  }).limit(1).get()

  if (!wantRes.data || !wantRes.data.length) {
    await db.collection('bar_actions').add({
      barId,
      openid,
      actionType: 'want',
      actionKey,
      status: 'active',
      createdAt: now,
      updatedAt: now
    })
    await db.collection('bars').doc(barId).update({
      wantCount: dbCmd.inc(1),
      updatedAt: now
    })
  }

  const updatedRes = await db.collection('events').doc(eventId).get()
  const updatedEvent = updatedRes.data && updatedRes.data[0]

  return {
    success: true,
    alreadyJoined: false,
    joinedCount: (updatedEvent && updatedEvent.joinedCount) || ((currentEvent.joinedCount || 0) + 1)
  }
}
