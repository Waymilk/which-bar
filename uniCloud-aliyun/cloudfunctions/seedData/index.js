'use strict'

const db = uniCloud.database()

const bars = [
  {
    _id: 'bar_001',
    name: '蛇口微醺 Bar',
    area: '蛇口',
    address: '深圳市南山区蛇口片区',
    avgPrice: 180,
    score: 4.3,
    coverImage: '',
    musicType: 'House / Pop',
    tags: ['适合聊天', '氛围轻松', '周末人多'],
    warnings: ['周六可能排队', '卡座偏贵'],
    description: '适合朋友小聚和微醺聊天。',
    likeCount: 8,
    dislikeCount: 1,
    checkinCount: 6,
    wantCount: 4,
    groupQrImage: '',
    hostWechat: ''
  },
  {
    _id: 'bar_002',
    name: '南山音乐 Bar',
    area: '南山',
    address: '深圳市南山区科技园片区',
    avgPrice: 160,
    score: 4.1,
    coverImage: '',
    musicType: 'Live / Pop',
    tags: ['音乐不错', '年轻人多', '适合热场'],
    warnings: ['晚高峰打车慢'],
    description: '偏音乐和轻社交的占位酒吧。',
    likeCount: 10,
    dislikeCount: 2,
    checkinCount: 8,
    wantCount: 5,
    groupQrImage: '',
    hostWechat: ''
  },
  {
    _id: 'bar_003',
    name: '福田聊天 Bar',
    area: '福田',
    address: '深圳市福田区中心区',
    avgPrice: 190,
    score: 4.2,
    coverImage: '',
    musicType: 'Jazz / Lounge',
    tags: ['适合聊天', '座位舒服', '交通方便'],
    warnings: ['热门时段需要订位'],
    description: '适合下班后轻松聊聊天的占位酒吧。',
    likeCount: 7,
    dislikeCount: 1,
    checkinCount: 5,
    wantCount: 3,
    groupQrImage: '',
    hostWechat: ''
  },
  {
    _id: 'bar_004',
    name: '车公庙下班 Bar',
    area: '车公庙',
    address: '深圳市福田区车公庙片区',
    avgPrice: 150,
    score: 4,
    coverImage: '',
    musicType: 'Pop / Chill',
    tags: ['下班友好', '性价比可以', '位置方便'],
    warnings: ['周六人流较杂'],
    description: '适合附近群友下班后集合的占位酒吧。',
    likeCount: 5,
    dislikeCount: 3,
    checkinCount: 7,
    wantCount: 2,
    groupQrImage: '',
    hostWechat: ''
  },
  {
    _id: 'bar_005',
    name: '罗湖复古 Bar',
    area: '罗湖',
    address: '深圳市罗湖区老街片区',
    avgPrice: 140,
    score: 4.1,
    coverImage: '',
    musicType: 'Retro / Funk',
    tags: ['复古氛围', '适合拍照', '酒单丰富'],
    warnings: ['空间不算大'],
    description: '带一点复古氛围的占位酒吧。',
    likeCount: 6,
    dislikeCount: 1,
    checkinCount: 4,
    wantCount: 2,
    groupQrImage: '',
    hostWechat: ''
  },
  {
    _id: 'bar_006',
    name: '后海轻饮 Bar',
    area: '后海',
    address: '深圳市南山区后海片区',
    avgPrice: 170,
    score: 4.4,
    coverImage: '',
    musicType: 'Chill / R&B',
    tags: ['轻饮友好', '环境安静', '适合小局'],
    warnings: ['部分酒款偏甜'],
    description: '适合三五好友轻松小酌的占位酒吧。',
    likeCount: 9,
    dislikeCount: 0,
    checkinCount: 5,
    wantCount: 6,
    groupQrImage: '',
    hostWechat: ''
  }
]

