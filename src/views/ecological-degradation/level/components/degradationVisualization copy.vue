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
// 保存图表实例，用于销毁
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
  console.log('开始初始化饼状图')
  if (pieChartRef.value) {
    console.log(
      '饼状图容器存在，尺寸:',
      pieChartRef.value.offsetWidth,
      pieChartRef.value.offsetHeight
    )

    // 确保容器有合适的尺寸
    if (pieChartRef.value.offsetHeight === 0) {
      console.log('图表容器高度为0，设置默认高度')
      pieChartRef.value.style.height = '300px'
      pieChartRef.value.style.width = '100%'
    }

    // 销毁已存在的图表实例
    if (pieChart) {
      pieChart.dispose()
      pieChart = null
    }

    // 初始化图表
    try {
      pieChart = echarts.init(pieChartRef.value)
      console.log('饼状图初始化成功')

      // 图表配置
      const option = {
        backgroundColor: 'transparent',
        title: {
          text: '修复区退化等级占比',
          left: 'center',
          top: 0,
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
          bottom: 0,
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
            label: {
              show: false,
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold',
                color: '#ffffff',
                formatter: '{b}: {c}%',
              },
            },
            labelLine: {
              show: false,
            },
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

      console.log('饼状图数据:', pieData)

      // 设置图表配置
      pieChart.setOption(option)
      console.log('饼状图渲染成功')

      // 手动触发一次resize，确保图表适应容器
      setTimeout(() => {
        if (pieChart) {
          pieChart.resize()
          console.log('饼状图resize成功')
        }
      }, 100)
    } catch (error) {
      console.error('饼状图初始化失败:', error)
    }
  } else {
    console.error('饼状图容器不存在')
  }
}

// 初始化柱状图
const initBarChart = () => {
  console.log('开始初始化柱状图')
  if (barChartRef.value) {
    console.log(
      '柱状图容器存在，尺寸:',
      barChartRef.value.offsetWidth,
      barChartRef.value.offsetHeight
    )

    // 确保容器有合适的尺寸
    if (barChartRef.value.offsetHeight === 0) {
      console.log('图表容器高度为0，设置默认高度')
      barChartRef.value.style.height = '300px'
      barChartRef.value.style.width = '100%'
    }

    // 销毁已存在的图表实例
    if (barChart) {
      barChart.dispose()
      barChart = null
    }

    // 初始化图表
    try {
      barChart = echarts.init(barChartRef.value)
      console.log('柱状图初始化成功')

      // 图表配置
      const option = {
        backgroundColor: 'transparent',
        title: {
          text: '退化等级面积分布',
          left: 'center',
          top: 0,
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
          bottom: '15%',
          top: '10%',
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
            barWidth: '30px',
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

      console.log('柱状图数据:', barData)

      // 设置图表配置
      barChart.setOption(option)
      console.log('柱状图渲染成功')

      // 手动触发一次resize，确保图表适应容器
      setTimeout(() => {
        if (barChart) {
          barChart.resize()
          console.log('柱状图resize成功')
        }
      }, 100)
    } catch (error) {
      console.error('柱状图初始化失败:', error)
    }
  } else {
    console.error('柱状图容器不存在')
  }
}

// 监听窗口大小变化
const handleResize = () => {
  pieChart.resize()
  barChart.resize()
}

// 初始化图表
const initCharts = () => {
  initPieChart()
  initBarChart()
}

onMounted(() => {
  nextTick(() => {
    // 初始化图表
    initCharts()
    // 添加窗口大小变化监听
    window.addEventListener('resize', handleResize)
  })
})

onUnmounted(() => {
  // 销毁图表实例
  if (pieChart) {
    pieChart.dispose()
    pieChart = null
  }
  if (barChart) {
    barChart.dispose()
    barChart = null
  }
  // 移除窗口大小变化监听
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
  min-width: 300px;
}
.degradation-visualization {
  width: 100%;
  height: 100%;
  background-color: transparent;
  border-radius: 8px;
  padding: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.chart-container {
  border-radius: 8px;
  padding: 15px;
  height: 300px; /* 固定高度 */
  display: flex;
  flex-direction: column;
  background-color: rgba(10, 25, 41, 0.9);
  min-height: 300px;
  min-width: 300px;
}

.chart-container > h3 {
  display: none;
}

.echart {
  flex: 1;
  width: 100%;
  min-height: 260px;
  height: 100%;
}
</style>
