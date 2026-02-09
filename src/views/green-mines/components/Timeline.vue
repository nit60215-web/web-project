<template>
  <div
    class="chart-container"
    :class="{ collapsed: isCollapsed }"
    :data-current-node="currentNode">
    <!-- 展开状态：显示当前节点信息 -->
    <div v-if="!isCollapsed" class="current-node-overlay">
      <span class="label">当前节点</span>
      <span class="value">{{ currentNode }}</span>
    </div>

    <!-- 上一页按钮 -->
    <el-button
      v-if="!isCollapsed"
      type="text"
      :icon="Back"
      @click="prevPage"
      class="nav-btn prev"
      :disabled="currentPage <= 0"></el-button>

    <!-- 折叠/展开按钮 -->
    <el-button
      type="text"
      :icon="isCollapsed ? ArrowRight : ArrowLeft"
      @click="toggleCollapse"
      :class="{ collapsed: isCollapsed }"
      class="btn collapse-btn"></el-button>

    <!-- 下一页按钮 -->
    <el-button
      v-if="!isCollapsed"
      type="text"
      :icon="Right"
      @click="nextPage"
      class="nav-btn next"
      :disabled="currentPage >= totalPages - 1"></el-button>

    <!-- ECharts 时间轴容器 -->
    <div ref="chartRef" class="chart" v-show="!isCollapsed"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ArrowLeft, ArrowRight, Back, Right } from '@element-plus/icons-vue'
import * as echarts from 'echarts'

// refs
const chartRef = ref(null)
const currentNode = ref('')
const isCollapsed = ref(false)
const currentPage = ref(0)
const emit = defineEmits(["timeChange"]);

let myChart = null

// === 数据配置 ===
const fullTimeData = [
  '2025-07-17',
  '2025-08-11',
  '2025-09-08',
  '2025-09-17',
]

const itemsPerPage = 6
const totalPages = Math.ceil(fullTimeData.length / itemsPerPage)

// 计算当前页数据
const getCurrentPageData = () => {
  const start = currentPage.value * itemsPerPage
  return fullTimeData.slice(start, start + itemsPerPage)
}

// 初始化当前节点
currentNode.value = fullTimeData[0]

// === 主题颜色 ===
const themeColors = {
  bg: '#102c4380',
}

// === 方法 ===
const prevPage = () => {
  if (currentPage.value > 0) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages - 1) {
    currentPage.value++
  }
}

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  if (!isCollapsed.value && myChart) {
    setTimeout(() => myChart.resize(), 300)
  }
}

// === 图表初始化 ===
const initChart = () => {
  if (!chartRef.value) return
  myChart = echarts.init(chartRef.value)

  const pageData = getCurrentPageData()
  const option = {
    // backgroundColor: themeColors.bg,
    timeline: {
      axisType: 'category',
      data: pageData,
      currentIndex: 0,
      left: 40,
      right: 40,
      bottom: 0,
      height: 45,
      showControl: false,
      autoPlay: false,
      lineStyle: {
        color: '#00eaff',
        width: 2,
        shadowBlur: 8,
        shadowColor: 'rgba(0, 234, 255, 0.5)',
        opacity: 0.7,
      },
      itemStyle: {
        symbol: 'circle',
        symbolSize: 5,
        color: 'rgba(0, 234, 255, 0.2)',
        borderColor: '#00eaff',
        borderWidth: 1,
        shadowBlur: 5,
        shadowColor: 'rgba(0, 234, 255, 0.4)',
      },
      label: {
        color: '#a0b4c8',
        fontSize: 11,
        fontFamily: 'Orbitron, "DS-Digital", monospace',
        fontWeight: 'bold',
        align: 'center',
        padding: [8, 0, 0, 0],
      },
      checkpointStyle: {
        symbol: 'circle',
        symbolSize: 10,
        color: '#00eaff',
        borderColor: '#fff',
        borderWidth: 2,
        shadowBlur: 15,
        shadowColor: '#00eaff',
      },
      controlStyle: {
        show: false,
      },
    },
    options: pageData.map(() => ({})), // 必须与 data 长度一致
  }

  myChart.setOption(option)

  // 监听时间轴变化
  myChart.on('timelinechanged', (params) => {
    const currentData = getCurrentPageData()
    currentNode.value = currentData[params.currentIndex]
  })
}

// === 翻页时更新图表 ===
watch(currentPage, () => {
  if (!myChart) return
  const pageData = getCurrentPageData()
  myChart.setOption({
    timeline: {
      data: pageData,
      currentIndex: 0,
    },
    options: pageData.map(() => ({})),
  })
  currentNode.value = pageData[0]
})
watch(currentNode, () => {
  let index = fullTimeData.findIndex(item=>item===currentNode.value)
  emit('timeChange',index)
})

// === 响应式 ===
const resizeHandler = () => {
  if (myChart && !isCollapsed.value) {
    myChart.resize()
  }
}

// === 生命周期 ===
onMounted(() => {
  initChart()
  window.addEventListener('resize', resizeHandler)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeHandler)
  if (myChart) {
    myChart.dispose()
    myChart = null
  }
})
</script>

<style scoped lang="less">
.chart-container {
  pointer-events: auto;
  position: relative;
  width: 30%;
  height: 100px;
  background-color: #102c4380;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 234, 255, 0.2);
  transition: width 0.3s ease;
  box-shadow: 0 0 10px rgba(0, 234, 255, 0.2);

  &.collapsed {
    width: 100px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    &::after {
      content: attr(data-current-node);
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #ffffff;
      font-size: 12px;
      font-weight: bold;
      font-family: 'Orbitron', 'DS-Digital', 'Consolas', monospace;
      text-shadow: 0 0 8px rgba(0, 234, 255, 0.8);
      pointer-events: none;
      white-space: nowrap;
    }

    .current-node-overlay {
      display: none;
    }
  }

  // 当前节点文字（展开状态）
  .current-node-overlay {
    position: absolute;
    top: 0;
    right: 30px;
    z-index: 10;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    pointer-events: none;

    .label {
      font-size: 10px;
      color: #bfd8f3;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .value {
      font-size: 14px;
      font-weight: bold;
      color: #ffffff;
      font-family: 'Orbitron', 'DS-Digital', 'Consolas', monospace;
      text-shadow: 0 0 10px rgba(0, 234, 255, 0.8);
    }
  }

  // 图表区域
  .chart {
    width: 100%;
    height: 100%;
  }

  // 导航按钮（上一页 / 下一页）
  .nav-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 20;
    color: #00eaff;
    padding: 6px;
    background: transparent;
    border: none;
    font-size: 16px;

    &.prev {
      left: 8px;
    }

    &.next {
      right: 0;
    }

    &:hover:not(:disabled) {
      color: #ffffff;
    }

    &:disabled {
      color: rgba(0, 234, 255, 0.3) !important;
      cursor: not-allowed;
    }
  }

  // 折叠/展开按钮
  .btn {
    position: absolute;
    top: 10%;
    right: 8px;
    transform: translateY(-50%);
    z-index: 20;
    color: #00eaff;
    padding: 6px;
    background: transparent;
    border: none;

    &.collapsed {
      top: 50% !important;
    }

    &:hover {
      color: #ffffff;
    }
  }
}
</style>
