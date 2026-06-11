<script>
export default {
  onLaunch() {
    console.log('深圳周六酒局 MVP started')
  }
}
</script>

<style lang="scss">
page {
  min-height: 100%;
  background: #08080b;
  color: #f8fafc;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

view,
text,
button,
input,
textarea,
scroll-view {
  box-sizing: border-box;
}

button {
  padding: 0;
  margin: 0;
  border: none;
  line-height: 1;
  background: transparent;

  &::after {
    border: none;
  }
}

.page-shell {
  min-height: 100vh;
  padding: 32rpx 28rpx 156rpx;
  background:
    radial-gradient(circle at 18% 0%, rgba(255, 79, 129, 0.16), transparent 28%),
    linear-gradient(180deg, #111117 0%, #08080b 44%, #08080b 100%);
}

.muted {
  color: #a9afbd;
}

.section-title {
  margin: 36rpx 0 18rpx;
  color: #f8fafc;
  font-size: 34rpx;
  font-weight: 700;
}

.panel {
  padding: 28rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  border-radius: 16rpx;
  background: #17171f;
}
</style>
