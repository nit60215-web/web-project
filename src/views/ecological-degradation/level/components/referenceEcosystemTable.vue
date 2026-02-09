<template>
  <chart-card-layout class="chart" title="参照生态系统识别">
    <div class="content">
      <div class="table-div">
        <el-table
          :data="evaluationList"
          style="width: 100%"
          height="400px"
          highlight-current-row>
          <el-table-column
              property="id"
              label="参照生态系统斑块"
              align="center" />
          <el-table-column property="type" label="类型" align="center" />
          <el-table-column property="level" label="位置" align="center" />
          <el-table-column property="area" label="面积(公顷)" align="center" width="90"/>
        </el-table>
      </div>
      <!-- 饼状图统计 -->
      <div class="pie-chart-container">
        <div ref="pieChartRef" class="pie-chart"></div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import {
  watch,
  reactive,
  ref,
  onMounted,
  onUnmounted,
  computed,
  getCurrentInstance,
  nextTick,
} from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

const emit = defineEmits(['selectAnalysis'])

const evaluationList = ref([
  {
    id: 1,
    type: '草本1',
    level: '边坡',
    area: 3.28,
  },
  {
    id: 2,
    type: '草本2',
    level: '边坡',
    area: 6.02,
  },
  {
    id: 3,
    type: '草本3',
    level: '边坡',
    area: 2.71,
  },
  {
    id: 4,
    type: '木本1',
    level: '边坡',
    area: 3.25,
  },
  {
    id: 5,
    type: '木本2',
    level: '边坡',
    area: 0.35,
  },
  {
    id: 6,
    type: '木本3',
    level: '边坡',
    area: 2.66,
  },
  {
    id: 7,
    type: '草本1',
    level: '平台',
    area: 1.44,
  },
  {
    id: 8,
    type: '草本2',
    level: '平台',
    area: 6.08,
  },
  {
    id: 9,
    type: '草本3',
    level: '平台',
    area: 1.73,
  },
  {
    id: 10,
    type: '木本1',
    level: '平台',
    area: 3.2,
  },
  {
    id: 11,
    type: '木本2',
    level: '平台',
    area: 0.23,
  },
  {
    id: 12,
    type: '木本3',
    level: '平台',
    area: 2.97,
  },
])

// 饼状图引用
const pieChartRef = ref(null)
let pieChart = null

// 计算各类别面积统计
const typeStatistics = computed(() => {
  const stats = {}
  evaluationList.value.forEach((item) => {
    if (stats[item.type]) {
      stats[item.type] += parseFloat(item.area)
    } else {
      stats[item.type] = parseFloat(item.area)
    }
  })
  return Object.entries(stats).map(([name, value]) => ({
    name,
    value,
  }))
})

