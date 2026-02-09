<template>
  <chart-card-layout class="chart" title="已修复区">
    <div class="table-content">
      <table class="evaluation-table">
        <thead>
          <tr>
            <th>已修复区序号</th>
            <th>已修复区名称</th>
            <th>面积(公顷)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in tableData" :key="index">
            <td>{{ item.id }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.area }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { ref, defineProps } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayout.vue'

// 定义组件属性
const props = defineProps({
  // 表格数据
  tableData: {
    type: Array,
    default: () => [],
  },
})
</script>

<style lang="less" scoped>
.chart {
  width: 100%;
  height: 100%;
  
  .table-content {
    background-color: white;
    border-radius: 4px;
    overflow: hidden;
    margin-top: 10px;
    
    .evaluation-table {
      width: 100%;
      border-collapse: collapse;
      
      th,
      td {
        padding: 12px;
        text-align: center;
        border: 1px solid #e8e8e8;
        font-family: PangMen;
      }
      
      th {
        background-color: #1890ff;
        color: white;
        font-weight: bold;
      }
      
      td {
        color: #333;
      }
      
      tr:nth-child(even) {
        background-color: #f5f5f5;
      }
      
      tr:hover {
        background-color: #e6f7ff;
      }
    }
  }
}
</style>