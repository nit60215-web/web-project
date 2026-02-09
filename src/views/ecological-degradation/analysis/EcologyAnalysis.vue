<template>
  <ChartCardLayout title="总览">
    <div class="ecology-analysis">
      <!-- 生态退化总览 -->
      <div class="overview-section">
        <div class="overview-card total-area">
          <div class="card-header">
            <div class="card-icon green"></div>
            <div class="card-title">总退化面积</div>
          </div>
          <div class="card-value">1256.8 公顷</div>
        </div>
        <div class="overview-card degradation-patches">
          <div class="card-header">
            <div class="card-icon yellow"></div>
            <div class="card-title">退化斑块数</div>
          </div>
          <div class="card-value">15 个</div>
        </div>
        <div class="overview-card degradation-types">
          <div class="card-header">
            <div class="card-icon red"></div>
            <div class="card-title">退化等级类型</div>
          </div>
          <div class="card-value">4 类</div>
        </div>
      </div>

      <!-- 退化等级分布 -->
      <div class="chart-section">
        <div class="section-title">退化等级分布</div>
        <div class="chart-content">
          <div class="chart-item">
            <div class="chart-label">极重度退化</div>
            <div class="chart-bar-container">
              <div class="chart-bar extreme" :style="{ width: '20%' }"></div>
            </div>
            <div class="chart-value">
              <div class="area-value">256.3 公顷</div>
              <div class="percentage-value">20%</div>
            </div>
          </div>
          <div class="chart-item">
            <div class="chart-label">重度退化</div>
            <div class="chart-bar-container">
              <div class="chart-bar severe" :style="{ width: '34%' }"></div>
            </div>
            <div class="chart-value">
              <div class="area-value">425.6 公顷</div>
              <div class="percentage-value">34%</div>
            </div>
          </div>
          <div class="chart-item">
            <div class="chart-label">中度退化</div>
            <div class="chart-bar-container">
              <div class="chart-bar moderate" :style="{ width: '30%' }"></div>
            </div>
            <div class="chart-value">
              <div class="area-value">378.2 公顷</div>
              <div class="percentage-value">30%</div>
            </div>
          </div>
          <div class="chart-item">
            <div class="chart-label">轻度退化</div>
            <div class="chart-bar-container">
              <div class="chart-bar mild" :style="{ width: '16%' }"></div>
            </div>
            <div class="chart-value">
              <div class="area-value">196.7 公顷</div>
              <div class="percentage-value">16%</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 退化类型分布 -->
      <div class="chart-section">
        <div class="section-title">退化类型分布</div>
        <div class="chart-content">
          <div class="type-item">
            <div class="type-label">
              <div class="type-name">植被退化</div>
              <div class="type-count">6 处</div>
            </div>
            <div class="type-value">40%</div>
          </div>
          <div class="type-item">
            <div class="type-label">
              <div class="type-name">土壤退化</div>
              <div class="type-count">4 处</div>
            </div>
            <div class="type-value">27%</div>
          </div>
          <div class="type-item">
            <div class="type-label">
              <div class="type-name">水体污染</div>
              <div class="type-count">3 处</div>
            </div>
            <div class="type-value">20%</div>
          </div>
          <div class="type-item">
            <div class="type-label">
              <div class="type-name">地表裸露</div>
              <div class="type-count">2 处</div>
            </div>
            <div class="type-value">13%</div>
          </div>
        </div>
      </div>

      <!-- 退化等级面积分布柱状图 -->
      <div class="chart-section">
        <div class="section-title">退化等级面积分布</div>
        <div class="chart-content">
          <div ref="barChartRef" class="bar-chart-container"></div>
        </div>
      </div>

      <!-- 退化诊断报告表格 -->
      <div class="chart-section">
        <div class="section-title">退化诊断报告</div>
        <div class="chart-content">
          <el-table
            :data="reportTableData"
            style="width: 100%"
            size="small"
            border>
            <el-table-column
              prop="name"
              label="报告名称"
              align="center"></el-table-column>
            <el-table-column label="操作" align="center" width="180">
              <template #default="scope">
                <el-button
                  text
                  size="small"
                  @click="handlePreview(scope.row.name)"
                  >预览</el-button
                >
                <el-button
                  type="success"
                  text
                  size="small"
                  @click="handleDownload(scope.row.name)"
                  >下载</el-button
                >
                <el-button
                  type="danger"
                  text
                  size="small"
                  @click="handleDelete(scope.row.name)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>
  </ChartCardLayout>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import * as echarts from 'echarts'

