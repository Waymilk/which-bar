export const MBTI_TYPES = {
  social: {
    name: '微醺社交型',
    description: '你适合轻松聊天、有氛围但不过分吵闹的酒吧。朋友坐下能聊开，酒精只是让气氛更顺一点。',
    tags: ['适合聊天', '氛围轻松']
  },
  dance: {
    name: '蹦迪释放型',
    description: '你今晚需要一点声浪和能量，适合音乐更明显、人群更热闹的地方。',
    tags: ['音乐不错', '蹦迪', '热闹']
  },
  quiet: {
    name: '安静独饮型',
    description: '你更适合低噪音、小酌、慢慢放空的酒吧，重点是舒服，不是热闹。',
    tags: ['安静', '小酌', '低噪音']
  },
  explore: {
    name: '猎奇探索型',
    description: '你对新鲜感敏感，适合有特色酒、主题氛围或一点未知感的地方。',
    tags: ['新店', '特色酒', '主题酒吧']
  },
  host: {
    name: '酒桌控场型',
    description: '你适合多人局和破冰场，能把气氛接住，也能让大家玩起来。',
    tags: ['适合多人', '游戏', '热闹']
  },
  date: {
    name: '暧昧氛围型',
    description: '你适合灯光好、距离刚刚好、适合约会和轻微暧昧升温的酒吧。',
    tags: ['灯光好', '适合约会', '氛围感']
  }
}

export const MBTI_QUESTIONS = [
  {
    title: '今晚你更想？',
    options: [
      { label: '微醺聊天', type: 'social' },
      { label: '蹦迪释放', type: 'dance' },
      { label: '安静喝一杯', type: 'quiet' },
      { label: '认识新朋友', type: 'host' }
    ]
  },
  {
    title: '你最在意酒吧的哪一点？',
    options: [
      { label: '能不能好好聊天', type: 'social' },
      { label: '音乐和现场情绪', type: 'dance' },
      { label: '有没有特别的酒', type: 'explore' },
      { label: '灯光和暧昧感', type: 'date' }
    ]
  },
  {
    title: '如果你来组局，你会选？',
    options: [
      { label: '三五好友小桌', type: 'social' },
      { label: '人多一点热闹局', type: 'host' },
      { label: '坐吧台慢慢喝', type: 'quiet' },
      { label: '没去过的新店', type: 'explore' }
    ]
  },
  {
    title: '你希望今晚的节奏是？',
    options: [
      { label: '慢慢升温', type: 'date' },
      { label: '直接热起来', type: 'dance' },
      { label: '轻松不费力', type: 'social' },
      { label: '越玩越开', type: 'host' }
    ]
  },
  {
    title: '酒过三巡后，你通常是？',
    options: [
      { label: '认真听朋友讲故事', type: 'quiet' },
      { label: '提议换下一家', type: 'explore' },
      { label: '负责带大家玩', type: 'host' },
      { label: '更想和某个人单独聊', type: 'date' }
    ]
  }
]

export function calculateMbtiResult(answers) {
  const scores = Object.keys(MBTI_TYPES).reduce((map, key) => {
    map[key] = 0
    return map
  }, {})

  answers.forEach((answer) => {
    if (answer && scores[answer.type] !== undefined) {
      scores[answer.type] += 1
    }
  })

  const bestType = Object.keys(scores).sort((a, b) => scores[b] - scores[a])[0] || 'social'
  return {
    type: bestType,
    ...MBTI_TYPES[bestType]
  }
}

export function getTypeByName(name) {
  const entry = Object.values(MBTI_TYPES).find((item) => item.name === name)
  return entry || MBTI_TYPES.social
}
