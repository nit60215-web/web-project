<template>
  <el-card>
    <div class="detail-head">
      <infoHeader :patchInfo="patchInfo"></infoHeader>
      <el-table :data="tableData" style="width: 100%" class="detail-head-table">
        <el-table-column prop="metricName" label="指标名称" />
        <el-table-column prop="currentValue" label="现状值">
          <template #default="scope">
            {{ scope.row.currentValue || '/' }}
          </template>
        </el-table-column>
        <el-table-column prop="benchmarkValue" label="参考值">
          <template #default="scope">
            {{ scope.row.benchmarkValue || '/' }}
          </template>
        </el-table-column>
        <el-table-column prop="referenceSource" label="参考依据">
          <template #default="scope">
            {{ scope.row.referenceSource || '/' }}
          </template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <div class="detail-bottom-image">
        <el-image style="width: 100%; height: 100%" :src="url" fit="contain" />
      </div>
    </template>
  </el-card>
</template>

<script setup>
import { ref, defineProps } from 'vue'
import infoHeader from './infoHeader.vue'

// 定义接收父组件传递的属性
const props = defineProps({
  patchInfo: {
    type: Object,
    default: () => ({}),
  },
})

// 表格数据
const tableData = [
  {
    metricName: '坡度',
    currentValue: '0.2',
    benchmarkValue: '',
    referenceSource: '',
  },
  {
    metricName: '侵蚀沟密度',
    currentValue: '0.8',
    benchmarkValue: '0',
    referenceSource: '《国家标准》',
  },
  {
    metricName: 'NDVI',
    currentValue: '0.3',
    benchmarkValue: '0.5',
    referenceSource: '《国家标准》',
  },
]
// 定义弹窗是否显示的变量
const dialogVisible = ref(true)

// 关闭弹窗时调用的方法
const handleClose = (done) => {
  done()
}
</script>

<style lang="less" scoped>
.detail {
  &-bottom {
    &-image {
      height: 200px;
      padding: 0.1vw;
    }
  }
}
</style>
