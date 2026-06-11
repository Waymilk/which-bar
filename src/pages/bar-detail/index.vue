<template>
  <view class="page-shell detail-page">
    <template v-if="bar">
      <image class="cover" :src="bar.coverImage || '/static/images/bar-placeholder.svg'" mode="aspectFill" />

      <view class="title-row">
        <view>
          <text class="name">{{ bar.name }}</text>
          <text class="subline">{{ bar.area }} · 人均 ¥{{ bar.avgPrice || '-' }} · 评分 {{ bar.score || '-' }}</text>
        </view>
        <view class="count-pill">{{ bar.wantCount || joinedCount || 0 }} 人想去</view>
      </view>

      <view class="panel action-panel">
        <ActionButton type="checkin" :count="bar.checkinCount || 0" :loading="actionLoading" @tap="submitAction('checkin')" />
        <ActionButton type="like" :count="bar.likeCount || 0" :loading="actionLoading" @tap="submitAction('like')" />
        <ActionButton type="dislike" :count="bar.dislikeCount || 0" :loading="actionLoading" @tap="submitAction('dislike')" />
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

    <EmptyState v-else-if="!loading" title="没找到这家酒吧" description="返回酒吧榜看看其他选择" />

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
import ActionButton from '../../components/ActionButton.vue'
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
const actionLoading = ref(false)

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

async function submitAction(actionType) {
  if (!bar.value || actionLoading.value) return
  actionLoading.value = true
  try {
    const code = await getWeixinLoginCode()
    const res = await callCloudFunction('submitBarAction', {
      barId: bar.value._id,
      actionType,
      code
    })
    if (res.bar) {
      bar.value = {
        ...bar.value,
        ...res.bar
      }
    }
    uni.showToast({
      title: res.alreadyDone ? '已经操作过了' : '已更新',
      icon: res.alreadyDone ? 'none' : 'success'
    })
  } finally {
    actionLoading.value = false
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
  title: bar.value ? `${bar.value.name} 在深圳酒吧榜上被群友推荐` : '深圳酒吧群友榜',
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
  background: rgba(255, 209, 102, 0.16);
  color: #ffd166;
  font-size: 24rpx;
  font-weight: 800;
}

.action-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
  margin-bottom: 24rpx;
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
  padding: 18rpx 26rpx calc(22rpx + env(safe-area-inset-bottom));
  border-top: 1rpx solid rgba(255, 255, 255, 0.08);
  background: rgba(8, 8, 11, 0.96);
}

.bottom-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14rpx;
  margin-top: 14rpx;
}
</style>
