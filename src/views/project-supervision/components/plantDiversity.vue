<template>
  <div class="plant-content">
    <div class="bottom-content-title">{{ props.childTopics.indexName }}</div>
    <div class="plant-bottom-content-div" >
      <div v-for="(item, index) in tifDataList" :key="index" v-loading="item.loading"
        :style="{
          borderColor: colorIndex == index ? 'orange' : '#409eff',
          color: colorIndex == index ? 'orange' : '',
        }"
        @click="choiceThreeMenu(item, index)"
        class="bottom-content-div-child"
      >
        <div>{{ item.minioObject }}</div>
        <div>{{ item.imageDate }}</div>
        <!-- <div>{{ item.label }}</div> -->
        <div class="close-btn" v-if="colorIndex == index" @click.stop="closeEcological">
          <el-icon><SwitchButton /></el-icon>关闭
        </div>
      </div>
    </div>
  </div>
  <div class="legend">
    <ChartPosition
      ref="chartPositionRef"
      v-if="chartShow"
      @closeChart="onCloseChart"></ChartPosition>
    <TiffColorBlock
      ref="tiffColorDialogRef"
      v-if="colorBarVisble"
      @change="onColorsChange"
      @colorClose="onColorClose"></TiffColorBlock>
  </div>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted, nextTick, getCurrentInstance } from "vue";
import { SetUp, StarFilled,  Operation, CircleCheck } from '@element-plus/icons-vue'
import { ecologicalQuery } from '@/api/home/data-manage.js'
import { getEcologicalImageData } from '@/api/project-supervision'
import { getTif2HeatMap, getTifGlobalZRange } from '@/api/home/data-manage.js'
import ChartPosition from '@/views/data-cube/components/chartPosition.vue'
import TiffColorBlock from '@/views/data-cube/components/tiffColorBlock.vue'
// 父组件传值
const props = defineProps({
  childTopics: {
    type: Object,
    required: true,
    default: {}
  }
});
const emits = defineEmits(['addEcologicalData', 'clearEcological']);
const { proxy } = getCurrentInstance()
const tifDataList = ref([])
const listLoading = ref(false)
const colorIndex = ref(null)
// 统一的色带最大值和最小值，中断值
const maxMinValue = ref(null)
const colorBarVisble = ref(false)
const chartPositionRef = ref(null)
const tiffColorDialogRef = ref(null)
const plantInfo = ref(null)
const chartShow = ref(false)
const imageLayerData = ref([])
// 加载生态参量位置
const positionData = reactive({
  xmin: 111.1860639375337,
  xmax: 111.32350123418917,
  ymin: 39.664538539995824,
  ymax: 39.81140490009271,
})
onMounted(()=>{
  console.log("childTopics====",props.childTopics)
  getPlantEcological()
  nextTick(()=>{
    const scrollPlant = document.querySelector('.plant-bottom-content-div')
    scrollPlant.addEventListener('wheel', (event) => {
      // 阻止默认的垂直滚动行为
      event.preventDefault()
      // 计算水平滚动的距离
      const scrollAmount = event.deltaY // deltaY 表示垂直滚动的距离
      // 调整水平滚动位置
      scrollPlant.scrollLeft += scrollAmount
    })
  })
})
// 初始化生态参量-植物多样性
function getPlantEcological() {
  const params = {
    indexId: props.childTopics.indexId,
    subTopicId: props.childTopics.indexId == 8 ? '1506221234003001':'1506221234004002',
  }
  listLoading.value = true
  getEcologicalImageData(params).then((res) => {
    if (res.code == 200) {
      tifDataList.value = res.data.map((item) => ({ ...item, loading: false }))
    }
  }).finally(() => {
    listLoading.value = false
  })
}

// 点击详情
async function choiceThreeMenu(item, index) {
  colorIndex.value = index
  plantInfo.value = item
  addEcological(item, index)
}

// 加载植物生物量
function addEcological(record, index) {
  // 其他类型
  if (maxMinValue.value) {
    // 同一类型不需要重新请求
    // 其他类型使用色带
    colorBarVisble.value = true
    nextTick(() => {
      proxy.$refs['tiffColorDialogRef'].renderColors({
        ...maxMinValue.value,
        type: 'other',
      })
      setTimeout(() => {
        record.loading = false
      }, 800)
    })
  } else {
    // 切换类型需要重新请求
    const fileUrls = []
    tifDataList.value.forEach((item) => {
      fileUrls.push({
        minioBucket: item.minioBucket,
        minioObject: item.minioObject.replace(/:/g, '-'),
      })
    })
    // const formData = new FormData()
    // formData.append('fileUrls', fileUrls)
    // formData.append('action', 'getTifGlobalZRange')
    // formData.append('jenkscount', 7)
    const params = {
      tiffSet: fileUrls,
      jenkscount: 7,
    }
    getTifGlobalZRange(params).then((res) => {
      maxMinValue.value = res.data
      // 其他类型使用色带
      colorBarVisble.value = true
      nextTick(() => {
        proxy.$refs['tiffColorDialogRef'].renderColors({
          ...res.data,
          type: 'other',
        })
      })
      setTimeout(() => {
        record.loading = false
      }, 800)
    }).catch(() => {
      // stopPlay()
      record.loading = false
    })
  }
}

