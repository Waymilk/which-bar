<template>
  <button class="action-button" :class="[type, { active }]" :loading="loading" :disabled="loading" @click.stop="$emit('tap')">
    <text class="icon">{{ icon }}</text>
    <text>{{ label }}</text>
    <text class="count">{{ count }}</text>
  </button>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    required: true
  },
  count: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['tap'])

const config = {
  like: { icon: '👍', label: '点赞' },
  dislike: { icon: '👎', label: '倒赞' },
  checkin: { icon: '✓', label: '打卡' },
  want: { icon: '★', label: '想去' }
}

const icon = computed(() => (config[props.type] && config[props.type].icon) || '•')
const label = computed(() => (config[props.type] && config[props.type].label) || props.type)
</script>

<style lang="scss" scoped>
.action-button {
  display: inline-flex;
  height: 58rpx;
  min-width: 0;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 0 14rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.06);
  color: #d9dde6;
  font-size: 22rpx;
  line-height: 58rpx;
}

.action-button.active {
  border-color: rgba(255, 209, 102, 0.55);
  background: rgba(255, 209, 102, 0.18);
  color: #ffd166;
}

.icon,
.count {
  font-weight: 800;
}

.action-button[disabled] {
  opacity: 0.7;
}
</style>
