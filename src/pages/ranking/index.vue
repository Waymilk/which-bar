<template>
  <view class="page-shell">
    <view class="hero">
      <text class="title">深圳酒吧群友榜</text>
      <text class="subtitle">真实打卡 · 群友点赞 · 周末去哪喝</text>
    </view>

    <scroll-view class="rank-scroll" scroll-x>
      <view class="rank-tabs">
        <button
          v-for="item in RANK_TYPES"
          :key="item.key"
          class="rank-tab"
          :class="{ active: rankType === item.key }"
          @click="selectRank(item.key)"
        >
          {{ item.label }}
        </button>
      </view>
    </scroll-view>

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
      <BarRankCard
        v-for="(bar, index) in bars"
        :key="bar._id"
        :bar="bar"
        :rank-index="index"
        :rank-type="rankType"
        @click="goDetail"
        @action="submitAction"
      />
      <EmptyState v-if="!loading && !bars.length" title="暂无酒吧" description="先去管理页添加几家占位酒吧" />
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onPullDownRefresh, onShareAppMessage } from '@dcloudio/uni-app'
import BarRankCard from '../../components/BarRankCard.vue'
import EmptyState from '../../components/EmptyState.vue'
import { AREAS } from '../../utils/constants'
import { RANK_TYPES } from '../../utils/ranking'
import { getWeixinLoginCode } from '../../utils/auth'
import { callCloudFunction } from '../../utils/request'

const rankType = ref('hot')
const activeArea = ref('全部')
const bars = ref([])
const loading = ref(false)
const actionLoading = ref(false)

async function loadBars() {
  loading.value = true
  try {
    const res = await callCloudFunction('getBars', {
      rankType: rankType.value,
      area: activeArea.value
    })
    bars.value = res.bars || []
  } finally {
    loading.value = false
    uni.stopPullDownRefresh()
  }
}

function selectRank(nextType) {
  if (rankType.value === nextType) return
  rankType.value = nextType
  loadBars()
}

function selectArea(area) {
  if (activeArea.value === area) return
  activeArea.value = area
  loadBars()
}

async function submitAction({ bar, actionType }) {
  if (actionLoading.value) return
  actionLoading.value = true
  try {
    const code = await getWeixinLoginCode()
    const res = await callCloudFunction('submitBarAction', {
      barId: bar._id,
      actionType,
      code
    })
    uni.showToast({
      title: res.alreadyDone ? '已经操作过了' : '已更新',
      icon: res.alreadyDone ? 'none' : 'success'
    })
    await loadBars()
  } finally {
    actionLoading.value = false
  }
}

function goDetail(bar) {
  uni.navigateTo({
    url: `/pages/bar-detail/index?id=${bar._id}`
  })
}

onLoad(loadBars)
onPullDownRefresh(loadBars)

onShareAppMessage(() => ({
  title: '深圳酒吧群友榜，看看大家最近都去哪喝',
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

.rank-scroll,
.area-scroll {
  width: 100%;
  white-space: nowrap;
}

.rank-scroll {
  margin-bottom: 20rpx;
}

.area-scroll {
  margin-bottom: 28rpx;
}

.rank-tabs,
.area-list {
  display: inline-flex;
  gap: 14rpx;
  padding-right: 28rpx;
}

.rank-tab,
.area-chip {
  height: 62rpx;
  padding: 0 24rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.06);
  color: #c8ceda;
  font-size: 26rpx;
  line-height: 62rpx;
}

.rank-tab.active,
.area-chip.active {
  border-color: rgba(255, 209, 102, 0.55);
  background: #ffd166;
  color: #111111;
  font-weight: 900;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}
</style>
