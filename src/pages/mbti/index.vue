<template>
  <view class="page-shell">
    <view class="hero">
      <text class="title">测测你的酒吧人格</text>
      <text class="subtitle">5 个问题，看看你今晚适合去哪喝</text>
    </view>

    <view class="progress">
      <text>{{ currentIndex + 1 }} / {{ MBTI_QUESTIONS.length }}</text>
      <view class="progress-bar">
        <view class="progress-fill" :style="{ width: progressWidth }" />
      </view>
    </view>

    <view class="question-card">
      <text class="question">Q{{ currentIndex + 1 }}：{{ currentQuestion.title }}</text>
      <view class="options">
        <button
          v-for="option in currentQuestion.options"
          :key="option.label"
          class="option"
          :class="{ active: selectedOption && selectedOption.label === option.label }"
          @click="selectOption(option)"
        >
          {{ option.label }}
        </button>
      </view>
    </view>

    <view class="nav-row">
      <button class="ghost-button" :disabled="currentIndex === 0" @click="prevQuestion">上一题</button>
      <button class="primary-button" :disabled="!selectedOption || saving" :loading="saving" @click="nextQuestion">
        {{ isLastQuestion ? '查看结果' : '下一题' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onShareAppMessage } from '@dcloudio/uni-app'
import { MBTI_QUESTIONS, calculateMbtiResult } from '../../utils/mbti'
import { getWeixinLoginCode } from '../../utils/auth'
import { callCloudFunction } from '../../utils/request'

const currentIndex = ref(0)
const answers = ref([])
const saving = ref(false)

const currentQuestion = computed(() => MBTI_QUESTIONS[currentIndex.value])
const selectedOption = computed(() => answers.value[currentIndex.value] || null)
const isLastQuestion = computed(() => currentIndex.value === MBTI_QUESTIONS.length - 1)
const progressWidth = computed(() => `${((currentIndex.value + 1) / MBTI_QUESTIONS.length) * 100}%`)

function selectOption(option) {
  answers.value[currentIndex.value] = option
}

function prevQuestion() {
  if (currentIndex.value > 0) {
    currentIndex.value -= 1
  }
}

async function nextQuestion() {
  if (!selectedOption.value) return
  if (!isLastQuestion.value) {
    currentIndex.value += 1
    return
  }

  saving.value = true
  try {
    const result = calculateMbtiResult(answers.value)
    const recommendRes = await callCloudFunction('getRecommendedBars', {
      resultType: result.name
    })
    const recommendedBars = recommendRes.bars || []
    let resultId = ''
    try {
      const code = await getWeixinLoginCode()
      const saveRes = await callCloudFunction('submitMbtiResult', {
        code,
        answers: answers.value,
        resultType: result.name,
        recommendedBarIds: recommendedBars.map((bar) => bar._id)
      })
      resultId = saveRes.resultId || ''
    } catch (err) {
      resultId = ''
    }

    uni.navigateTo({
      url: `/pages/mbti-result/index?type=${encodeURIComponent(result.name)}&resultId=${encodeURIComponent(resultId)}`
    })
  } finally {
    saving.value = false
  }
}

onShareAppMessage(() => ({
  title: '测测你的酒吧人格，今晚适合去哪喝',
  path: '/pages/mbti/index'
}))
</script>

<style lang="scss" scoped>
.hero {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 18rpx 0 30rpx;
}

.title {
  color: #ffffff;
  font-size: 48rpx;
  font-weight: 900;
  line-height: 1.18;
}

.subtitle {
  color: #a9afbd;
  font-size: 28rpx;
}

.progress {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  color: #ffd166;
  font-size: 24rpx;
  font-weight: 800;
}

.progress-bar {
  height: 10rpx;
  overflow: hidden;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.08);
}

.progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #ff4f81, #ffd166);
}

.question-card {
  display: flex;
  flex-direction: column;
  gap: 28rpx;
  margin-top: 34rpx;
  padding: 30rpx;
  border-radius: 18rpx;
  background: #17171f;
}

.question {
  color: #ffffff;
  font-size: 36rpx;
  font-weight: 900;
  line-height: 1.35;
}

.options {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.option {
  min-height: 86rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 14rpx;
  background: rgba(255, 255, 255, 0.06);
  color: #f8fafc;
  font-size: 28rpx;
  line-height: 86rpx;
  text-align: left;
}

.option.active {
  border-color: rgba(255, 209, 102, 0.65);
  background: rgba(255, 209, 102, 0.18);
  color: #ffd166;
  font-weight: 900;
}

.nav-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18rpx;
  margin-top: 32rpx;
}
</style>
