<template>
  <chart-card-layout class="chart" title="评价区域选择">
    <div class="content">
      <div class="table-div">
        <el-table
          :data="evaluationList"
          style="width: 100%;height: 50%;"
          highlight-current-row>
          <el-table-column property="id" label="排土场序号" align="center" />
          <el-table-column property="name" label="排土场名称" align="center" />
          <el-table-column property="area" label="面积(公顷)" align="center" width="90"/>
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <el-button
                link
                type="text"
                size="small"
                @click="viewAnalysis(scope.row)"
                >详情</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import basicData from '/src/assets/data/basic.json'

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
    name: '北排土场',
    level: '重度',
    area: '129.39',
    soilOrganic: '',
    nationalStandard: '',
    referenceEcosystem: '',
  },
  {
    id: 2,
    name: '东排土场',
    level: '轻度',
    area: '157.94',
    soilOrganic: '',
    nationalStandard: '',
    referenceEcosystem: '',
  },
  {
    id: 3,
    name: '西排土场',
    level: '重度',
    area: '112.41',
    soilOrganic: '',
    nationalStandard: '',
    referenceEcosystem: '',
  },
  {
    id: 4,
    name: '内排土场',
    level: '重度',
    area: '212.50',
    soilOrganic: '',
    nationalStandard: '',
    referenceEcosystem: '',
  },
  {
    id: 5,
    name: '阴湾排土场',
    level: '重度',
    area: '228.41',
    soilOrganic: '',
    nationalStandard: '',
    referenceEcosystem: '',
  },
  {
    id: 5,
    name: '哈矿-外排土场',
    level: '重度',
    area: '420.37',
    soilOrganic: '',
    nationalStandard: '',
    referenceEcosystem: '',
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