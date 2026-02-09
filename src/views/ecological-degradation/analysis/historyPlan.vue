<template>
  <chart-card-layout class="chart" title="总览">
    <div class="content">
      <div class="table-div">
        <el-table
          :data="evaluationList"
          style="width: 100%;"
          highlight-current-row>
          <el-table-column property="id" label="退化斑块" align="center" />
          <el-table-column property="type" label="类型" align="center" />
          <el-table-column property="level" label="退化等级" align="center" />
          <el-table-column
            property="soilOrganic"
            label="土壤有机质"
            align="center" />
          <el-table-column
            property="nationalStandard"
            label="国家标准"
            align="center" />
          <el-table-column
            property="referenceEcosystem"
            label="参照生态系统"
            align="center" />
        </el-table>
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

const emit = defineEmits(['selectAnalysis'])

const evaluationList = ref([
  {
    id: 1,
    type: '木本1',
    level: '重度',
    area: 'xx',
    soilOrganic: '0.2',
    nationalStandard: '0.5',
    referenceEcosystem: '',
  },
  {
    id: 2,
    type: '草本1',
    level: '中度',
    area: 'xx',
    soilOrganic: '0.2',
    nationalStandard: '0.5',
    referenceEcosystem: '',
  },
  {
    id: 3,
    type: '木本1',
    level: '重度',
    area: 'xx',
    soilOrganic: '0.6',
    nationalStandard: '0.5',
    referenceEcosystem: '0.8',
  },
])

// 查看分析方案
const viewAnalysis = (row) => {
  emit('selectAnalysis', row)
  ElMessage.success(`查看退化斑块: ${row.id}`)
}

onMounted(() => {})
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  margin-top: 10px;
  .content {
    height: 100%;
    padding: 10px;
    .table-div {
      height: 90%;
    }
    .btn-div {
      height: 10%;
      width: 99%;
      padding: 5px 0px 15px 0px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-top: 1px solid #069c8e;

      > div {
        width: 180px;
        height: 30px;
        font-size: 20px;
        color: #fff;
        font-family: 'PangMen';
        text-align: center;
        line-height: 30px;
        background-image: url(@/assets/images/bi/bg-btn1.png);
        background-size: 100% 100%;
        cursor: pointer;
        // margin-right: 10px;
      }

      > div:active {
        scale: 0.9;
      }
    }
  }
}
</style>