// 初始化饼状图
const initPieChart = () => {
  console.log('开始初始化图表')
  if (pieChartRef.value) {
    console.log(
      '图表容器存在，尺寸:',
      pieChartRef.value.offsetWidth,
      pieChartRef.value.offsetHeight
    )

    // 确保容器有合适的尺寸
    if (pieChartRef.value.offsetHeight === 0) {
      console.log('图表容器高度为0，设置默认高度')
      pieChartRef.value.style.height = '300px'
      pieChartRef.value.style.width = '300px'
    }

    // 销毁已存在的图表实例
    if (pieChart) {
      pieChart.dispose()
      pieChart = null
    }

    // 初始化图表
    try {
      pieChart = echarts.init(pieChartRef.value)
      console.log('图表初始化成功')

      // 图表配置
      const option = {
        title: {
          text: '参照生态系统类型统计',
          left: 'center',
          top: 5,
          textStyle: {
            color: '#00d361',
            fontSize: 16,
            fontWeight: 'bold',
          },
        },
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c}公顷 ({d}%)',
          backgroundColor: 'rgba(10, 25, 41, 0.9)',
          textStyle: {
            color: '#ffffff',
          },
        },
        legend: {
          show: true,
          orient: 'horizontal',
          bottom: 0,
          textStyle: {
            color: '#c8c9cc',
          },
        },
        series: [
          {
            name: '参照生态系统类型',
            type: 'pie',
            radius: ['45%', '65%'],
            center: ['50%', '50%'],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 0,
              borderColor: 'rgba(10, 25, 41, 0.95)',
              borderWidth: 8,
            },
            label: {
              show: false,
            },
            emphasis: {
              label: {
                show: false,
                fontSize: 16,
                fontWeight: 'bold',
                color: '#ffffff',
              },
            },
            labelLine: {
              show: false,
            },
            data: typeStatistics.value,
            color: ['#ff6b6b', '#4ecdc4', '#ffeaa7', '#45b7d1',
              '#16ee20', '#d15f45'],
          },
        ],
      }

      console.log('图表数据:', typeStatistics.value)

      // 渲染图表
      pieChart.setOption(option)
      console.log('图表渲染成功')

      // 手动触发一次resize，确保图表适应容器
      setTimeout(() => {
        if (pieChart) {
          pieChart.resize()
          console.log('图表resize成功')
        }
      }, 100)
    } catch (error) {
      console.error('图表初始化失败:', error)
    }
  } else {
    console.error('图表容器不存在')
  }
}

// 监听窗口大小变化，调整图表尺寸
const handleResize = () => {
  if (pieChart) {
    pieChart.resize()
  }
}

// 查看分析方案
const viewAnalysis = (row) => {
  emit('selectAnalysis', row)
  ElMessage.success(`查看退化斑块: ${row.id}`)
}

// 标题点击处理 - 显示参照生态系统信息
const handleTitleClick = () => {
  // 获取第一个参照生态系统斑块的数据
  const firstItem = evaluationList.value[0]
  if (firstItem) {
    ElMessageBox.alert(
      `<div style="line-height: 2;">
        <p>参照生态系统斑块序号：${firstItem.id}</p>
        <p>类型：${firstItem.type}</p>
        <p>位置：${firstItem.position}</p>
        <p>面积：${firstItem.area}公顷</p>
      </div>`,
      '参照生态系统信息',
      {
        confirmButtonText: '确定',
        type: 'info',
        dangerouslyUseHTMLString: true,
      }
    )
  }
}

// 监听数据变化，更新图表
watch(typeStatistics, () => {
  console.log('数据变化，更新图表:', typeStatistics.value)
  if (pieChart) {
    pieChart.setOption({
      series: [
        {
          data: typeStatistics.value,
        },
      ],
    })
  } else {
    // 如果图表还未初始化，尝试初始化
    initPieChart()
  }
})

// 组件挂载后立即初始化图表
onMounted(() => {
  console.log('组件挂载，初始化图表')
  console.log('pieChartRef:', pieChartRef.value)

  // 立即初始化图表
  initPieChart()

  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize)

  // 300ms后再次尝试初始化，确保DOM完全渲染
  setTimeout(() => {
    console.log('300ms后再次尝试初始化图表')
    initPieChart()
  }, 300)
})

onUnmounted(() => {
  // 销毁图表实例
  if (pieChart) {
    pieChart.dispose()
    pieChart = null
  }
  // 移除窗口大小变化监听
  window.removeEventListener('resize', handleResize)
})
</script>

<style lang="less" scoped>
.chart {
  width: 100%;
  height: 100%;
  flex: 1;
  margin-top: 10px;
  min-height: 600px;
  .content {
    height: 100%;
    padding: 10px;
    display: flex;
    flex-direction: column;
    .table-div {
      //height: 150px;
      margin-bottom: 10px;
      border-bottom: 1px solid rgba(0, 211, 97, 0.3);
    }
    .pie-chart-container {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 350px;
      min-width: 300px;
      .pie-chart {
        flex: 1;
        width: 100%;
        min-height: 300px;
        min-width: 300px;
        height: 100%;
      }
    }
  }
}
</style>