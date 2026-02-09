<template>
  <div class="degradation-diagnosis-report">
    <!-- 左侧退化评估目录面板 -->
    <div class="left-panel">
      <!-- 可退化分析选项卡 -->
      <div class="analysis-tabs">
        <h3>可退化分析</h3>
        <div class="tab-item">
          <div class="tab-header">
            <div class="tab-title">重度退化</div>
            <div class="tab-value">8.9%</div>
          </div>
          <div class="tab-color" style="background-color: #ff4d4f;"></div>
        </div>
        <div class="tab-item">
          <div class="tab-header">
            <div class="tab-title">中度退化</div>
            <div class="tab-value">21.4%</div>
          </div>
          <div class="tab-color" style="background-color: #fa8c16;"></div>
        </div>
        <div class="tab-item">
          <div class="tab-header">
            <div class="tab-title">轻度退化</div>
            <div class="tab-value">39.0%</div>
          </div>
          <div class="tab-color" style="background-color: #faad14;"></div>
        </div>
        <div class="tab-item">
          <div class="tab-header">
            <div class="tab-title">未退化</div>
            <div class="tab-value">31.4%</div>
          </div>
          <div class="tab-color" style="background-color: #52c41a;"></div>
        </div>
      </div>

      <!-- 退化类型统计饼图 -->
      <div class="chart-container">
        <h3>退化类型统计</h3>
        <div class="chart-placeholder pie-chart">
          <div class="chart-title">退化类型统计占比</div>
          <div class="chart-content">
            <!-- 这里可以放置真实的饼图组件 -->
            <div class="pie-placeholder">饼图</div>
          </div>
        </div>
      </div>

      <!-- 退化面积统计柱状图 -->
      <div class="chart-container">
        <h3>退化面积统计</h3>
        <div class="chart-placeholder bar-chart">
          <div class="chart-title">退化面积统计(公顷)</div>
          <div class="chart-content">
            <!-- 这里可以放置真实的柱状图组件 -->
            <div class="bar-placeholder">柱状图</div>
          </div>
        </div>
      </div>

      <!-- 退化类型分布分析 -->
      <div class="chart-container">
        <h3>退化类型分布分析</h3>
        <div class="chart-placeholder distribution-chart">
          <div class="chart-title">退化类型分布分析</div>
          <div class="chart-content">
            <!-- 这里可以放置真实的分布分析组件 -->
            <div class="distribution-placeholder">分布分析图</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧退化区域列表 -->
    <div class="right-panel">
      <h3>退化区域列表</h3>
      <div class="area-list">
        <div class="area-item" v-for="area in areaList" :key="area.id">
          <div class="area-header">
            <div class="area-id">{{ area.id }}</div>
            <div class="area-level" :class="area.levelClass">{{ area.level }}</div>
          </div>
          <div class="area-info">
            <div class="area-info-item">
              <div class="info-label">面积</div>
              <div class="info-value">{{ area.area }}</div>
            </div>
            <div class="area-info-item">
              <div class="info-label">退化等级</div>
              <div class="info-value">{{ area.level }}</div>
            </div>
            <div class="area-info-item">
              <div class="info-label">治理建议</div>
              <div class="info-value">{{ area.suggestion }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 退化区域列表数据
const areaList = ref([
  {
    id: 'H0001',
    area: '25.46公顷',
    level: '重度退化',
    levelClass: 'level-severe',
    suggestion: '需立即治理'
  },
  {
    id: 'H0002',
    area: '32.18公顷',
    level: '中度退化',
    levelClass: 'level-moderate',
    suggestion: '建议治理'
  },
  {
    id: 'H0003',
    area: '45.72公顷',
    level: '轻度退化',
    levelClass: 'level-mild',
    suggestion: '定期监测'
  },
  {
    id: 'H0004',
    area: '58.35公顷',
    level: '未退化',
    levelClass: 'level-none',
    suggestion: '维持现状'
  },
  {
    id: 'H0005',
    area: '39.87公顷',
    level: '轻度退化',
    levelClass: 'level-mild',
    suggestion: '定期监测'
  },
  {
    id: 'H0006',
    area: '28.64公顷',
    level: '中度退化',
    levelClass: 'level-moderate',
    suggestion: '建议治理'
  },
  {
    id: 'H0007',
    area: '41.23公顷',
    level: '重度退化',
    levelClass: 'level-severe',
    suggestion: '需立即治理'
  }
])
</script>

<style lang="less" scoped>
.degradation-diagnosis-report {
  width: 100%;
  height: 100%;
  display: flex;
  background-color: rgba(10, 25, 41, 0.8);
  color: #ffffff;
  font-family: 'PangMen', Arial, sans-serif;
  padding: 20px;
  box-sizing: border-box;
  gap: 20px;
  overflow: hidden;

  /* 左侧面板样式 */
  .left-panel {
    width: 300px;
    height: 100%;
    background-color: rgba(10, 25, 41, 0.9);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 8px;
    padding: 15px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 20px;
    overflow-y: auto;

    h3 {
      color: #00d361;
      font-size: 18px;
      margin-bottom: 10px;
      font-weight: bold;
    }

    /* 分析选项卡样式 */
    .analysis-tabs {
      .tab-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px;
        background-color: rgba(0, 211, 97, 0.1);
        border-radius: 4px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background-color: rgba(0, 211, 97, 0.2);
        }

        .tab-header {
          flex: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .tab-title {
          font-size: 14px;
        }

        .tab-value {
          font-size: 14px;
          font-weight: bold;
          color: #00d361;
        }

        .tab-color {
          width: 20px;
          height: 20px;
          border-radius: 50%;
        }
      }
    }

    /* 图表容器样式 */
    .chart-container {
      background-color: rgba(0, 211, 97, 0.1);
      border-radius: 4px;
      padding: 15px;
      border: 1px solid rgba(0, 211, 97, 0.3);

      .chart-placeholder {
        background-color: rgba(10, 25, 41, 0.8);
        border-radius: 4px;
        padding: 15px;
        text-align: center;
        min-height: 150px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        .chart-title {
          font-size: 14px;
          margin-bottom: 10px;
          color: #00d361;
        }

        .chart-content {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          color: rgba(255, 255, 255, 0.5);
        }
      }
    }
  }

  /* 右侧面板样式 */
  .right-panel {
    flex: 1;
    height: 100%;
    background-color: rgba(10, 25, 41, 0.9);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 8px;
    padding: 15px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;

    h3 {
      color: #00d361;
      font-size: 18px;
      margin-bottom: 15px;
      font-weight: bold;
    }

    /* 区域列表样式 */
    .area-list {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    /* 区域项样式 */
    .area-item {
      background-color: rgba(0, 211, 97, 0.1);
      border: 1px solid rgba(0, 211, 97, 0.3);
      border-radius: 8px;
      padding: 15px;
      transition: all 0.3s ease;

      &:hover {
        background-color: rgba(0, 211, 97, 0.2);
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 211, 97, 0.2);
      }

      /* 区域头部样式 */
      .area-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
        padding-bottom: 10px;
        border-bottom: 1px solid rgba(0, 211, 97, 0.3);

        .area-id {
          font-size: 16px;
          font-weight: bold;
          color: #00d361;
        }

        .area-level {
          padding: 5px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: bold;
        }

        .level-severe {
          background-color: rgba(255, 77, 79, 0.3);
          color: #ff4d4f;
        }

        .level-moderate {
          background-color: rgba(250, 140, 22, 0.3);
          color: #fa8c16;
        }

        .level-mild {
          background-color: rgba(250, 173, 20, 0.3);
          color: #faad14;
        }

        .level-none {
          background-color: rgba(82, 196, 26, 0.3);
          color: #52c41a;
        }
      }

      /* 区域信息样式 */
      .area-info {
        display: flex;
        flex-direction: column;
        gap: 8px;

        .area-info-item {
          display: flex;
          gap: 10px;

          .info-label {
            width: 80px;
            font-size: 14px;
            color: rgba(255, 255, 255, 0.7);
          }

          .info-value {
            flex: 1;
            font-size: 14px;
            color: #ffffff;
          }
        }
      }
    }
  }
}
</style>