'use strict'

const db = uniCloud.database()

function getNumber(value) {
  return Number(value) || 0
}

function getHotScore(bar) {
  return getNumber(bar.wantCount) * 3 + getNumber(bar.checkinCount) * 2 + getNumber(bar.likeCount) - getNumber(bar.dislikeCount)
}

function sortBars(bars, rankType) {
  const sorted = [...bars]
  if (rankType === 'good') {
    return sorted.sort((a, b) => getNumber(b.likeCount) - getNumber(b.dislikeCount) - (getNumber(a.likeCount) - getNumber(a.dislikeCount)))
  }
  if (rankType === 'warning') {
    return sorted.sort((a, b) => getNumber(b.dislikeCount) - getNumber(a.dislikeCount))
  }
  if (rankType === 'checkin') {
    return sorted.sort((a, b) => getNumber(b.checkinCount) - getNumber(a.checkinCount))
  }
  return sorted.sort((a, b) => getHotScore(b) - getHotScore(a))
}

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

exports.main = async (event) => {
  const area = event.area || '全部'
  const rankType = event.rankType || 'hot'
  const where = area && area !== '全部' ? { area } : {}
  const date = getThisSaturday()

  console.log('[getBars] start', { area, rankType, date })
  const barsRes = await db.collection('bars').where(where).get()
  const bars = barsRes.data || []
  const barIds = bars.map((bar) => bar._id)
  console.log('[getBars] bars loaded', { count: bars.length })

  let events = []
  if (barIds.length) {
    try {
      const eventsRes = await db.collection('events').where({
        date,
        barId: db.command.in(barIds)
      }).get()
      events = eventsRes.data || []
      console.log('[getBars] events loaded', { count: events.length })
    } catch (err) {
      console.error('[getBars] events query failed', err)
      events = []
    }
  }

  const eventMap = events.reduce((map, item) => {
    map[item.barId] = item
    return map
  }, {})

  const merged = bars
    .map((bar) => {
      const eventItem = eventMap[bar._id] || {}
      return {
        ...bar,
        likeCount: getNumber(bar.likeCount),
        dislikeCount: getNumber(bar.dislikeCount),
        checkinCount: getNumber(bar.checkinCount),
        wantCount: getNumber(bar.wantCount),
        eventId: eventItem._id || '',
        joinedCount: eventItem.joinedCount || 0
      }
    })

  return {
    success: true,
    bars: sortBars(merged, rankType)
  }
}
