<template>
  <view class="bar-card" @click="$emit('click', bar)">
    <image class="cover" :src="coverImage" mode="aspectFill" />
    <view class="content">
      <view class="header-row">
        <text class="name">{{ bar.name }}</text>
        <text class="hot">{{ bar.joinedCount || 0 }} 人想去</text>
      </view>
      <view class="meta-row">
        <text>{{ bar.area }}</text>
        <text>人均 ¥{{ bar.avgPrice || '-' }}</text>
        <text>评分 {{ bar.score || '-' }}</text>
      </view>
      <TagList :tags="bar.tags" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import TagList from './TagList.vue'

const props = defineProps({
  bar: {
    type: Object,
    required: true
  }
})

defineEmits(['click'])

const coverImage = computed(() => {
  return props.bar.coverImage || '/static/images/bar-placeholder.svg'
})
</script>

<style lang="scss" scoped>
.bar-card {
  display: flex;
  gap: 22rpx;
  padding: 22rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  border-radius: 16rpx;
  background: #17171f;
}

.cover {
  width: 184rpx;
  height: 184rpx;
  flex: 0 0 184rpx;
  border-radius: 12rpx;
  background: #252532;
}

.content {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  gap: 14rpx;
}

.header-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14rpx;
}

.name {
  min-width: 0;
  flex: 1;
  color: #ffffff;
  font-size: 32rpx;
  font-weight: 800;
  line-height: 1.25;
}

.hot {
  flex: 0 0 auto;
  padding: 8rpx 12rpx;
  border-radius: 999rpx;
  background: rgba(255, 79, 129, 0.16);
  color: #ff7ea2;
  font-size: 22rpx;
  font-weight: 700;
  line-height: 1.2;
}

.meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx 18rpx;
  color: #a9afbd;
  font-size: 24rpx;
}
</style>
