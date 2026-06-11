'use strict'

let authModule
try {
  authModule = require('whichbar-auth')
} catch (err) {
  authModule = require('../common/whichbar-auth')
}
const { resolveOpenid } = authModule

const db = uniCloud.database()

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
  if (!openid) {
    return {
      success: false,
      message: '无法获取用户 openid'
    }
  }

  const data = {
    openid,
    resultType: event.resultType || '',
    answers: Array.isArray(event.answers) ? event.answers : [],
    recommendedBarIds: Array.isArray(event.recommendedBarIds) ? event.recommendedBarIds : [],
    createdAt: Date.now()
  }

  const addRes = await db.collection('mbti_results').add(data)

  return {
    success: true,
    resultId: addRes.id
  }
}
