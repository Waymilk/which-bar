export function loginByWeixin() {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',
      success: (res) => resolve(res.code || ''),
      fail: reject
    })
  })
}

export async function getWeixinLoginCode() {
  const code = await loginByWeixin()

  if (!code) {
    throw new Error('微信登录 code 获取失败，请确认在微信小程序端运行')
  }

  return code
}
