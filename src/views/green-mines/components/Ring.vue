<template>
  <div
    class="auto-gauge-container"
    :style="{ width: props.size + 'px', height: props.size + 'px' }">
    <div ref="chartRef" class="chart-box"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  value: { type: Number, default: 63 },
  title: { type: String, default: '复垦率' },
  size: { type: Number, default: 350 }, // 只需要改这一个数字，内部全部自动缩放
})

const chartRef = ref(null)
let myChart = null

// =======================================================
// 【核心逻辑】根据 size 动态计算所有比例参数
// =======================================================
const scale = computed(() => props.size / 350) // 以 350px 为基准比例

const chartParams = computed(() => ({
  outerWidth: 18 * scale.value,
  innerWidth: 15 * scale.value,
  fontSizeVal: 50 * scale.value,
  fontSizeUnit: 30 * scale.value,
  fontSizeTitle: 24 * scale.value,
  paddingTop: 20 * scale.value,
  paddingUnit: 30 * scale.value,
  paddingTitle: 20 * scale.value,
  shadowBlur: 15 * scale.value,
}))

const initChart = () => {
  if (!chartRef.value) return
  myChart = echarts.init(chartRef.value)

  const p = chartParams.value // 取得计算后的参数

  const option = {
    backgroundColor: 'transparent',
    series: [
      {
        type: 'gauge',
        radius: '85%',
        axisLine: { show: false }, // 隐藏轨道线
        axisTick: { show: false }, // 隐藏小刻度
        splitLine: { show: false }, // 隐藏大刻度
        axisLabel: { show: false }, // 隐藏刻度数值
        pointer: { show: false }, // 隐藏指针
        progress: { show: false }, // 隐藏进度条
        startAngle: 90,
        endAngle: -270,
        axisLine: {
          lineStyle: {
            width: p.outerWidth,
            color: [[1, 'rgba(36, 196, 255, 0.08)']],
          },
        },
        axisTick: { distance: -p.outerWidth, length: 5 * scale.value },
        splitLine: { distance: -p.outerWidth, length: 10 * scale.value },
        progress: {
          show: true,
          width: p.outerWidth,
          itemStyle: {
            color: '#24C4FF',
            roundCap: true,
            shadowBlur: p.shadowBlur,
            shadowColor: 'rgba(36, 196, 255, 0.8)',
          },
        },
        detail: { show: false },
        data: [{ value: props.value }],
      },
      {
        type: 'gauge',
        radius: '65%',
        startAngle: 90,
        endAngle: 450,
        clockwise: false,
        // --- 彻底隐藏所有仪表盘图形组件 ---
        axisLine: { show: false }, // 隐藏轨道线
        axisTick: { show: false }, // 隐藏小刻度
        splitLine: { show: false }, // 隐藏大刻度
        axisLabel: { show: false }, // 隐藏刻度数值
        pointer: { show: false }, // 隐藏指针
        progress: { show: false }, // 隐藏进度条
        axisLine: {
          lineStyle: {
            width: p.innerWidth,
            color: [[1, 'rgba(255, 75, 75, 0.08)']],
          },
        },

        axisTick: { distance: -p.innerWidth, length: 4 * scale.value },
        splitLine: { distance: -p.innerWidth, length: 8 * scale.value },
        progress: {
          show: true,
          width: p.innerWidth,
          itemStyle: {
            color: '#FF4B4B',
            roundCap: true,
            shadowBlur: p.shadowBlur,
            shadowColor: 'rgba(255, 75, 75, 0.8)',
          },
        },
        detail: { show: false },
        data: [{ value: props.value }],
      },
      {
        type: 'gauge',
        radius: '0%',
        // --- 彻底隐藏所有仪表盘图形组件 ---
        axisLine: { show: false }, // 隐藏轨道线
        axisTick: { show: false }, // 隐藏小刻度
        splitLine: { show: false }, // 隐藏大刻度
        axisLabel: { show: false }, // 隐藏刻度数值
        pointer: { show: false }, // 隐藏指针
        progress: { show: false }, // 隐藏进度条
        detail: {
          show: true,
          offsetCenter: [0, '0%'],
          formatter: (val) => `{val|${val}}{unit|%}\n{title|${props.title}}`,
          rich: {
            val: {
              fontSize: p.fontSizeVal,
              color: '#24C4FF',
              fontWeight: 'bold',
              padding: [p.paddingTop, 0, 0, 0],
            },
            unit: {
              fontSize: p.fontSizeUnit,
              color: '#fff',
              fontWeight: 'bold',
              padding: [p.paddingUnit, 0, 0, 5],
            },
            title: {
              fontSize: p.fontSizeTitle,
              color: '#d5dbdb',
              padding: [p.paddingTitle, 0, 0, 0],
            },
          },
        },
        data: [{ value: props.value }],
      },
    ],
  }
  myChart.setOption(option)
}

// 监听 size 和 value 的变化并自动刷新
watch([() => props.value, () => props.size], () => {
  if (myChart) {
    myChart.dispose() // 尺寸大幅改变建议销毁重绘，保证比例精准
    initChart()
  }
})

onMounted(() => {
  initChart()
  window.addEventListener('resize', () => myChart?.resize())
})

onUnmounted(() => myChart?.dispose())
</script>

<style scoped>
.auto-gauge-container {
  background: transparent;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
}
.chart-box {
  width: 100%;
  height: 100%;
}
</style>
