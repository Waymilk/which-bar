import { UNICLOUD_SPACE } from './constants'

let cloudInstance = null

function getCloudInstance() {
  if (cloudInstance) {
    return cloudInstance
  }

  const shouldInitManually =
    UNICLOUD_SPACE.manualInit &&
    UNICLOUD_SPACE.spaceId &&
    uniCloud.init &&
    (UNICLOUD_SPACE.provider !== 'aliyun' || UNICLOUD_SPACE.clientSecret)

  if (shouldInitManually) {
    const config = {
      provider: UNICLOUD_SPACE.provider,
      spaceId: UNICLOUD_SPACE.spaceId
    }

    if (UNICLOUD_SPACE.clientSecret) {
      config.clientSecret = UNICLOUD_SPACE.clientSecret
    }

    cloudInstance = uniCloud.init(config)
    return cloudInstance
  }

  return uniCloud
}

export async function callCloudFunction(name, data = {}) {
  try {
    const cloud = getCloudInstance()
    const res = await cloud.callFunction({
      name,
      data,
      timeout: 20000
    })

    if (res.result && res.result.success === false) {
      throw new Error(res.result.message || '请求失败')
    }

    return res.result
  } catch (err) {
    console.error(`[cloud:${name}]`, err)
    uni.showToast({
      title: err.message || '请求失败',
      icon: 'none'
    })
    throw err
  }
}
