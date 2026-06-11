<template>
  <view class="rank-card" @click="$emit('click', bar)">
    <view class="rank">#{{ rankIndex + 1 }}</view>
    <image class="cover" :src="coverImage" mode="aspectFill" />
    <view class="content">
      <view class="top-row">
        <text class="name">{{ bar.name }}</text>
        <text class="score">{{ displayScore }}</text>
      </view>
      <view class="meta">
        <text>{{ bar.area || '深圳' }}</text>
        <text>人均 ¥{{ bar.avgPrice || '-' }}</text>
        <text>评分 {{ bar.score || '-' }}</text>
        <text>{{ bar.checkinCount || 0 }} 打卡</text>
      </view>
      <TagList :tags="bar.tags" />
      <view class="actions">
        <ActionButton type="checkin" :count="bar.checkinCount || 0" @tap="$emit('action', { bar, actionType: 'checkin' })" />
        <ActionButton type="like" :count="bar.likeCount || 0" @tap="$emit('action', { bar, actionType: 'like' })" />
        <ActionButton type="dislike" :count="bar.dislikeCount || 0" @tap="$emit('action', { bar, actionType: 'dislike' })" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import ActionButton from './ActionButton.vue'
import TagList from './TagList.vue'
import { getHotScore } from '../utils/ranking'

const props = defineProps({
  bar: {
    type: Object,
    required: true
  },
  rankIndex: {
    type: Number,
    default: 0
  },
  rankType: {
    type: String,
    default: 'hot'
  }
})

defineEmits(['click', 'action'])

const coverImage = computed(() => props.bar.coverImage || '/static/images/bar-placeholder.svg')
const displayScore = computed(() => {
  if (props.rankType === 'good') return `好评 ${Number(props.bar.likeCount || 0) - Number(props.bar.dislikeCount || 0)}`
  if (props.rankType === 'warning') return `避雷 ${props.bar.dislikeCount || 0}`
  if (props.rankType === 'checkin') return `打卡 ${props.bar.checkinCount || 0}`
  return `热度 ${getHotScore(props.bar)}`
})
</script>

<style lang="scss" scoped>
.rank-card {
  display: grid;
  grid-template-columns: 64rpx 156rpx minmax(0, 1fr);
  gap: 18rpx;
  padding: 20rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  border-radius: 16rpx;
  background: #17171f;
}

.rank {
  color: #ffd166;
  font-size: 30rpx;
  font-weight: 900;
  line-height: 156rpx;
  text-align: center;
}

.cover {
  width: 156rpx;
  height: 156rpx;
  border-radius: 12rpx;
  background: #252532;
}

.content {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 12rpx;
}

.top-row,
.meta,
.actions {
  display: flex;
  align-items: center;
}

.top-row {
  justify-content: space-between;
  gap: 12rpx;
}

.name {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 900;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.score {
  flex: 0 0 auto;
  color: #ffb347;
  font-size: 22rpx;
  font-weight: 800;
}

.meta {
  flex-wrap: wrap;
  gap: 8rpx 16rpx;
  color: #a9afbd;
  font-size: 22rpx;
}

.actions {
  flex-wrap: wrap;
  gap: 10rpx;
}
</style>
