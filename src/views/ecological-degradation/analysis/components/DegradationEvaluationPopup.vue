<template>
  <ChartCardLayout  v-if="visible" class="chart" title="退化诊断结果">
      <div class="degradation-evaluation-popup">
    <div class="popup-header">
      <div class="header-left">
        <div class="header-icon"></div>
        <!-- <div class="header-title">退化诊断结果</div> -->
      </div>
      <div class="header-right">
        <div class="close-btn" @click="handleClose">×</div>
      </div>
    </div>
    
    <div class="popup-content">
      <div class="popup-subtitle">退化等级评价结果</div>
      <div class="popup-description">
        通过遥感影像分析和现场调查，对研究区域进行退化等级评价
      </div>
      
      <!-- 概览卡片 -->
      <div class="overview-cards">
        <div class="overview-card extreme">
          <div class="card-title">极重度退化</div>
          <div class="card-value">256.3 公顷</div>
        </div>
        <div class="overview-card severe">
          <div class="card-title">重度退化</div>
          <div class="card-value">425.6 公顷</div>
        </div>
        <div class="overview-card moderate">
          <div class="card-title">中度退化</div>
          <div class="card-value">378.2 公顷</div>
        </div>
        <div class="overview-card mild">
          <div class="card-title">轻度退化</div>
          <div class="card-value">196.7 公顷</div>
        </div>
      </div>
      
      <!-- 表格 -->
      <div class="table-container">
        <div class="table-header">
          <div class="table-column id">斑块ID</div>
          <div class="table-column type">退化类型</div>
          <div class="table-column level">退化等级</div>
          <div class="table-column area">面积(公顷)</div>
          <div class="table-column location">位置</div>
        </div>
        <div class="table-body">
          <div class="table-row" v-for="item in degradationData" :key="item.id">
            <div class="table-column id">{{ item.id }}</div>
            <div class="table-column type">{{ item.type }}</div>
            <div class="table-column level">
              <div class="level-tag" :class="item.levelClass">{{ item.level }}</div>
            </div>
            <div class="table-column area">{{ item.area }}</div>
            <div class="table-column location">{{ item.location }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
    </ChartCardLayout>
</template>

<script setup>
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import { ref, defineProps, defineEmits } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

// 关闭弹窗
const handleClose = () => {
  emit('close')
}

// 退化评价数据
const degradationData = [
  {
    id: 'D001',
    type: '植被退化',
    level: '极重度退化',
    levelClass: 'extreme',
    area: 56.3,
    location: '东北部'
  },
  {
    id: 'D002',
    type: '土壤退化',
    level: '重度退化',
    levelClass: 'severe',
    area: 85.6,
    location: '西南部'
  },
  {
    id: 'D003',
    type: '植被退化',
    level: '中度退化',
    levelClass: 'moderate',
    area: 45.2,
    location: '东南部'
  },
  {
    id: 'D004',
    type: '水体污染',
    level: '重度退化',
    levelClass: 'severe',
    area: 125.8,
    location: '中部'
  },
  {
    id: 'D005',
    type: '地表裸露',
    level: '极重度退化',
    levelClass: 'extreme',
    area: 96.5,
    location: '西北部'
  },
  {
    id: 'D006',
    type: '植被退化',
    level: '轻度退化',
    levelClass: 'mild',
    area: 35.4,
    location: '北部'
  },
  {
    id: 'D007',
    type: '土壤退化',
    level: '中度退化',
    levelClass: 'moderate',
    area: 68.9,
    location: '南部'
  },
  {
    id: 'D008',
    type: '植被退化',
    level: '重度退化',
    levelClass: 'severe',
    area: 112.3,
    location: '东部'
  }
]
</script>

<style lang="less" scoped>
.chart {
  height: fit-content;
  width: 400px;
}
.degradation-evaluation-popup {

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
    background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%2300d361" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>') no-repeat center center;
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
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
  }
  
  &.extreme {
    border-color: #e64980;
    
    &::before {
      background: linear-gradient(90deg, #e64980, #c2255c);
    }
  }
  
  &.severe {
    border-color: #ff9800;
    
    &::before {
      background: linear-gradient(90deg, #ff9800, #f57c00);
    }
  }
  
  &.moderate {
    border-color: #ffeb3b;
    
    &::before {
      background: linear-gradient(90deg, #ffeb3b, #fbc02d);
    }
  }
  
  &.mild {
    border-color: #00d361;
    
    &::before {
      background: linear-gradient(90deg, #00d361, #00b853);
    }
  }
  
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
  grid-template-columns: 80px 100px 120px 100px 80px;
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
  grid-template-columns: 80px 100px 120px 100px 80px;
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

.level-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
  
  &.extreme {
    background: rgba(230, 73, 128, 0.2);
    color: #e64980;
    border: 1px solid rgba(230, 73, 128, 0.4);
  }
  
  &.severe {
    background: rgba(255, 152, 0, 0.2);
    color: #ff9800;
    border: 1px solid rgba(255, 152, 0, 0.4);
  }
  
  &.moderate {
    background: rgba(255, 235, 59, 0.2);
    color: #ffeb3b;
    border: 1px solid rgba(255, 235, 59, 0.4);
  }
  
  &.mild {
    background: rgba(0, 211, 97, 0.2);
    color: #00d361;
    border: 1px solid rgba(0, 211, 97, 0.4);
  }
}
</style>