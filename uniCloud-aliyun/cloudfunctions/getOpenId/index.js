'use strict'

let authModule
try {
  authModule = require('whichbar-auth')
} catch (err) {
  authModule = require('../common/whichbar-auth')
}
const { resolveOpenid } = authModule

exports.main = async (event, context) => {
  let auth
  try {
    auth = await resolveOpenid(event, context)
  } catch (err) {
    return {
      success: false,
      openid: '',
      uid: '',
      message: err.message || '获取 openid 失败'
    }
  }

  const openid = auth.openid

  console.log('getOpenId result:', {
    hasOpenid: Boolean(openid),
    uid: auth.uid || ''
  })

  return {
    success: Boolean(openid),
    openid,
    uid: auth.uid || '',
    message: openid ? '已获取 openid' : '未获取到 openid，请确认使用微信小程序端并已关联 uniCloud 服务空间'
  }
}
