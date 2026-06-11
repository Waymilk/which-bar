'use strict'

let authModule
try {
  authModule = require('whichbar-auth')
} catch (err) {
  authModule = require('../common/whichbar-auth')
}
const { resolveOpenid } = authModule

const db = uniCloud.database()
const ADMIN_OPENIDS = [
	'o4nEu1IqYbQWVMd_fBFrW2KkBqL4'
  // TODO: 在这里填入管理员 openid
]

exports.main = async (event, context) => {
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
  const bar = event.bar || {}

  if (!openid) {
    return {
      success: false,
      message: '无法获取用户 openid'
    }
  }

  if (ADMIN_OPENIDS.length > 0 && !ADMIN_OPENIDS.includes(openid)) {
    return {
      success: false,
      message: '暂无管理权限'
    }
  }

  if (!bar.name) {
    return {
      success: false,
      message: '请填写酒吧名'
    }
  }

  const now = Date.now()
  const data = {
    name: bar.name,
    area: bar.area || '',
    address: bar.address || '',
    avgPrice: Number(bar.avgPrice) || 0,
    score: Number(bar.score) || 0,
    coverImage: bar.coverImage || '',
    musicType: bar.musicType || '',
    tags: Array.isArray(bar.tags) ? bar.tags : [],
    warnings: Array.isArray(bar.warnings) ? bar.warnings : [],
    description: bar.description || '',
    likeCount: Number(bar.likeCount) || 0,
    dislikeCount: Number(bar.dislikeCount) || 0,
    checkinCount: Number(bar.checkinCount) || 0,
    wantCount: Number(bar.wantCount) || 0,
    groupQrImage: bar.groupQrImage || '',
    hostWechat: bar.hostWechat || '',
    updatedAt: now
  }

  if (bar._id) {
    await db.collection('bars').doc(bar._id).update(data)
    return {
      success: true,
      barId: bar._id
    }
  }

  const addRes = await db.collection('bars').add({
    ...data,
    createdAt: now
  })

  return {
    success: true,
    barId: addRes.id
  }
}
