<template>
  <div class="chart-measure">
    <div
      class="btn"
      @click="initCamera"
      :style="{ backgroundColor: '#069c8e' }"
      title="初始化视角">
      <el-icon :size="30" color="#fff"><HomeFilled /></el-icon>
    </div>
    <div
      class="btn"
      @click="changeIot"
      :style="{ backgroundColor: isShow ? '#069c8e' : '#909399' }"
      title="物联网设备显示/隐藏">
      <img src="/img/bi/device-icon.png" width="40px" />&nbsp;
    </div>
    <div
      class="btn"
      title="测量工具"
      @click="showOrHide"
      :style="{ backgroundColor: '#069c8e' }">
      <!-- :style="{backgroundColor: isOpen?'#069c8e':'#909399'}" -->
      <img src="/img/bi/measure-icon.png" width="40px" />&nbsp;
    </div>
    <div
      class="btn"
      :title="isOutline?'填充模式':'轮廓模式'"
      @click="emit('changeOutline', !isOutline)"
      :style="{ backgroundColor: '#069c8e' }">
      <!-- :style="{backgroundColor: isOpen?'#069c8e':'#909399'}" -->
      <img src="@/assets/images/bi/outline.png"width="40px" />&nbsp;
    </div>
    <div :class="['drawer-div', { 'drawer-open': isOpen }]">
      <div
        v-for="(item, index) in measureList"
        :key="index"
        class="measure-div">
        <div
          class="measure-child"
          :title="item.name"
          @click="changeBtn(item.name)">
          <img :src="item.img" :width="item.name=='坡面角'?'16px':'20px'"/>
        </div>
        <div class="measure-child-text">{{ item.name }}</div>
      </div>
    </div>
    <!-- <div>
      <div class="legend" v-for="item1 in legendList" :style="{backgroundColor: item1.color}">{{ item1.name }}</div>
    </div> -->
  </div>
</template>

<script setup>
import { watch, reactive, ref ,defineProps} from 'vue'

const props = defineProps({
  isOutline: {
    type: Boolean,
    default: false
  }
})

const isOpen = ref(false)
const isShow = ref(true)
const measureList = ref([
  { id: 1, name: '空间距离', img: 'img/icon/kongjianceliang.png' },
  { id: 2, name: '水平面积', img: 'img/icon/tiedimianji_1.png' },
  { id: 4, name: '贴地距离', img: 'img/icon/tiedijuli.png' },
  { id: 5, name: '贴地面积', img: 'img/icon/tiedimianji.png' },
  { id: 8, name: '坐标测量', img: 'img/icon/zuobiaoceliang.png' },
  { id: 9, name: '坡面角', img: 'img/icon/sanjiaoceliang1.png' },
  { id: 10, name: '清除结果', img: 'img/icon/qingchu.png' },
])

const emit = defineEmits(['changeBtnParent', 'showOrhideIot', 'init','changeOutline'])

const changeBtn = (value) => {
  emit('changeBtnParent', value)
}

// 物联网设备显示隐藏
function changeIot() {
  isShow.value = !isShow.value
  emit('showOrhideIot', isShow.value)
}

// 测量工具显示隐藏
function showOrHide() {
  isOpen.value = !isOpen.value
}

// 初始化视角
function initCamera() {
  emit('init')
}
</script>

<style lang="less" scoped>
.chart-measure {
  // display: flex;
  justify-content: flex-start;
  // width: 100%;
  position: absolute;
  top: 0px;
  right: 0px;
  padding-left: 10px;
  box-sizing: border-box;
}
.btn {
  width: 40px;
  height: 40px;
  background-color: #909399;
  // border: 2px solid #909399;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
  cursor: pointer;
  margin-left: 10px;
  margin-right: 20px;
  margin-bottom: 10px;
  pointer-events: all;
  > img {
    margin-left: 5px;
    width: 30px;
    height: 30px;
  }
}
.btn:hover {
  scale: 1.05;
}
.btn:active {
  scale: 0.9;
}
.drawer-div {
  width: 0px;
  // display: flex;
  justify-content: center;
  align-items: center;
  // border: 1px solid #ccc;
  transition: width 0.3s ease;
  overflow: hidden;
  pointer-events: all;
  // background: linear-gradient(90deg, rgba(218, 240, 225, 0.08) 0%, rgba(222, 250, 255, 0.08) 99.75%);
  background: rgba(0, 0, 0, 0.38);
  border-radius: 5px;
  margin-left: 3px;
  .measure-div {
    width: 54px;
    height: 70px;
    cursor: pointer;
    // margin-right: 20px;
    margin-top: 10px;
    .measure-child {
      width: 40px;
      height: 40px;
      background-image: url('@/assets/images/bi/icon-bg.png');
      background-size: 100% 100%;
      text-align: center;
      line-height: 40px;
      margin-left: 8px;
      margin-bottom: 3px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .measure-child-text {
      color: #d5dbdb;
      font-size: 12px;
      text-align: center;
      font-weight: 600;
      margin-left: 2px;
    }
    &:active {
      scale: 0.9;
    }
  }
}
.drawer-open {
  // width: 480px;
  width: 54px;
}

.legend {
  width: 60px;
  height: 26px;
  text-align: center;
}
</style>
