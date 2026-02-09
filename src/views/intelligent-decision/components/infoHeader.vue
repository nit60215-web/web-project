<template>
  <div class="header">
    <div class="header-info">
      <span class="header-info-name">序号</span
      >:<span class="header-info-value">{{ patchInfo.fid }}</span>
    </div>
        <div class="header-info">
      <span class="header-info-name">退化等级</span
      >:<span class="header-info-value">{{ map['退化等级'][patchInfo.degradationLevel] }}</span>
    </div>
        <div class="header-info">
      <span class="header-info-name">地理位置</span
      >:<span class="header-info-value">{{ map['位置'][patchInfo.location] }}</span>
    </div>
        <div class="header-info">
      <span class="header-info-name">修复方向</span
      >:<span class="header-info-value">{{ map['土地利用类型'][patchInfo.landUseType] }}</span>
    </div>
        <div class="header-info">
      <span class="header-info-name">斑块面积</span
      >:<span class="header-info-value">{{ patchInfo.area }}m²</span>
    </div>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'
import map from './map.js'

// 定义接收父组件传递的属性
const props = defineProps({
  patchInfo: {
    type: Object,
    default: () => ({}),
  },
})
</script>

<style scoped lang="less">
.header {
  display: flex;
  flex-direction: column;
  &-info {
    margin-bottom: 10px;
    color: #fff;
    font-size: 16px;
    &-name {
      font-weight: bold;
    }
    &-value {
      margin-left: 5px;
    }
  }
}
</style>
