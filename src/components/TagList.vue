<template>
  <view class="tag-list" v-if="normalizedTags.length">
    <text class="tag" v-for="tag in normalizedTags" :key="tag">{{ tag }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tags: {
    type: Array,
    default: () => []
  }
})

const normalizedTags = computed(() => props.tags.filter(Boolean))
</script>

<style lang="scss" scoped>
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.tag {
  max-width: 220rpx;
  padding: 8rpx 14rpx;
  overflow: hidden;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.07);
  color: #d9dde6;
  font-size: 22rpx;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