// 色带改变
function onColorsChange(cloortable) {
  const params = {
    minioBucket: plantInfo.value.minioBucket,
    minioObject: plantInfo.value.minioObject,
    colorTable: cloortable,
  }
  getTif2HeatMap(params).then((res) => {
    if (res.data && res.code == 200) {
      // let flyTo = true
      // if (isPlay.value && palyCount > 0) flyTo = false
      positionData.xmin = res.data.xmin
      positionData.xmax = res.data.xmax
      positionData.ymin = res.data.ymin
      positionData.ymax = res.data.ymax
      emits('addEcologicalData', res.data, colorIndex.value, positionData, tifDataList.value)
      
    }
  })
  .catch(() => {
    // playState = 3
  })
}

// 关闭参量反演
function closeEcological() {
  emits('clearEcological')
  onCloseChart()
  onColorClose()
  colorIndex.value = null
}

// 关闭渲染图例
function onColorClose() {
  colorBarVisble.value = false
}

// 关闭z值趋势图
function onCloseChart() {
  chartShow.value = false
}

function pushEchartData(dateList, zList) {
  chartShow.value = true
  chartPositionRef.value.setChartsData(dateList, zList)
}

defineExpose({
  pushEchartData,
})

</script>

<style lang="less" scoped>
.plant-content {
  width: 900px;
  height: 160px;
  background-image: url('@/assets/images/bi/historyBg.png');
  background-size: 100% 100%;
  position: absolute;
  left: 50%;
  bottom: 50px;
  transform: translate(-50%, -20%);
  pointer-events: all;
  .filter-div {
    position: absolute;
    height: 40px;
    width: 200px;
    top: -5px;
    right: 50px;
  }
  .bottom-content-title {
    height: 28px;
    width: 300px;
    line-height: 38px;
    font-size: 18px;
    font-family: PangMen;
    color: #eef1fa;
    margin-left: 60px;
    margin-bottom: 6px;
  }
  .plant-bottom-content-div {
    width: 880px;
    margin: 1px 10px;
    height: 120px;
    display: flex;
    align-items: center;
    overflow-x: auto;
    pointer-events: auto;
    .bottom-content-div-child {
      width: 200px;
      height: 100px;
      margin: 5px 10px 5px 0px;
      border: 2px solid #409eff;
      background-image: url('@/assets/images/bi/tif.png');
      background-size: 100% 100%;
      flex-shrink: 0;
      cursor: pointer;
      position: relative;
      .close-btn {
        position: absolute;
        right: 0px;
        top: 5px;
        color: #fff;
        height: 20px;
        width: 60px;
        font-family: PangMen;
        font-size: 16px;
        display: flex;
        align-items: center;
        &:hover {
          color: #00d361;
        }
        &:active {
          scale: 0.9;
        }
      }
      > div {
        width: 100%;
        // height: 30px;
        line-height: 30px;
      }
      > div:nth-child(1) {
        margin-top: 30px;
        box-sizing: border-box;
        font-weight: 600;
        height: 30px;
        text-align: center;
        white-space: nowrap; /* 不换行 */
        overflow: hidden; /* 隐藏超出的内容 */
        text-overflow: ellipsis; /* 用省略号表示被隐藏的部分 */
        padding: 0px 5px;
      }
      > div:nth-child(2) {
        text-align: center;
        font-weight: 600;
      }
      > div:nth-child(3) {
        text-align: center;
        white-space: nowrap; /* 不换行 */
        overflow: hidden; /* 隐藏超出的内容 */
        text-overflow: ellipsis; /* 用省略号表示被隐藏的部分 */
        padding: 0px 5px;
        box-sizing: border-box;
      }
      > div:nth-child(4) {
        text-align: center;
        font-weight: 600;
      }

      .mask {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.436);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        font-weight: bold;
        border-radius: 4px;
        z-index: 9999;
        user-select: none;
        .mask-status{
          animation: pulse 1.5s infinite;
        }
      }
      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.8;
        }
      }
    }
  }
}
.legend {
  position: absolute;
  top: 0px;
  right: -380px;
  width: 330px;
  z-index: 10;
  pointer-events: auto;
}
</style>
  