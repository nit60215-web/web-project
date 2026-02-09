<template>
  <ChartCardLayout title="退化可视化" class="chart">
    <div class="degradation-visualization">
      <!-- 环状图 -->
      <div class="chart-container">
        <h3>修复区退化等级占比</h3>
        <div ref="pieChartRef" class="echart"></div>
      </div>

      <!-- 柱状图 -->
      <div class="chart-container">
        <h3>退化等级面积分布</h3>
        <div ref="barChartRef" class="echart"></div>
      </div>
    </div>
  </ChartCardLayout>
</template>

<script setup>
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import * as echarts from 'echarts'
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const pieChartRef = ref(null)
const barChartRef = ref(null)

let pieChart = null
let barChart = null

// 数据
const pieData = [
  { name: '重度退化', value: 8.2, color: '#ff4d4f' },
  { name: '中度退化', value: 21.9, color: '#fa8c16' },
  { name: '轻度退化', value: 37.0, color: '#faad14' },
  { name: '未退化', value: 31.4, color: '#52c41a' },
]

const barData = [
  { name: '重度退化', value: 28.5 },
  { name: '中度退化', value: 74.3 },
  { name: '轻度退化', value: 135.4 },
  { name: '未退化', value: 109.2 },
]

// 初始化饼状图
const initPieChart = () => {
  if (!pieChartRef.value) return

  // 强制设置容器尺寸（防止高度为0）
  pieChartRef.value.style.height = '100%'
  pieChartRef.value.style.width = '100%'

  // 销毁旧实例
  if (pieChart) {
    pieChart.dispose()
    pieChart = null
  }

  try {
    pieChart = echarts.init(pieChartRef.value, null, { locale: 'ZH' })

    const option = {
      backgroundColor: 'transparent',
      title: {
        text: '修复区退化等级占比',
        left: 'center',
        top: 10,
        textStyle: {
          color: '#00d361',
          fontSize: 14,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c}%',
        backgroundColor: 'rgba(10, 25, 41, 0.9)',
        textStyle: { color: '#ffffff' },
      },
      legend: {
        show: true,
        orient: 'horizontal',
        bottom: 10,
        textStyle: {
          color: '#c8c9cc',
          fontSize: 12,
        },
      },
      series: [
        {
          name: '退化等级占比',
          type: 'pie',
          radius: ['50%', '70%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 0,
            borderColor: 'rgba(10, 25, 41, 0.95)',
            borderWidth: 4,
          },
          label: { show: false },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: '#ffffff',
              formatter: '{b}: {c}%',
            },
          },
          labelLine: { show: false },
          data: pieData.map((item) => ({
            value: item.value,
            name: item.name,
            itemStyle: {
              color: item.color,
              borderColor: 'rgba(10, 25, 41, 0.95)',
              borderWidth: 4,
            },
          })),
        },
      ],
    }

    pieChart.setOption(option)

    // 安全 resize
    setTimeout(() => {
      if (pieChart) pieChart.resize()
    }, 0)
  } catch (error) {
    console.error('饼状图初始化失败:', error)
  }
}

// 初始化柱状图
const initBarChart = () => {
  if (!barChartRef.value) return

  barChartRef.value.style.height = '100%'
  barChartRef.value.style.width = '100%'

  if (barChart) {
    barChart.dispose()
    barChart = null
  }

  try {
    barChart = echarts.init(barChartRef.value, null, { locale: 'ZH' })

    const option = {
      backgroundColor: 'transparent',
      title: {
        text: '退化等级面积分布',
        left: 'center',
        top: 10,
        textStyle: {
          color: '#00d361',
          fontSize: 14,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: '{b}: {c} 公顷',
        backgroundColor: 'rgba(10, 25, 41, 0.9)',
        textStyle: { color: '#ffffff' },
      },
      grid: {
        left: '10%',
        right: '10%',
        bottom: '20%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: barData.map((d) => d.name),
        axisLabel: {
          color: '#fff',
          fontSize: 12,
        },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#ccc',
          fontSize: 12,
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)',
          },
        },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: '退化等级面积',
          type: 'bar',
          data: barData.map((d, i) => ({
            value: d.value,
            itemStyle: {
              color: pieData[i].color,
            },
          })),
          barWidth: '35px',
          label: {
            show: true,
            position: 'top',
            formatter: '{c}',
            color: '#fff',
            fontSize: 12,
          },
        },
      ],
    }

    barChart.setOption(option)

    setTimeout(() => {
      if (barChart) barChart.resize()
    }, 0)
  } catch (error) {
    console.error('柱状图初始化失败:', error)
  }
}

const handleResize = () => {
  if (pieChart) pieChart.resize()
  if (barChart) barChart.resize()
}

const initCharts = () => {
  initPieChart()
  initBarChart()
}

// 在 onMounted 中修改
onMounted(() => {
  const resizeObserver = new ResizeObserver(() => {
    handleResize();
  });

  // 监听包含图表的容器
  if (pieChartRef.value) resizeObserver.observe(pieChartRef.value);
  if (barChartRef.value) resizeObserver.observe(barChartRef.value);

  nextTick(() => {
    initCharts();
    window.addEventListener('resize', handleResize);
  });
});

onUnmounted(() => {
  if (pieChart) {
    pieChart.dispose()
    pieChart = null
  }
  if (barChart) {
    barChart.dispose()
    barChart = null
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.chart {
  width: 100%;
  height: fit-content;
  background-color: rgba(10, 25, 41, 0.9);
  border-radius: 8px;
  box-sizing: border-box;
  padding: 15px;
}

.degradation-visualization {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.chart-container {
  border-radius: 8px;
  padding: 15px;
  height: 300px; /* 固定高度，确保图表有足够空间 */
  display: flex;
  flex-direction: column;
  background-color: rgba(10, 25, 41, 0.9);
}

/* 隐藏外部标题，使用 ECharts 内置标题 */
.chart-container > h3 {
  display: none;
}

.echart {
  flex: 1;
  width: 100%;
  height: 100%;
}
</style>
