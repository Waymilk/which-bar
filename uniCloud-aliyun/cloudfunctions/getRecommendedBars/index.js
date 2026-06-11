'use strict'

const db = uniCloud.database()

const TYPE_TAGS = {
  微醺社交型: ['适合聊天', '氛围轻松'],
  蹦迪释放型: ['音乐不错', '蹦迪', '热闹'],
  安静独饮型: ['安静', '小酌', '低噪音'],
  猎奇探索型: ['新店', '特色酒', '主题酒吧'],
  酒桌控场型: ['适合多人', '游戏', '热闹'],
  暧昧氛围型: ['灯光好', '适合约会', '氛围感']
}

function scoreBar(bar, tags) {
  const barTags = Array.isArray(bar.tags) ? bar.tags : []
  return tags.reduce((score, tag) => score + (barTags.includes(tag) ? 1 : 0), 0)
}

exports.main = async (event) => {
  const resultType = event.resultType || '微醺社交型'
  const tags = TYPE_TAGS[resultType] || TYPE_TAGS.微醺社交型
  const barsRes = await db.collection('bars').get()
  const bars = (barsRes.data || [])
    .map((bar) => ({
      ...bar,
      matchScore: scoreBar(bar, tags)
    }))
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore
      return (Number(b.likeCount) || 0) - (Number(a.likeCount) || 0)
    })
    .slice(0, 3)

  return {
    success: true,
    bars
  }
}