// 表格数据
const reportTableData = ref([
  { name: '北排土场' },
  { name: '西排土场' },
  { name: '东排土场' },
])

// 柱状图引用
const barChartRef = ref(null)
let barChart = null

// 柱状图数据
const barChartData = [
  { name: '重度退化', value: 28.5, color: '#e64980' },
  { name: '中度退化', value: 74.3, color: '#ff9800' },
  { name: '轻度退化', value: 135.4, color: '#ffeb3b' },
  { name: '未退化', value: 109.2, color: '#00d361' },
]

// 初始化柱状图
const initBarChart = () => {
  if (barChartRef.value) {
    // 销毁已存在的图表实例
    if (barChart) {
      barChart.dispose()
    }

    // 初始化图表
    barChart = echarts.init(barChartRef.value)

    // 图表配置
    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
        formatter: '{b}: {c} 公顷',
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: barChartData.map((item) => item.name),
        axisLabel: {
          color: '#c8c9cc',
          fontSize: 12,
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(0, 211, 97, 0.3)',
          },
        },
      },
      yAxis: {
        type: 'value',
        name: '面积 (公顷)',
        nameTextStyle: {
          color: '#c8c9cc',
        },
        axisLabel: {
          color: '#c8c9cc',
        },
        axisLine: {
          lineStyle: {
            color: 'rgba(0, 211, 97, 0.3)',
          },
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(0, 211, 97, 0.1)',
          },
        },
      },
      series: [
        {
          name: '退化等级面积',
          type: 'bar',
          data: barChartData.map((item) => ({
            value: item.value,
            itemStyle: {
              color: item.color,
              borderRadius: [4, 4, 0, 0],
            },
          })),
          barWidth: '60%',
        },
      ],
    }

    // 渲染图表
    barChart.setOption(option)
  }
}

// 监听窗口大小变化
const handleResize = () => {
  if (barChart) {
    barChart.resize()
  }
}

// 组件挂载后初始化图表
onMounted(() => {
  nextTick(() => {
    initBarChart()
    window.addEventListener('resize', handleResize)
  })
})

// 组件卸载时销毁图表
onUnmounted(() => {
  if (barChart) {
    barChart.dispose()
    barChart = null
  }
  window.removeEventListener('resize', handleResize)
})

// 预览报告
const handlePreview = (reportName) => {
  console.log(`预览报告: ${reportName}`)
  // 这里可以添加预览报告的具体逻辑
  alert(`预览 ${reportName} 报告`)
}

// 下载报告
const handleDownload = (reportName) => {
  console.log(`下载报告: ${reportName}`)
  // 这里可以添加下载报告的具体逻辑
  alert(`下载 ${reportName} 报告`)
}

// 删除报告
const handleDelete = (reportName) => {
  console.log(`删除报告: ${reportName}`)
  // 这里可以添加删除报告的具体逻辑
  alert(`删除 ${reportName} 报告`)
}
</script>

