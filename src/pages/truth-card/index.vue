<template>
  <view class="page-shell">
    <view class="hero">
      <text class="title">真心话卡牌</text>
      <text class="subtitle">翻一张今晚的问题</text>
    </view>

    <scroll-view class="category-scroll" scroll-x>
      <view class="category-list">
        <button
          v-for="item in categories"
          :key="item"
          class="category-chip"
          :class="{ active: category === item }"
          @click="selectCategory(item)"
        >
          {{ item }}
        </button>
      </view>
    </scroll-view>

    <TruthCard :card="currentCard" :flipped="flipped" @flip="flipCard" />

    <view class="button-row">
      <button class="primary-button" :loading="loading" :disabled="loading" @click="nextCard">再翻一张</button>
      <button class="ghost-button" open-type="share">分享给群友</button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import TruthCard from '../../components/TruthCard.vue'
import { callCloudFunction } from '../../utils/request'

const categories = ['微醺局', '破冰局', '暧昧局', '社死局']
const category = ref('微醺局')
const cards = ref([])
const cardIndex = ref(0)
const flipped = ref(false)
const loading = ref(false)

const currentCard = computed(() => cards.value[cardIndex.value] || { category: category.value })

async function loadCards() {
  loading.value = true
  flipped.value = false
  try {
    const res = await callCloudFunction('getTruthCards', {
      category: category.value
    })
    cards.value = res.cards || []
    cardIndex.value = 0
  } finally {
    loading.value = false
  }
}

function selectCategory(nextCategory) {
  if (category.value === nextCategory) return
  category.value = nextCategory
  loadCards()
}

function flipCard() {
  flipped.value = true
}

function nextCard() {
  if (!cards.value.length) {
    loadCards()
    return
  }
  flipped.value = false
  setTimeout(() => {
    cardIndex.value = (cardIndex.value + 1) % cards.value.length
  }, 180)
}

onLoad(loadCards)

onShareAppMessage(() => ({
  title: `今晚来一张${category.value}真心话卡牌`,
  path: `/pages/truth-card/index?category=${encodeURIComponent(category.value)}`
}))
</script>

<style lang="scss" scoped>
.hero {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 18rpx 0 26rpx;
}

.title {
  color: #ffffff;
  font-size: 48rpx;
  font-weight: 900;
}

.subtitle {
  color: #a9afbd;
  font-size: 28rpx;
}

.category-scroll {
  width: 100%;
  margin-bottom: 30rpx;
  white-space: nowrap;
}

.category-list {
  display: inline-flex;
  gap: 14rpx;
  padding-right: 28rpx;
}

.category-chip {
  height: 62rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.06);
  color: #c8ceda;
  font-size: 26rpx;
  line-height: 62rpx;
}

.category-chip.active {
  border-color: rgba(255, 209, 102, 0.55);
  background: #ffd166;
  color: #111111;
  font-weight: 900;
}

.button-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-top: 34rpx;
}
</style>
