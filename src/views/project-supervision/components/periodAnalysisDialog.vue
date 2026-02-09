<template>
  <el-dialog v-model="dialogVisible" width="90%" class="dark-dialog" @opened="handleDialogOpened">
    <template #header="{ close }">
      <div class="costom-header">
        <div>粉尘数据对比分析</div>
      </div>
    </template>
    <div class="dialog-content">
      <!-- 控制面板 -->
      <div class="control-panel">
        <div class="control-item">
          <span class="control-label">数据类型：</span>
          <el-select
            v-model="localDataType"
            size="small"
            style="width: 120px"
            @change="updateChart">
            <el-option label="PM2.5" value="pm25"></el-option>
            <el-option label="PM10" value="pm10"></el-option>
            <el-option label="TSP" value="tsp"></el-option>
          </el-select>
        </div>
        <div class="control-item">
          <span class="control-label">统计时期：</span>
          <el-select
            v-model="localDataType"
            size="small"
            style="width: 120px"
            @change="updateChart">
            <el-option label="建设前" value="before"></el-option>
            <el-option label="建设中" value="during"></el-option>
            <el-option label="建设后" value="after"></el-option>
          </el-select>
        </div>
        <div class="control-item">
          <!-- <span class="control-label">时期说明：</span>
          <span style="color: #9fc8ff; font-size: 13px;">
            2025年8-12月 → 2026年1-6月 → 2026年7-12月
          </span> -->
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="chart-container">
        <div ref="periodChartRef" class="period-chart"></div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  sensorId: {
    type: String,
    default: 'dust-sensor-1',
  },
  dataType: {
    type: String,
    default: 'pm25',
  },
})

const dialogVisible = ref(false)
const periodChartRef = ref(null)
let periodChartInstance = null

const localDataType = ref('pm25')

// 统计数据
const stats = ref({
  period1Avg: 0,
  period2Avg: 0,
  period3Avg: 0,
  improvement: 0,
})

// 显示弹窗
function show() {
  dialogVisible.value = true
  localDataType.value = props.dataType
}

// 弹窗打开后的回调
function handleDialogOpened() {
  console.log('弹窗已打开，开始初始化图表')
  // 使用 nextTick 确保 DOM 完全渲染
  nextTick(() => {
    setTimeout(() => {
      initChart()
    }, 100)
  })
}

