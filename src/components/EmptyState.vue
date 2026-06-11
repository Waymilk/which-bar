<template>
  <view class="empty-state">
    <text class="empty-title">{{ title }}</text>
    <text class="empty-desc">{{ description }}</text>
  </view>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: '暂无内容'
  },
  description: {
    type: String,
    default: '换个条件再看看'
  }
})
</script>

<style lang="scss" scoped>
.empty-state {
  display: flex;
  min-height: 320rpx;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 16rpx;
  padding: 48rpx;
  border: 1rpx dashed rgba(255, 255, 255, 0.12);
  border-radius: 16rpx;
  background: rgba(255, 255, 255, 0.04);
  text-align: center;
}

.empty-title {
  color: #f8fafc;
  font-size: 30rpx;
  font-weight: 700;
}

.empty-desc {
  color: #9ca3af;
  font-size: 24rpx;
}
</style>
