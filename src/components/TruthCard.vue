<template>
  <view class="card-wrap" @click="$emit('flip')">
    <view class="card" :class="{ flipped }">
      <view class="card-face card-front">
        <text class="front-title">真心话</text>
        <text class="front-subtitle">{{ card.category || '酒局卡牌' }}</text>
      </view>
      <view class="card-face card-back">
        <text class="category">{{ card.category || '真心话' }}</text>
        <text class="content">{{ card.content || '今晚想问的问题还在路上。' }}</text>
        <text class="level">{{ card.level || 'normal' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
defineProps({
  card: {
    type: Object,
    default: () => ({})
  },
  flipped: {
    type: Boolean,
    default: false
  }
})

defineEmits(['flip'])
</script>

<style lang="scss" scoped>
.card-wrap {
  width: 100%;
  max-width: 620rpx;
  height: 720rpx;
  margin: 0 auto;
  perspective: 1000px;
}

.card {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.6s;
}

.card.flipped {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 46rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.12);
  border-radius: 24rpx;
  backface-visibility: hidden;
  box-shadow: 0 30rpx 80rpx rgba(0, 0, 0, 0.28);
}

.card-front {
  background: linear-gradient(145deg, #20172f, #101018 52%, #2a1f13);
}

.card-back {
  transform: rotateY(180deg);
  background: linear-gradient(145deg, #ffb347, #ff4f81);
  color: #111111;
}

.front-title {
  color: #ffd166;
  font-size: 72rpx;
  font-weight: 900;
}

.front-subtitle,
.category,
.level {
  margin-top: 18rpx;
  font-size: 26rpx;
  font-weight: 800;
}

.front-subtitle {
  color: #d9dde6;
}

.content {
  margin-top: 36rpx;
  color: #111111;
  font-size: 42rpx;
  font-weight: 900;
  line-height: 1.45;
  text-align: center;
}
</style>
