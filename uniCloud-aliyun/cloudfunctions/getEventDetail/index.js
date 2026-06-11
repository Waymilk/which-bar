'use strict'

const db = uniCloud.database()
const JOIN_THRESHOLD = 3

exports.main = async (event) => {
  const eventId = event.eventId
  if (!eventId) {
    return {
      success: false,
      message: '缺少 eventId'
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

  const barRes = await db.collection('bars').doc(currentEvent.barId).get()
  const bar = barRes.data && barRes.data[0]
  const membersRes = await db.collection('event_members').where({
    eventId,
    status: 'joined'
  }).orderBy('createdAt', 'asc').get()

  const members = membersRes.data || []
  const joinedCount = members.length || currentEvent.joinedCount || 0
  const threshold = currentEvent.joinThreshold || JOIN_THRESHOLD
  const isFormed = joinedCount >= threshold

  return {
    success: true,
    event: {
      ...currentEvent,
      joinedCount
    },
    bar,
    members,
    joinedCount,
    isFormed,
    needCount: Math.max(threshold - joinedCount, 0)
  }
}
