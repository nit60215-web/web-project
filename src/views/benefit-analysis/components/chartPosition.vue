<template>
  <div class="chart-modal">
    <div class="chart-close" @click="closeChart">
      <el-icon><Close /></el-icon>
    </div>
    <div class="title-chart">生态图Z值变化趋势</div>
    <div id="zChart"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, getCurrentInstance, onUnmounted } from 'vue'
import * as echarts from 'echarts'
const { proxy } = getCurrentInstance()
const emits = defineEmits(['closeChart'])
let myChart

// 生成随机数据
const generateRandomData = () => {
  return Array.from({ length: 12 }, () => Math.floor(Math.random() * 200) + 50)
}

let option = {
  visualMap: {
    show: false,
    type: 'continuous',
    seriesIndex: 0,
    min: 0,
    max: 200,
  },
  grid: {
    top: '8px',
    left: 0,
    right: 0,
    bottom: 0,
    containLabel: true,
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
      label: {
        backgroundColor: '#6a7985',
      },
    },
  },
  xAxis: {
    type: 'category',
    data: [
      '1月',
      '2月',
      '3月',
      '4月',
      '5月',
      '6月',
      '7月',
      '8月',
      '9月',
      '10月',
      '11月',
      '12月',
    ],
    axisLabel: {
      show: true,
      fontSize: 12,
      color: '#d5dbdb',
      margin: 10,
    },
    axisLine: {
      lineStyle: {
        color: '#508b91',
      },
    },
  },
  yAxis: [
    {
      type: 'value',
      axisLabel: {
        show: true,
        fontSize: 12,
        color: '#d5dbdb',
        marginLeft: 10,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#508b91',
          type: 'dashed',
          opacity: 0.3,
        },
      },
      axisLine: {
        lineStyle: {
          color: '#508b91',
        },
      },
    },
  ],
  series: [
    {
      type: 'line',
      showSymbol: false,
      smooth: true,
      lineStyle: {
        width: 3,
        color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
          {
            offset: 0,
            color: '#00d8ff',
          },
          {
            offset: 1,
            color: '#1fc6ff',
          },
        ]),
      },
      itemStyle: {
        color: '#00d8ff',
        borderColor: '#fff',
        borderWidth: 2,
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgba(0, 216, 255, 0.3)',
          },
          {
            offset: 1,
            color: 'rgba(31, 198, 255, 0.1)',
          },
        ]),
      },
      data: generateRandomData(),
    },
  ],
}

// 更新图表数据
const updateChart = () => {
  option.series[0].data = generateRandomData()
  myChart.setOption(option)
}

onMounted(() => {
  myChart = echarts.init(document.getElementById('zChart'), null, {
    locale: 'ZH',
  })
  window.addEventListener('resize', () => {
    myChart.resize()
  })
  myChart.setOption(option)

  // 添加点击事件监听
  document.getElementById('zChart').addEventListener('click', updateChart)
})

// 组件卸载时移除事件监听
onUnmounted(() => {
  if (document.getElementById('zChart')) {
    document.getElementById('zChart').removeEventListener('click', updateChart)
  }
})

function closeChart() {
  emits('closeChart')
}

function setChartsData(dateList, zList) {
  console.log(zList)
  // 将日期字符串转为 Date 对象，并按时间排序
  const sortedData = dateList
    .map((dateStr, index) => ({
      date: new Date(dateStr),
      value: zList[index],
      originalIndex: index,
    }))
    .sort((a, b) => a.date - b.date) // 升序排序

  // 提取排序后的日期和值
  const sortedDates = sortedData.map(
    (item) => item.date.toISOString().split('T')[0]
  ) // 格式化为 YYYY-MM-DD
  const sortedValues = sortedData.map((item) => item.value)

  // 更新图表选项
  option.xAxis.data = sortedDates
  option.series[0].data = sortedValues
  myChart.setOption(option)
}

defineExpose({
  setChartsData,
})
</script>

<style lang="scss" scoped>
.chart-modal {
  box-sizing: border-box;
  width: 320px;
  background: rgba(1, 1, 1, 0.4);
  // background-image: url("@/assets/images/ecology/bottomBg.png");
  // background-size: 100% 100%;
  border-radius: 5px;
  box-shadow: var(--el-box-shadow);
  overflow-wrap: break-word;
  position: relative;
  margin-bottom: 10px;
  // z-index: 10;
  // top: 8px;
  // right: 340px;
  // pointer-events: auto;
  .chart-close {
    position: absolute;
    right: 5px;
    top: 5px;
    font-weight: 800;
    color: aliceblue;
    font-size: 20px;
    cursor: pointer;
    &:active {
      scale: 0.9;
    }
  }
  .title-chart {
    width: 100%;
    height: 30px;
    line-height: 40px;
    color: #d5dbdb;
    font-size: 20px;
    font-family: PangMen;
    font-weight: 600;
    text-align: center;
  }
  #zChart {
    padding: 10px;
    box-sizing: border-box;
    width: 100%;
    height: 140px;
  }
}
</style>
