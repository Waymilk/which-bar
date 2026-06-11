<template>
  <view class="page-shell">
    <view class="hero">
      <text class="title">酒局小游戏</text>
      <text class="subtitle">等人、破冰、微醺都能玩</text>
    </view>

    <view class="game-list">
      <view class="game-card primary" @click="goTruthCard">
        <text class="game-title">真心话卡牌</text>
        <text class="game-desc">翻一张今晚的问题</text>
      </view>
      <view class="game-card disabled">
        <text class="game-title">喝酒运势</text>
        <text class="game-desc">coming soon</text>
      </view>
      <view class="game-card disabled">
        <text class="game-title">谁是今晚主角</text>
        <text class="game-desc">coming soon</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { onShareAppMessage } from '@dcloudio/uni-app'

function goTruthCard() {
  uni.navigateTo({
    url: '/pages/truth-card/index'
  })
}

onShareAppMessage(() => ({
  title: '酒局小游戏，先翻一张真心话卡牌',
  path: '/pages/games/index'
}))
</script>

<style lang="scss" scoped>
.hero {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  padding: 18rpx 0 30rpx;
}

.title {
  color: #ffffff;
  font-size: 48rpx;
  font-weight: 900;
}

.subtitle {
  color: #a9afbd;
  font-size: 28rpx;
}

.game-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.game-card {
  display: flex;
  min-height: 180rpx;
  flex-direction: column;
  justify-content: center;
  gap: 12rpx;
  padding: 28rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  border-radius: 18rpx;
  background: #17171f;
}

.game-card.primary {
  background: linear-gradient(145deg, rgba(255, 79, 129, 0.24), rgba(255, 209, 102, 0.16));
}

.game-card.disabled {
  opacity: 0.58;
}

.game-title {
  color: #ffffff;
  font-size: 34rpx;
  font-weight: 900;
}

.game-desc {
  color: #a9afbd;
  font-size: 26rpx;
}
</style>
