<template>
  <view class="page-shell">
    <template v-if="event && bar">
      <view class="event-hero">
        <text class="eyebrow">{{ event.date }} · 本周六</text>
        <text class="title">{{ bar.name }}</text>
        <text class="subtitle">当前已有 {{ joinedCount }} 人想去，成团门槛 {{ event.joinThreshold || JOIN_THRESHOLD }} 人</text>
      </view>

      <view class="status-panel">
        <text class="status formed" v-if="isFormed">已成团</text>
        <text class="status pending" v-else>还差 {{ needCount }} 人成团</text>
      </view>

      <view class="section-title">加群入口</view>
      <view class="panel join-entry" v-if="isFormed">
        <text class="join-title">已成团，加入本周六酒局群</text>
        <image v-if="groupImage" class="qr" :src="groupImage" mode="aspectFit" />
        <view class="wechat-row" v-else-if="wechatId">
          <text class="wechat-label">群主微信号</text>
          <text class="wechat-id">{{ wechatId }}</text>
        </view>
        <text class="muted" v-else>已成团，等待群主更新加群方式</text>
      </view>
      <view class="panel join-entry" v-else>
        <text class="muted">报名满 {{ event.joinThreshold || JOIN_THRESHOLD }} 人后展示加群方式</text>
      </view>

      <view class="section-title">报名成员</view>
      <view class="members" v-if="members.length">
        <view class="member" v-for="member in members" :key="member._id">
          <text>{{ member.nickname || '匿名群友' }}</text>
          <text class="muted">{{ member.status === 'joined' ? '已报名' : member.status }}</text>
        </view>
      </view>
      <EmptyState v-else title="暂无报名" description="第一个想去的人还没出现" />

      <button class="share-button" open-type="share">分享给群友</button>
    </template>

    <EmptyState v-else-if="!loading" title="没找到这场酒局" description="返回首页重新进入" />
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad, onShareAppMessage } from '@dcloudio/uni-app'
import EmptyState from '../../components/EmptyState.vue'
import { JOIN_THRESHOLD } from '../../utils/constants'
import { callCloudFunction } from '../../utils/request'

const eventId = ref('')
const event = ref(null)
const bar = ref(null)
const members = ref([])
const joinedCount = ref(0)
const isFormed = ref(false)
const needCount = ref(JOIN_THRESHOLD)
const loading = ref(false)

const groupImage = computed(() => {
  return (event.value && event.value.groupQrImage) || (bar.value && bar.value.groupQrImage) || ''
})

const wechatId = computed(() => {
  return (event.value && event.value.hostWechat) || (bar.value && bar.value.hostWechat) || ''
})

async function loadEvent() {
  if (!eventId.value) return
  loading.value = true
  try {
    const res = await callCloudFunction('getEventDetail', {
      eventId: eventId.value
    })
    event.value = res.event || null
    bar.value = res.bar || null
    members.value = res.members || []
    joinedCount.value = res.joinedCount || 0
    isFormed.value = !!res.isFormed
    needCount.value = res.needCount || 0
  } finally {
    loading.value = false
  }
}

onLoad((query) => {
  eventId.value = query.id || ''
  loadEvent()
})

onShareAppMessage(() => ({
  title: bar.value ? `${bar.value.name} 本周六已有 ${joinedCount.value} 人想去` : '深圳周六酒局',
  path: event.value ? `/pages/event-detail/event-detail?id=${event.value._id}` : '/pages/ranking/index',
  imageUrl: (bar.value && bar.value.coverImage) || ''
}))
</script>

<style lang="scss" scoped>
.event-hero {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  padding: 28rpx 0 30rpx;
}

.eyebrow {
  color: #ffb347;
  font-size: 24rpx;
  font-weight: 800;
}

.title {
  color: #ffffff;
  font-size: 50rpx;
  font-weight: 900;
  line-height: 1.18;
}

.subtitle {
  color: #a9afbd;
  font-size: 28rpx;
  line-height: 1.45;
}

.status-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 168rpx;
  border-radius: 18rpx;
  background: linear-gradient(135deg, rgba(255, 79, 129, 0.2), rgba(255, 179, 71, 0.16));
}

.status {
  font-size: 42rpx;
  font-weight: 900;
}

.formed {
  color: #ffb347;
}

.pending {
  color: #ffffff;
}

.join-entry {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 18rpx;
}

.join-title {
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 800;
}

.qr {
  width: 360rpx;
  height: 360rpx;
  align-self: center;
  border-radius: 14rpx;
  background: #ffffff;
}

.wechat-row {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
}

.wechat-label {
  color: #a9afbd;
  font-size: 26rpx;
}

.wechat-id {
  color: #ffb347;
  font-size: 30rpx;
  font-weight: 800;
}

.members {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}

.member {
  display: flex;
  height: 78rpx;
  align-items: center;
  justify-content: space-between;
  padding: 0 24rpx;
  border-radius: 14rpx;
  background: #17171f;
  color: #f8fafc;
  font-size: 27rpx;
}

.share-button {
  height: 88rpx;
  margin-top: 36rpx;
  border-radius: 999rpx;
  background: #f8fafc;
  color: #111111;
  font-size: 30rpx;
  font-weight: 800;
  line-height: 88rpx;
}
</style>
