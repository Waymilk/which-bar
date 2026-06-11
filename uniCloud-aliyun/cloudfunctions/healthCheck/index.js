'use strict'

const db = uniCloud.database()

async function checkCollection(name) {
  try {
    const res = await db.collection(name).limit(1).get()
    return {
      name,
      ok: true,
      count: (res.data || []).length
    }
  } catch (err) {
    return {
      name,
      ok: false,
      message: err.message || err.errMsg || String(err),
      code: err.code || err.errCode || ''
    }
  }
}

exports.main = async () => {
  const collections = ['bars', 'reviews', 'events', 'event_members']
  const checks = []

  for (const name of collections) {
    checks.push(await checkCollection(name))
  }

  return {
    success: checks.every((item) => item.ok),
    checks
  }
}
