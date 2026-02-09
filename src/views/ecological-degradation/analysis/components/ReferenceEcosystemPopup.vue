<template>
  <ChartCardLayout v-if="visible" class="chart" title="参照生态系统结果">
    <div class="reference-ecosystem-popup">
      <div class="popup-header">
        <div class="header-left">
          <div class="header-icon"></div>
          <!-- <div class="header-title">参照生态系统结果</div> -->
        </div>
        <div class="header-right">
          <div class="close-btn" @click="handleClose">×</div>
        </div>
      </div>

      <div class="popup-content">
        <div class="popup-subtitle">参照生态系统识别</div>
        <div class="popup-description">
          基于遥感影像和生态系统类型，识别出的参照生态系统分布情况
        </div>

        <!-- 概览卡片 -->
        <div class="overview-cards">
          <div class="overview-card">
            <div class="card-title">参照区域总数</div>
            <div class="card-value">8 个</div>
          </div>
          <div class="overview-card">
            <div class="card-title">参照区域面积</div>
            <div class="card-value">2856.3 公顷</div>
          </div>
          <div class="overview-card">
            <div class="card-title">生态系统类型</div>
            <div class="card-value">5 类</div>
          </div>
        </div>

        <!-- 表格 -->
        <div class="table-container">
          <div class="table-header">
            <div class="table-column serial-number">编号</div>
            <div class="table-column ecosystem-type">生态系统类型</div>
            <div class="table-column area">面积(公顷)</div>
            <div class="table-column location">位置</div>
            <div class="table-column status">状态</div>
          </div>
          <div class="table-body">
            <div
              class="table-row"
              v-for="item in ecosystemData"
              :key="item.serialNumber">
              <div class="table-column serial-number">
                {{ item.serialNumber }}
              </div>
              <div class="table-column ecosystem-type">
                {{ item.ecosystemType }}
              </div>
              <div class="table-column area">{{ item.area }}</div>
              <div class="table-column location">{{ item.location }}</div>
              <div class="table-column status">
                <div class="status-tag" :class="item.statusClass">
                  {{ item.status }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ChartCardLayout>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close'])

// 关闭弹窗
const handleClose = () => {
  emit('close')
}

// 生态系统数据
const ecosystemData = [
  {
    serialNumber: 'R001',
    ecosystemType: '森林生态系统',
    area: 856.2,
    location: '东北部',
    status: '良好',
    statusClass: 'good',
  },
  {
    serialNumber: 'R002',
    ecosystemType: '草地生态系统',
    area: 642.5,
    location: '西北部',
    status: '良好',
    statusClass: 'good',
  },
  {
    serialNumber: 'R003',
    ecosystemType: '湿地生态系统',
    area: 456.8,
    location: '东南部',
    status: '良好',
    statusClass: 'good',
  },
  {
    serialNumber: 'R004',
    ecosystemType: '农田生态系统',
    area: 385.3,
    location: '中部',
    status: '良好',
    statusClass: 'good',
  },
  {
    serialNumber: 'R005',
    ecosystemType: '城市生态系统',
    area: 298.4,
    location: '西南部',
    status: '一般',
    statusClass: 'average',
  },
  {
    serialNumber: 'R006',
    ecosystemType: '森林生态系统',
    area: 125.6,
    location: '北部',
    status: '良好',
    statusClass: 'good',
  },
  {
    serialNumber: 'R007',
    ecosystemType: '草地生态系统',
    area: 56.3,
    location: '南部',
    status: '良好',
    statusClass: 'good',
  },
  {
    serialNumber: 'R008',
    ecosystemType: '湿地生态系统',
    area: 35.2,
    location: '东部',
    status: '良好',
    statusClass: 'good',
  },
]
</script>

<style lang="less" scoped>
.chart {
  height: fit-content;
  width: 400px;
  overflow: auto;
}
.reference-ecosystem-popup {
  width: 100%;
  max-height: calc(100vh - 40px);
  background: rgba(10, 25, 41, 0.98);
  border: 1px solid rgba(0, 211, 97, 0.3);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: rgba(0, 211, 97, 0.1);
  border-bottom: 1px solid rgba(0, 211, 97, 0.3);

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .header-icon {
    width: 24px;
    height: 24px;
    background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%2300d361" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>')
      no-repeat center center;
    background-size: 20px;
  }

  .header-title {
    font-size: 18px;
    font-weight: bold;
    color: #00d361;
  }

  .close-btn {
    width: 24px;
    height: 24px;
    font-size: 24px;
    color: #909399;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: color 0.3s ease;

    &:hover {
      color: #ffffff;
    }
  }
}

.popup-content {
  padding: 20px;
  overflow-y: auto;
  flex: 1;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(26, 47, 74, 0.5);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 211, 97, 0.5);
    border-radius: 3px;

    &:hover {
      background: rgba(0, 211, 97, 0.7);
    }
  }
}

.popup-subtitle {
  font-size: 16px;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 8px;
}

.popup-description {
  font-size: 12px;
  color: #909399;
  margin-bottom: 20px;
  line-height: 1.5;
}

/* 概览卡片 */
.overview-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.overview-card {
  background: rgba(26, 47, 74, 0.9);
  border: 1px solid rgba(0, 211, 97, 0.3);
  border-radius: 6px;
  padding: 16px;
  display: flex;
  flex-direction: column;

  .card-title {
    font-size: 14px;
    color: #909399;
    margin-bottom: 8px;
  }

  .card-value {
    font-size: 24px;
    font-weight: bold;
    color: #ffffff;
  }
}

/* 表格样式 */
.table-container {
  background: rgba(26, 47, 74, 0.9);
  border: 1px solid rgba(0, 211, 97, 0.3);
  border-radius: 6px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 80px 140px 100px 80px 80px;
  background: rgba(0, 211, 97, 0.1);
  padding: 12px 20px;
  border-bottom: 1px solid rgba(0, 211, 97, 0.3);
  font-size: 14px;
  font-weight: bold;
  color: #00d361;
}

.table-body {
  max-height: 300px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 80px 140px 100px 80px 80px;
  padding: 12px 20px;
  border-bottom: 1px solid rgba(0, 211, 97, 0.1);
  font-size: 14px;
  color: #c8c9cc;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: rgba(0, 211, 97, 0.05);
  }
}

.status-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;

  &.good {
    background: rgba(0, 211, 97, 0.2);
    color: #00d361;
    border: 1px solid rgba(0, 211, 97, 0.4);
  }

  &.average {
    background: rgba(255, 152, 0, 0.2);
    color: #ff9800;
    border: 1px solid rgba(255, 152, 0, 0.4);
  }
}
</style>
