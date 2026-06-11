'use strict'

const db = uniCloud.database()

exports.main = async (event) => {
  const category = event.category || '微醺局'
  const cardsRes = await db.collection('truth_cards').where({ category }).get()

  return {
    success: true,
    cards: cardsRes.data || []
  }
}
