<template>
  <view class="page-shell">
    <view class="hero">
      <text class="title">管理酒吧</text>
      <text class="subtitle">新增或编辑深圳周六酒局的占位酒吧</text>
    </view>

    <view v-if="!hasPermission" class="panel no-auth">
      <text>暂无管理权限</text>
      <text class="muted">请先在 constants.js 和云函数中配置管理员 openid</text>
    </view>

    <view class="openid-panel">
      <view class="openid-copy">
        <view class="openid-text">
          <text class="openid-label">当前 openid</text>
          <text class="openid-value">{{ currentOpenid || '未获取' }}</text>
        </view>
        <button class="copy-button" :disabled="!currentOpenid" @click="copyOpenid">复制</button>
      </view>
      <button class="ghost-button" :loading="openidLoading" :disabled="openidLoading" @click="fetchOpenid">
        获取当前 openid
      </button>
    </view>

    <view v-if="hasPermission" class="form">
      <view class="field">
        <text class="label">酒吧 ID（编辑时填写）</text>
        <input v-model="form._id" class="input" placeholder="留空则新增" placeholder-class="placeholder" />
      </view>
      <view class="field" v-for="field in textFields" :key="field.key">
        <text class="label">{{ field.label }}</text>
        <input
          v-model="form[field.key]"
          class="input"
          :type="field.type || 'text'"
          :placeholder="field.placeholder || field.label"
          placeholder-class="placeholder"
        />
      </view>
      <view class="field">
        <text class="label">标签（逗号分隔）</text>
        <input v-model="tagsText" class="input" placeholder="适合聊天, 氛围轻松" placeholder-class="placeholder" />
      </view>
      <view class="field">
        <text class="label">避雷点（逗号分隔）</text>
        <input v-model="warningsText" class="input" placeholder="周六可能排队, 卡座偏贵" placeholder-class="placeholder" />
      </view>
      <view class="field">
        <text class="label">描述</text>
        <textarea v-model="form.description" class="textarea" placeholder="简单描述这家酒吧" placeholder-class="placeholder" />
      </view>

      <button class="save-button" :loading="saving" :disabled="saving" @click="saveBar">保存酒吧</button>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { ADMIN_OPENIDS } from '../../utils/constants'
import { callCloudFunction } from '../../utils/request'
import { getWeixinLoginCode } from '../../utils/auth'

const saving = ref(false)
const openidLoading = ref(false)
const currentOpenid = ref('')
const tagsText = ref('')
const warningsText = ref('')

const form = reactive({
  _id: '',
  name: '',
  area: '',
  address: '',
  avgPrice: '',
  score: '',
  coverImage: '',
  musicType: '',
  description: '',
  likeCount: '',
  dislikeCount: '',
  checkinCount: '',
  wantCount: '',
  groupQrImage: '',
  hostWechat: ''
})

const textFields = [
  { key: 'name', label: '酒吧名' },
  { key: 'area', label: '区域' },
  { key: 'address', label: '地址' },
  { key: 'avgPrice', label: '人均价格', type: 'number' },
  { key: 'score', label: '评分', type: 'digit' },
  { key: 'coverImage', label: '封面图 URL' },
  { key: 'musicType', label: '音乐类型' },
  { key: 'likeCount', label: '点赞数', type: 'number' },
  { key: 'dislikeCount', label: '倒赞数', type: 'number' },
  { key: 'checkinCount', label: '打卡数', type: 'number' },
  { key: 'wantCount', label: '想去数', type: 'number' },
  { key: 'groupQrImage', label: '群二维码图片 URL' },
  { key: 'hostWechat', label: '群主微信号' }
]

const hasPermission = computed(() => {
  return ADMIN_OPENIDS.length === 0 || ADMIN_OPENIDS.includes(currentOpenid.value)
})

function splitList(value) {
  return value
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

async function saveBar() {
  if (!form.name) {
    uni.showToast({
      title: '请填写酒吧名',
      icon: 'none'
    })
    return
  }

  saving.value = true
  try {
    const bar = {
      ...form,
      avgPrice: Number(form.avgPrice) || 0,
      score: Number(form.score) || 0,
      likeCount: Number(form.likeCount) || 0,
      dislikeCount: Number(form.dislikeCount) || 0,
      checkinCount: Number(form.checkinCount) || 0,
      wantCount: Number(form.wantCount) || 0,
      tags: splitList(tagsText.value),
      warnings: splitList(warningsText.value)
    }

    if (!bar._id) {
      delete bar._id
    }

    const code = await getWeixinLoginCode()
    const res = await callCloudFunction('adminSaveBar', { bar, code })
    uni.showToast({
      title: res.barId ? '保存成功' : '已保存',
      icon: 'success'
    })
  } finally {
    saving.value = false
  }
}

async function fetchOpenid() {
  openidLoading.value = true
  try {
    const code = await getWeixinLoginCode()
    const res = await callCloudFunction('getOpenId', { code })
    currentOpenid.value = res.openid || ''

    uni.showToast({
      title: currentOpenid.value ? '已获取 openid' : '未获取到 openid',
      icon: 'none'
    })
  } finally {
    openidLoading.value = false
  }
}

function copyOpenid() {
  if (!currentOpenid.value) {
    return
  }

  uni.setClipboardData({
    data: currentOpenid.value
  })
}

onLoad(async () => {
  try {
    const info = uniCloud.getCurrentUserInfo && uniCloud.getCurrentUserInfo()
    currentOpenid.value = (info && info.uid) || (info && info.openid) || ''
  } catch (err) {
    currentOpenid.value = ''
  }

  if (!currentOpenid.value) {
    await fetchOpenid()
  }
})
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
  font-size: 46rpx;
  font-weight: 900;
}

.subtitle {
  color: #a9afbd;
  font-size: 27rpx;
}

.no-auth {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
  color: #ffffff;
  font-size: 30rpx;
  font-weight: 800;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
}

.openid-panel {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 28rpx;
  padding: 22rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  border-radius: 14rpx;
  background: #17171f;
}

.openid-copy {
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.openid-text {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 8rpx;
}

.openid-label {
  color: #a9afbd;
  font-size: 22rpx;
}

.openid-value {
  overflow: hidden;
  color: #f8fafc;
  font-size: 24rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy-button {
  width: 132rpx;
  height: 64rpx;
  border-radius: 999rpx;
  background: #252532;
  color: #ffffff;
  font-size: 24rpx;
  line-height: 64rpx;
}

.ghost-button {
  height: 72rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.14);
  border-radius: 999rpx;
  background: transparent;
  color: #ffb347;
  font-size: 26rpx;
  font-weight: 800;
  line-height: 72rpx;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.label {
  color: #d9dde6;
  font-size: 24rpx;
  font-weight: 700;
}

.input,
.textarea {
  width: 100%;
  border: 1rpx solid rgba(255, 255, 255, 0.1);
  border-radius: 14rpx;
  background: #17171f;
  color: #ffffff;
  font-size: 28rpx;
}

.input {
  height: 84rpx;
  padding: 0 22rpx;
}

.textarea {
  min-height: 180rpx;
  padding: 20rpx 22rpx;
  line-height: 1.5;
}

.placeholder {
  color: #666b78;
}

.save-button {
  height: 92rpx;
  margin-top: 18rpx;
  border-radius: 999rpx;
  background: linear-gradient(135deg, #ff4f81 0%, #ffb347 100%);
  color: #111111;
  font-size: 30rpx;
  font-weight: 900;
  line-height: 92rpx;
}
</style>
