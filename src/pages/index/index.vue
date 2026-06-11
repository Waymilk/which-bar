<template>
  <view class="page-shell">
    <view class="hero">
      <text class="title">本周六深圳喝酒热度榜</text>
      <text class="subtitle">看看群友这周六想去哪喝</text>
    </view>

    <scroll-view class="area-scroll" scroll-x>
      <view class="area-list">
        <button
          v-for="area in AREAS"
          :key="area"
          class="area-chip"
          :class="{ active: activeArea === area }"
          @click="selectArea(area)"
        >
          {{ area }}
        </button>
      </view>
    </scroll-view>

    <view class="list">
      <BarCard v-for="bar in bars" :key="bar._id" :bar="bar" @click="goDetail" />
      <EmptyState v-if="!loading && !bars.length" title="暂无酒吧" description="先去管理页添加几家占位酒吧" />
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onPullDownRefresh, onShareAppMessage } from '@dcloudio/uni-app'
import BarCard from '../../components/BarCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import { AREAS } from '../../utils/constants'
import { callCloudFunction } from '../../utils/request'

const activeArea = ref('全部')
const bars = ref([])
const loading = ref(false)

async function loadBars() {
  loading.value = true
  try {
    const res = await callCloudFunction('getBars', {
      area: activeArea.value
    })
    bars.value = res.bars || []
  } finally {
    loading.value = false
    uni.stopPullDownRefresh()
  }
}

function selectArea(area) {
  if (activeArea.value === area) return
  activeArea.value = area
  loadBars()
}

function goDetail(bar) {
  uni.navigateTo({
    url: `/pages/bar-detail/index?id=${bar._id}`
  })
}

onLoad(loadBars)
onPullDownRefresh(loadBars)

onShareAppMessage(() => ({
  title: '本周六深圳喝酒热度榜，看看大家去哪',
  path: '/pages/ranking/index'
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

.area-scroll {
  width: 100%;
  margin: 8rpx 0 28rpx;
  white-space: nowrap;
}

.area-list {
  display: inline-flex;
  gap: 14rpx;
  padding-right: 28rpx;
}

.area-chip {
  min-width: 104rpx;
  height: 62rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.06);
  color: #c8ceda;
  font-size: 26rpx;
  line-height: 62rpx;
}

.area-chip.active {
  border-color: rgba(255, 179, 71, 0.5);
  background: #ffb347;
  color: #111111;
  font-weight: 800;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}
</style>
