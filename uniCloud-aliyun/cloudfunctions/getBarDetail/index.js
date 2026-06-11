'use strict'

const db = uniCloud.database()
const JOIN_THRESHOLD = 3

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

async function ensureEvent(bar) {
  const date = getThisSaturday()
  const eventsRes = await db.collection('events').where({
    barId: bar._id,
    date
  }).limit(1).get()

  if (eventsRes.data && eventsRes.data.length) {
    return eventsRes.data[0]
  }

  const now = Date.now()
  const eventData = {
    barId: bar._id,
    date,
    title: `本周六 ${bar.name} 酒局`,
    status: 'open',
    joinThreshold: JOIN_THRESHOLD,
    joinedCount: 0,
    groupQrImage: bar.groupQrImage || '',
    hostWechat: bar.hostWechat || '',
    createdAt: now,
    updatedAt: now
  }
  const addRes = await db.collection('events').add(eventData)
  return {
    _id: addRes.id,
    ...eventData
  }
}

exports.main = async (event) => {
  const barId = event.barId
  if (!barId) {
    return {
      success: false,
      message: '缺少 barId'
    }
  }

  const barRes = await db.collection('bars').doc(barId).get()
  const bar = barRes.data && barRes.data[0]
  if (!bar) {
    return {
      success: false,
      message: '酒吧不存在'
    }
  }

  const reviewsRes = await db.collection('reviews').where({ barId }).orderBy('createdAt', 'desc').get()
  const currentEvent = await ensureEvent(bar)

  return {
    success: true,
    bar,
    reviews: reviewsRes.data || [],
    event: currentEvent,
    joinedCount: currentEvent.joinedCount || 0
  }
}
