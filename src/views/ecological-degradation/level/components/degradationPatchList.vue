<template>
  <ChartCardLayout title="退化区域列表" class="chart">
    <div class="degradation-patch-list">
      <div class="area-list">
        <div class="area-item" v-for="area in dataList.features" :key="area.properties.OBJECTID">
          <div class="area-header">
            <div class="area-id">斑块{{ area.properties.OBJECTID }}</div>
            <div class="area-level" :class="[{'level-severe':area.properties['退化等']==='重度退化'},{'level-moderate':area.properties['退化等']==='中度退化'},{'level-none':area.properties['退化等']==='轻度退化'}]">
              {{ area.properties['退化等'] }}
            </div>
          </div>
          <div class="area-info">
            <div class="area-info-item">
              <div class="info-label">位置</div>
              <div class="info-value">{{ area.properties['名称'] }}</div>
            </div>
            <div class="area-info-item">
              <div class="info-label">面积</div>
              <div class="info-value">{{ area.properties.Shape_Area }}m2</div>
            </div>
            <div class="area-info-item">
              <div class="info-label">退化程度</div>
              <div class="info-value">{{ area.properties['退化等'] }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ChartCardLayout>
</template>

<script setup>
import dataList from '/src/assets/data/repaire2.json'

import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import { ref } from 'vue'

// 退化区域列表数据
const areaList = ref([
  {
    id: 'H0001',
    area: '25.46公顷',
    level: '重度退化',
    position: '区域A',
    levelClass: 'level-severe',
    suggestion: '需立即治理',
  },
  {
    id: 'H0002',
    area: '32.18公顷',
    level: '中度退化',
    position: '区域B',
    levelClass: 'level-moderate',
    suggestion: '建议治理',
  },
  {
    id: 'H0003',
    area: '45.72公顷',
    level: '轻度退化',
    position: '区域C',
    levelClass: 'level-mild',
    suggestion: '定期监测',
  },
  {
    id: 'H0004',
    area: '58.35公顷',
    position: '区域D',  
    level: '未退化',
    levelClass: 'level-none',
    suggestion: '维持现状',
  },
  {
    id: 'H0005',
    area: '39.87公顷',
    level: '轻度退化',
    position: '区域E',
    levelClass: 'level-mild',
    suggestion: '定期监测',
  },
  {
    id: 'H0006',
    area: '28.64公顷',
    level: '中度退化',
    position: '区域F',
    levelClass: 'level-moderate',
    suggestion: '建议治理',
  },
  {
    id: 'H0007',
    area: '41.23公顷',
    level: '重度退化',
    position: '区域G',
    levelClass: 'level-severe',
    suggestion: '需立即治理',
  },
  {
    id: 'H0008',
    area: '35.96公顷',
    level: '轻度退化',
    position: '区域H',
    levelClass: 'level-mild',
    suggestion: '定期监测',
  }
])
</script>

<style lang="less" scoped>
.chart {
  overflow-y: auto;
  width: 100%;
  height: 100%;
  background-color: rgba(10, 25, 41, 0.9);
  border-radius: 8px;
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
          text-align: left;
        }

        .info-value {
          flex: 1;
          font-size: 14px;
          color: #ffffff;
          text-align: right;
        }
      }
    }
  }
}
</style>
