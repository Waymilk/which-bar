<template>
  <view class="page-shell detail-page">
    <template v-if="bar">
      <image class="cover" :src="bar.coverImage || '/static/images/bar-placeholder.svg'" mode="aspectFill" />

      <view class="title-row">
        <view>
          <text class="name">{{ bar.name }}</text>
          <text class="subline">{{ bar.area }} · 人均 ¥{{ bar.avgPrice || '-' }} · 评分 {{ bar.score || '-' }}</text>
        </view>
        <view class="count-pill">{{ joinedCount }} 人想去</view>
      </view>

      <view class="panel info-panel">
        <text class="info-line">{{ bar.address || '暂无地址' }}</text>
        <text class="info-line">音乐：{{ bar.musicType || '暂未填写' }}</text>
        <text class="desc">{{ bar.description || '群友还在补充这家店的描述。' }}</text>
        <TagList :tags="bar.tags" />
      </view>

      <view class="section-title">避雷点</view>
      <view class="panel chip-panel" v-if="bar.warnings && bar.warnings.length">
        <text class="warning" v-for="warning in bar.warnings" :key="warning">{{ warning }}</text>
      </view>
      <EmptyState v-else title="暂无避雷点" description="目前没有群友补充" />

      <view class="section-title">群友评论</view>
      <view class="reviews" v-if="reviews.length">
        <view class="review-card" v-for="review in reviews" :key="review._id">
          <view class="review-head">
            <text class="review-name">{{ review.nickname || '匿名群友' }}</text>
            <text class="review-score">{{ review.rating || '-' }} 分</text>
          </view>
          <TagList :tags="review.tags" />
          <text class="review-comment">{{ review.comment }}</text>
        </view>
      </view>
      <EmptyState v-else title="暂无评论" description="等第一个群友来补充" />
    </template>

    <EmptyState v-else-if="!loading" title="没找到这家酒吧" description="返回首页看看其他选择" />

    <view class="bottom-bar" v-if="bar">
      <JoinButton :joined-count="joinedCount" :loading="joining" @join="join" />
      <view class="bottom-actions">
        <button class="ghost-button" @click="goEvent">查看本周酒局</button>
        <button class="ghost-button" open-type="share">分享给群友</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import EmptyState from '../../components/EmptyState.vue'
import JoinButton from '../../components/JoinButton.vue'
import TagList from '../../components/TagList.vue'
import { getWeixinLoginCode } from '../../utils/auth'
import { callCloudFunction } from '../../utils/request'

const barId = ref('')
const bar = ref(null)
const event = ref(null)
const reviews = ref([])
const joinedCount = ref(0)
const loading = ref(false)
const joining = ref(false)

async function loadDetail() {
  if (!barId.value) return
  loading.value = true
  try {
    const res = await callCloudFunction('getBarDetail', {
      barId: barId.value
    })
    bar.value = res.bar || null
    reviews.value = res.reviews || []
    event.value = res.event || null
    joinedCount.value = res.joinedCount || 0
  } finally {
    loading.value = false
  }
}

async function join() {
  if (!bar.value || !event.value || joining.value) return
  joining.value = true
  try {
    const code = await getWeixinLoginCode()
    const res = await callCloudFunction('joinEvent', {
      barId: bar.value._id,
      eventId: event.value._id,
      code,
      nickname: '匿名群友',
      gender: 'unknown',
      anonymous: true
    })
    joinedCount.value = res.joinedCount || joinedCount.value
    uni.showToast({
      title: res.alreadyJoined ? '你已经报名过了' : '报名成功',
      icon: res.alreadyJoined ? 'none' : 'success'
    })
    await loadDetail()
  } finally {
    joining.value = false
  }
}

function goEvent() {
  if (!event.value) return
  uni.navigateTo({
    url: `/pages/event-detail/event-detail?id=${event.value._id}`
  })
}

onLoad((query) => {
  barId.value = query.id || ''
  loadDetail()
})

onShareAppMessage(() => ({
  title: bar.value ? `本周六有人想去${bar.value.name}，看看群友评价` : '深圳周六酒局',
  path: bar.value ? `/pages/bar-detail/index?id=${bar.value._id}` : '/pages/ranking/index',
  imageUrl: (bar.value && bar.value.coverImage) || ''
}))
</script>

<style lang="scss" scoped>
.detail-page {
  padding-bottom: 230rpx;
}

.cover {
  width: 100%;
  height: 420rpx;
  border-radius: 18rpx;
  background: #252532;
}

.title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20rpx;
  margin: 28rpx 0;
}

.name {
  display: block;
  color: #ffffff;
  font-size: 44rpx;
  font-weight: 900;
  line-height: 1.2;
}

.subline {
  display: block;
  margin-top: 12rpx;
  color: #a9afbd;
  font-size: 26rpx;
}

.count-pill {
  flex: 0 0 auto;
  padding: 12rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 79, 129, 0.16);
  color: #ff7ea2;
  font-size: 24rpx;
  font-weight: 800;
}

.info-panel {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.info-line,
.desc {
  color: #d9dde6;
  font-size: 27rpx;
  line-height: 1.55;
}

.chip-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.warning {
  padding: 10rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 179, 71, 0.14);
  color: #ffd49a;
  font-size: 24rpx;
}

.reviews {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.review-card {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #17171f;
}

.review-head {
  display: flex;
  justify-content: space-between;
  color: #ffffff;
}

.review-name {
  font-size: 28rpx;
  font-weight: 700;
}

.review-score {
  color: #ffb347;
  font-size: 24rpx;
}

.review-comment {
  color: #d9dde6;
  font-size: 26rpx;
  line-height: 1.55;
}

.bottom-bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 20;
  padding: 18rpx 28rpx calc(28rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid rgba(255, 255, 255, 0.08);
  background: rgba(8, 8, 11, 0.96);
}

.bottom-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-top: 16rpx;
}

.ghost-button {
  height: 72rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.12);
  border-radius: 999rpx;
  color: #f8fafc;
  font-size: 26rpx;
  line-height: 72rpx;
  text-align: center;
}
</style>