<style lang="less" scoped>
.ecology-analysis {
  height: 100%;
  background: rgba(10, 25, 41, 1);
  padding: 16px;
  box-sizing: border-box;
  color: #c8c9cc;

  // 概览部分
  .overview-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 20px;
  }

  .overview-card {
    background: rgba(26, 47, 74, 0.95);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 8px;
    padding: 16px;
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, #00d361, #00b853);
    }

    &.total-area {
      border-color: #00d361;

      &::before {
        background: linear-gradient(90deg, #00d361, #00b853);
      }
    }

    &.degradation-patches {
      border-color: #ff9800;

      &::before {
        background: linear-gradient(90deg, #ff9800, #f57c00);
      }
    }

    &.degradation-types {
      border-color: #e64980;

      &::before {
        background: linear-gradient(90deg, #e64980, #c2255c);
      }
    }

    .card-header {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
    }

    .card-icon {
      width: 32px;
      height: 32px;
      border-radius: 6px;
      margin-right: 8px;
      display: flex;
      align-items: center;
      justify-content: center;

      &.green {
        background: linear-gradient(135deg, #00d361, #00b853);
      }

      &.yellow {
        background: linear-gradient(135deg, #ff9800, #f57c00);
      }

      &.red {
        background: linear-gradient(135deg, #e64980, #c2255c);
      }
    }

    .card-title {
      font-size: 14px;
      color: #c8c9cc;
      font-weight: 500;
    }

    .card-value {
      font-size: 24px;
      font-weight: bold;
      color: #ffffff;
    }
  }

  // 图表部分
  .chart-section {
    margin-bottom: 24px;
    background: rgba(26, 47, 74, 0.95);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 8px;
    padding: 16px;
  }

  .section-title {
    font-size: 16px;
    font-weight: bold;
    color: #00d361;
    margin: 0 0 16px 0;
  }

  .chart-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  // 退化等级分布图表
  .chart-item {
    display: flex;
    align-items: center;

    .chart-label {
      width: 100px;
      font-size: 14px;
      color: #c8c9cc;
      margin-right: 12px;
    }

    .chart-bar-container {
      flex: 1;
      height: 16px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      margin-right: 12px;
      overflow: hidden;
    }

    .chart-bar {
      height: 100%;
      border-radius: 8px;
      transition: width 0.3s ease;

      &.extreme {
        background: linear-gradient(90deg, #e64980, #c2255c);
      }

      &.severe {
        background: linear-gradient(90deg, #ff9800, #f57c00);
      }

      &.moderate {
        background: linear-gradient(90deg, #ffeb3b, #fbc02d);
      }

      &.mild {
        background: linear-gradient(90deg, #00d361, #00b853);
      }
    }

    .chart-value {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      min-width: 100px;
    }

    .area-value {
      font-size: 12px;
      color: #ffffff;
      font-weight: 500;
    }

    .percentage-value {
      font-size: 14px;
      color: #00d361;
      font-weight: bold;
    }
  }

  // 退化类型分布图表
  .type-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid rgba(0, 211, 97, 0.1);

    &:last-child {
      border-bottom: none;
    }

    .type-label {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .type-name {
      font-size: 14px;
      color: #ffffff;
      font-weight: 500;
    }

    .type-count {
      font-size: 12px;
      color: #909399;
    }

    .type-value {
      font-size: 18px;
      color: #00d361;
      font-weight: bold;
    }
  }

  // 柱状图容器样式
  .bar-chart-container {
    width: 100%;
    height: 250px;
  }

  // 自定义表格样式
  :deep(.el-table) {
    background-color: transparent !important;
    color: #c8c9cc;

    // 移除斑马纹样式
    .el-table__body {
      .el-table__row {
        background-color: transparent !important;

        // 移除偶数行样式
        &.el-table__row--striped {
          background-color: transparent !important;
        }

        // 悬停样式
        &:hover {
          background-color: rgba(0, 211, 97, 0.05) !important;
        }

        &:last-child td {
          border-bottom: none;
        }
      }
    }

    .el-table__header-wrapper {
      background-color: rgba(0, 211, 97, 0.1);
    }

    .el-table__header th {
      background-color: transparent !important;
      color: #00d361;
      font-weight: bold;
      border-bottom-color: rgba(0, 211, 97, 0.3);
    }

    .el-table__body td {
      color: #c8c9cc;
      border-bottom-color: rgba(0, 211, 97, 0.1);
    }

    .el-table--border {
      border-color: rgba(0, 211, 97, 0.3);

      th,
      td {
        border-color: rgba(0, 211, 97, 0.3);
      }
    }

    // 确保表格容器也使用透明背景
    .el-table__inner-wrapper {
      background-color: transparent !important;
    }
  }
}
</style>
