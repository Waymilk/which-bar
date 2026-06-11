<template>
  <button class="join-button" :loading="loading" :disabled="loading" @click="$emit('join')">
    我周六想去 · 已有 {{ joinedCount }} 人
  </button>
</template>

<script setup>
defineProps({
  joinedCount: {
    type: Number,
    default: 0
  },
  loading: {
    type: Boolean,
    default: false
  }
})

defineEmits(['join'])
</script>

<style lang="scss" scoped>
.join-button {
  width: 100%;
  height: 92rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #ff4f81 0%, #ffb347 100%);
  color: #111111;
  font-size: 30rpx;
  font-weight: 800;
  line-height: 92rpx;
  text-align: center;
}

.join-button[disabled] {
  opacity: 0.7;
}
</style>
