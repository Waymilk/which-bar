'use strict'

const https = require('https')

const WECHAT_APPID = 'wx85fc461ec94f14c0'
const WECHAT_APP_SECRET = process.env.WECHAT_APP_SECRET || ''

function requestJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let raw = ''
        res.on('data', (chunk) => {
          raw += chunk
        })
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw))
          } catch (err) {
            reject(new Error('微信登录返回解析失败'))
          }
        })
      })
      .on('error', reject)
  })
}

async function getOpenidByCode(code) {
  if (!code) {
    return ''
  }

  if (!WECHAT_APP_SECRET) {
    throw new Error('云函数未配置微信 AppSecret，请先在 uniCloud-aliyun/cloudfunctions/common/whichbar-auth/index.js 填入 WECHAT_APP_SECRET 后重新部署')
  }

  const params = new URLSearchParams({
    appid: WECHAT_APPID,
    secret: WECHAT_APP_SECRET,
    js_code: code,
    grant_type: 'authorization_code'
  })
  const res = await requestJson(`https://api.weixin.qq.com/sns/jscode2session?${params.toString()}`)

  if (res.errcode) {
    throw new Error(res.errmsg || `微信登录失败：${res.errcode}`)
  }

  return res.openid || ''
}

async function resolveOpenid(event = {}, context = {}) {
  const userInfo = uniCloud.getCurrentUserInfo ? uniCloud.getCurrentUserInfo() : {}
  const openid =
    context.OPENID ||
    context.OPENID_MP_WEIXIN ||
    context.openid ||
    userInfo.OPENID ||
    userInfo.openId ||
    userInfo.openid ||
    ''

  if (openid) {
    return {
      openid,
      uid: userInfo.uid || context.uid || ''
    }
  }

  return {
    openid: await getOpenidByCode(event.code),
    uid: userInfo.uid || context.uid || ''
  }
}

module.exports = {
  resolveOpenid
}
