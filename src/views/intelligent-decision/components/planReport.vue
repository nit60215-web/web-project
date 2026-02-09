<template>
  <card-layout title="生态修复方案" class="early-warning-statistics">
    <template #extra>
      <el-button style="margin-top: 15px; margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',1)"><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <div style="padding: 10px;box-sizing: border-box;height: 100%;">
      <div class="img-div">
        <img src="/img/bi/report1.png"></img>
        <img src="/img/bi/report2.png"></img>
      </div>
    </div>
  </card-layout>
</template>

<script setup>
import { ref, onMounted, reactive, nextTick } from 'vue';
import { Search, Close, View, ChatDotRound, Finished } from '@element-plus/icons-vue';
import CardLayout from '@/components/CardLayout.vue';
import { priceList } from '../utils/price.js'
import { ElMessage } from "element-plus";
const emit = defineEmits(['closeModel']);
onMounted(() => {
});
</script>

<style lang="scss" scoped>
.early-warning-statistics {
  box-sizing: border-box;
  width: 100%;
  min-width: 600px;
  color: #fff;
  .img-div {
    height: calc(100% - 35px);
    overflow: auto;
    >img {
      width: 100%;
    }
  }
}


:deep(.header) {
  background-position: left !important;
    background-size: contain !important;
}


// 覆盖 Element Plus 样式
// :deep(.el-table) {
//   background-color: transparent;
//   color: #fff;
//   height: 2rem;

//   th.el-table__cell {
//     background-color: #0a2e5c;
//   }

//   td.el-table__cell {
//     background-color: rgba(16, 65, 125, 0.3);
//     border-color: rgba(31, 198, 255, 0.3);
//   }

//   tr:hover > td.el-table__cell {
//     background-color: rgba(22, 75, 135, 0.5) !important;
//   }
// }

:deep(.el-pagination) {
  --el-pagination-bg-color: rgba(16, 65, 125, 0.5);
  --el-pagination-text-color: #fff;
  --el-pagination-button-color: #fff;
  --el-pagination-hover-color: #409eff;
}

:deep(.el-input__wrapper),
:deep(.el-select .el-input__wrapper) {
  background-color: rgba(16, 65, 125, 0.3);
  box-shadow: 0 0 0 1px rgba(31, 198, 255, 0.3) inset;
}

:deep(.el-input__inner) {
  color: #fff;
}

:deep(.el-select-dropdown__item) {
  color: #fff;
}

:deep(.el-select-dropdown) {
  background-color: #0a2e5c;
  border: 1px solid rgba(31, 198, 255, 0.3);
}

:deep(.el-select-dropdown__item.hover),
:deep(.el-select-dropdown__item:hover) {
  background-color: rgba(22, 75, 135, 0.5);
}

:deep(.el-date-editor) {
  --el-datepicker-border-color: rgba(31, 198, 255, 0.3);
  --el-datepicker-text-color: #fff;
  --el-datepicker-inner-border-color: rgba(31, 198, 255, 0.3);
  --el-datepicker-off-text-color: #888;
  --el-datepicker-header-text-color: #fff;
}
</style>