// 初始化图表
function initChart() {
  if (!periodChartRef.value) return

  if (periodChartInstance) {
    periodChartInstance.dispose()
  }

  periodChartInstance = echarts.init(periodChartRef.value)

  // 生成连续的时间序列数据（三个时期：2025年8-12月、2026年1-6月、2026年7-12月）
  const timeLabels = []
  const dataValues = []

  // 根据数据类型设置基准值
  let baseValuePeriod1 = 90 // 2025年8-12月
  let baseValuePeriod2 = 110 // 2026年1-6月
  let baseValuePeriod3 = 75 // 2026年7-12月

  if (localDataType.value === 'pm10') {
    baseValuePeriod1 = 110
    baseValuePeriod2 = 135
    baseValuePeriod3 = 95
  } else if (localDataType.value === 'tsp') {
    baseValuePeriod1 = 140
    baseValuePeriod2 = 170
    baseValuePeriod3 = 120
  }

  let sumPeriod1 = 0,
    sumPeriod2 = 0,
    sumPeriod3 = 0

  // 时期1: 2025年8-12月（5个月）
  for (let i = 8; i <= 12; i++) {
    timeLabels.push(`2025年 ${i}月`)
    const value = baseValuePeriod1 + Math.floor(Math.random() * 30) - 15
    dataValues.push(value)
    sumPeriod1 += value
  }

  // 时期2: 2026年1-6月（6个月）
  for (let i = 1; i <= 6; i++) {
    timeLabels.push(`2026年 ${i}月`)
    const value = baseValuePeriod2 + Math.floor(Math.random() * 30) - 15
    dataValues.push(value)
    sumPeriod2 += value
  }

  // 时期3: 2026年7-12月（6个月）
  for (let i = 7; i <= 12; i++) {
    timeLabels.push(`2026年 ${i}月`)
    const value = baseValuePeriod3 + Math.floor(Math.random() * 30) - 15
    dataValues.push(value)
    sumPeriod3 += value
  }

  // 计算统计数据
  stats.value.period1Avg = Math.round(sumPeriod1 / 5)
  stats.value.period2Avg = Math.round(sumPeriod2 / 6)
  stats.value.period3Avg = Math.round(sumPeriod3 / 6)
  stats.value.improvement = Math.round(
    ((stats.value.period1Avg - stats.value.period3Avg) /
      stats.value.period1Avg) *
      100
  )

  const option = {
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#00d6ff',
      textStyle: {
        color: '#fff',
        fontSize: 14,
      },
      formatter: function (params) {
        const value = params[0].value
        const time = params[0].axisValue
        return `${time}<br/>${localDataType.value.toUpperCase()}: ${value} μg/m³`
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '5%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: timeLabels,
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 2,
        },
      },
      axisLabel: {
        color: '#d5dbdb',
        fontSize: 11,
        interval: 0, // 显示所有月份标签
        rotate: 45,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: 'rgba(255, 255, 255, 0.1)',
          type: 'dashed',
        },
      },
    },
    yAxis: {
      type: 'value',
      name: `浓度 (μg/m³)`,
      nameTextStyle: {
        color: '#9fc8ff',
        fontSize: 14,
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 2,
        },
      },
      axisLabel: {
        color: '#d5dbdb',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: '#72767B',
          type: 'dashed',
          opacity: 0.3,
        },
      },
    },
    series: [
      {
        name: localDataType.value.toUpperCase(),
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 4,
        sampling: 'lttb',
        lineStyle: {
          width: 3,
        },
        itemStyle: {
          color: '#00d6ff',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(0, 214, 255, 0.4)',
            },
            {
              offset: 1,
              color: 'rgba(0, 214, 255, 0.05)',
            },
          ]),
        },
        data: dataValues,
        markArea: {
          silent: true,
          itemStyle: {
            opacity: 0.15,
          },
          data: [
            [
              {
                name: '2025年8-12月',
                xAxis: '2025年 8月',
                itemStyle: {
                  color: '#FF6B6B',
                },
              },
              {
                xAxis: '2025年 12月',
              },
            ],
            [
              {
                name: '2026年1-6月',
                xAxis: '2026年 1月',
                itemStyle: {
                  color: '#FFA500',
                },
              },
              {
                xAxis: '2026年 6月',
              },
            ],
            [
              {
                name: '2026年7-12月',
                xAxis: '2026年 7月',
                itemStyle: {
                  color: '#00d361',
                },
              },
              {
                xAxis: '2026年 12月',
              },
            ],
          ],
          label: {
            show: true,
            position: 'top',
            color: '#fff',
            fontSize: 16,
            fontWeight: 'bold',
            fontFamily: 'PangMen',
          },
        },
      },
    ],
  }

  periodChartInstance.setOption(option)

  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
}

// 更新图表
function updateChart() {
  nextTick(() => {
    initChart()
  })
}

// 处理窗口大小变化
function handleResize() {
  if (periodChartInstance) {
    periodChartInstance.resize()
  }
}

// 监听弹窗关闭，清理资源
watch(dialogVisible, (newVal) => {
  if (!newVal) {
    if (periodChartInstance) {
      window.removeEventListener('resize', handleResize)
      periodChartInstance.dispose()
      periodChartInstance = null
    }
  }
})

defineExpose({ show })
</script>

<style lang="less" scoped>
.period-analysis-dialog {
  :deep(.el-dialog) {
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    margin-top: 5vh !important;
  }

  :deep(.el-dialog__header) {
    background: linear-gradient(
      135deg,
      rgba(0, 214, 255, 0.1),
      rgba(0, 100, 255, 0.1)
    );
    border-bottom: 2px solid rgba(0, 214, 255, 0.3);
    flex-shrink: 0;

    .el-dialog__title {
      color: #00d6ff;
      font-family: 'PangMen';
      font-size: 22px;
      text-shadow: 0 0 10px rgba(0, 214, 255, 0.5);
    }
  }

  :deep(.el-dialog__body) {
    background: rgba(15, 35, 45, 0.95);
    padding: 20px;
    flex: 1;
    overflow-y: auto;
  }

  .dialog-content {
    height: 65vh;
    display: flex;
    flex-direction: column;
    gap: 20px;

    .control-panel {
      display: flex;
      align-items: center;
      gap: 30px;
      padding: 15px 20px;
      background: rgba(20, 45, 60, 0.5);
      border: 1px solid rgba(0, 214, 255, 0.3);
      border-radius: 8px;
      flex-wrap: wrap;

      .control-item {
        display: flex;
        align-items: center;
        gap: 10px;

        .control-label {
          color: #9fc8ff;
          font-size: 14px;
          white-space: nowrap;
          font-weight: 500;
        }
      }
    }

    .chart-container {
      flex: 1;
      background: rgba(20, 45, 60, 0.3);
      border: 1px solid rgba(0, 214, 255, 0.2);
      border-radius: 8px;
      padding: 20px;
      min-height: 500px;

      .period-chart {
        width: 100%;
        height: 100%;
      }
    }
  }
}
</style>