const reviews = [
  {
    _id: 'review_001',
    barId: 'bar_001',
    nickname: '匿名群友',
    rating: 4,
    tags: ['音乐不错', '有点吵'],
    comment: '适合朋友一起去，不太适合认真聊天。'
  },
  {
    _id: 'review_002',
    barId: 'bar_003',
    nickname: '匿名群友',
    rating: 4,
    tags: ['聊天舒服', '位置好找'],
    comment: '占位评论：适合下班后坐一会儿。'
  },
  {
    _id: 'review_003',
    barId: 'bar_006',
    nickname: '匿名群友',
    rating: 5,
    tags: ['轻松', '适合小局'],
    comment: '占位评论：氛围偏轻松，适合小范围约。'
  }
]

const cardContents = {
  微醺局: [
    '你最近一次心动是什么时候？',
    '今晚最想和谁多聊十分钟？',
    '你喝酒后最明显的变化是什么？',
    '最近有没有一个想见但没见的人？',
    '你理想中的周六夜晚是什么样？',
    '哪句话最容易让你破防？',
    '你最喜欢朋友身上的哪种特质？',
    '你现在最想逃离什么？',
    '如果今晚可以重启一件事，你会选什么？',
    '你觉得自己最迷人的瞬间是什么？'
  ],
  破冰局: [
    '用三个词介绍今晚的自己。',
    '你第一次见面最容易注意别人哪里？',
    '说一个你最近的小开心。',
    '你最不会拒绝哪种邀约？',
    '你朋友通常怎么吐槽你？',
    '如果给今晚起个标题，会叫什么？',
    '你最近循环最多的一首歌是什么？',
    '你更像组织者还是跟随者？',
    '你最想学会哪项没用但酷的技能？',
    '今晚谁看起来最像隐藏高手？'
  ],
  暧昧局: [
    '你会因为什么细节对一个人上头？',
    '你喜欢主动一点还是被主动？',
    '你觉得暧昧最危险的瞬间是什么？',
    '哪种聊天方式最容易打动你？',
    '你会不会因为氛围突然心动？',
    '如果喜欢一个人，你藏得住吗？',
    '你最吃哪种反差感？',
    '你觉得约会最重要的是地点还是人？',
    '你收到过最暧昧的一句话是什么？',
    '今晚你愿意和谁单独散步十分钟？'
  ],
  社死局: [
    '讲一个你现在想起来还尴尬的瞬间。',
    '你最离谱的一次嘴瓢是什么？',
    '你有没有发错消息给过不该发的人？',
    '你做过最不像自己的事是什么？',
    '你喝多后最怕朋友爆料什么？',
    '你有没有偷偷关注过某个人很久？',
    '你最近一次后悔秒回是什么时候？',
    '你最怕被朋友翻出哪张照片？',
    '你有没有假装懂过完全不懂的东西？',
    '你现在手机里最不想被看到的 App 是什么？'
  ]
}

const truthCards = Object.keys(cardContents).flatMap((category) =>
  cardContents[category].map((content, index) => ({
    _id: `truth_${category}_${index + 1}`,
    category,
    content,
    level: index > 6 ? 'spicy' : 'normal'
  }))
)

exports.main = async () => {
  const now = Date.now()

  for (const bar of bars) {
    const data = {
      ...bar,
      createdAt: now,
      updatedAt: now
    }
    const existsRes = await db.collection('bars').where({ _id: bar._id }).limit(1).get()
    if (existsRes.data && existsRes.data.length) {
      await db.collection('bars').doc(existsRes.data[0]._id).update(data)
    } else {
      await db.collection('bars').add(data)
    }
  }

  for (const review of reviews) {
    const data = {
      ...review,
      createdAt: now
    }
    const existsRes = await db.collection('reviews').where({ _id: review._id }).limit(1).get()
    if (existsRes.data && existsRes.data.length) {
      await db.collection('reviews').doc(existsRes.data[0]._id).update(data)
    } else {
      await db.collection('reviews').add(data)
    }
  }

  for (const card of truthCards) {
    const data = {
      ...card,
      createdAt: now
    }
    const existsRes = await db.collection('truth_cards').where({ _id: card._id }).limit(1).get()
    if (existsRes.data && existsRes.data.length) {
      await db.collection('truth_cards').doc(existsRes.data[0]._id).update(data)
    } else {
      await db.collection('truth_cards').add(data)
    }
  }

  return {
    success: true,
    bars: bars.length,
    reviews: reviews.length,
    truthCards: truthCards.length
  }
}
