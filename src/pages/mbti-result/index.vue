<template>
  <view class="page-shell">
    <view class="result-hero">
      <text class="eyebrow">你的酒吧人格</text>
      <text class="title">{{ result.name }}</text>
      <text class="desc">{{ result.description }}</text>
    </view>

    <view class="section-title">推荐酒吧</view>
    <view class="recommend-list" v-if="bars.length">
      <view class="recommend-card" v-for="bar in bars" :key="bar._id" @click="goDetail(bar)">
        <image class="cover" :src="bar.coverImage || '/static/images/bar-placeholder.svg'" mode="aspectFill" />
        <view class="recommend-content">
          <text class="bar-name">{{ bar.name }}</text>
          <text class="meta">{{ bar.area }} · 人均 ¥{{ bar.avgPrice || '-' }} · 评分 {{ bar.score || '-' }}</text>
          <TagList :tags="bar.tags" />
        </view>
      </view>
    </view>
    <EmptyState v-else-if="!loading" title="暂无推荐" description="先去酒吧榜看看热门选择" />

    <view class="button-row">
      <button class="primary-button" @click="goRanking">查看推荐酒吧</button>
      <button class="ghost-button" open-type="share">分享给群友测一测</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import EmptyState from '../../components/EmptyState.vue'
import TagList from '../../components/TagList.vue'
import { getTypeByName } from '../../utils/mbti'
import { callCloudFunction } from '../../utils/request'

const result = ref(getTypeByName('微醺社交型'))
const bars = ref([])
const loading = ref(false)

async function loadRecommended(resultType) {
  loading.value = true
  try {
    const res = await callCloudFunction('getRecommendedBars', {
      resultType
    })
    bars.value = res.bars || []
  } finally {
    loading.value = false
  }
}

function goDetail(bar) {
  uni.navigateTo({
    url: `/pages/bar-detail/index?id=${bar._id}`
  })
}

function goRanking() {
  uni.switchTab({
    url: '/pages/ranking/index'
  })
}

onLoad((query) => {
  const type = decodeURIComponent(query.type || '微醺社交型')
  result.value = getTypeByName(type)
  loadRecommended(result.value.name)
})

onShareAppMessage(() => ({
  title: `我的酒吧人格是${result.value.name}，你也来测测`,
  path: `/pages/mbti-result/index?type=${encodeURIComponent(result.value.name)}`
}))
</script>

<style lang="scss" scoped>
.result-hero {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 34rpx 0;
}

.eyebrow {
  color: #ffd166;
  font-size: 24rpx;
  font-weight: 900;
}

.title {
  color: #ffffff;
  font-size: 56rpx;
  font-weight: 900;
  line-height: 1.15;
}

.desc {
  color: #d9dde6;
  font-size: 28rpx;
  line-height: 1.6;
}

.recommend-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.recommend-card {
  display: flex;
  gap: 18rpx;
  padding: 20rpx;
  border-radius: 16rpx;
  background: #17171f;
}

.cover {
  width: 146rpx;
  height: 146rpx;
  flex: 0 0 146rpx;
  border-radius: 12rpx;
  background: #252532;
}

.recommend-content {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 12rpx;
}

.bar-name {
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 900;
}

.meta {
  color: #a9afbd;
  font-size: 23rpx;
}

.button-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16rpx;
  margin-top: 34rpx;
}
</style>
