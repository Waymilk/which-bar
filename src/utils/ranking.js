export const RANK_TYPES = [
  { key: 'hot', label: '热度榜' },
  { key: 'good', label: '好评榜' },
  { key: 'warning', label: '避雷榜' },
  { key: 'checkin', label: '打卡榜' }
]

export const ACTION_LABELS = {
  like: '点赞',
  dislike: '倒赞',
  checkin: '打卡',
  want: '想去'
}

export function getHotScore(bar) {
  return (
    (Number(bar.wantCount) || 0) * 3 +
    (Number(bar.checkinCount) || 0) * 2 +
    (Number(bar.likeCount) || 0) -
    (Number(bar.dislikeCount) || 0)
  )
}
