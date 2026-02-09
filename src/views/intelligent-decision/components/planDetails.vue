<template>
  <chart-card-layout class="chart" title="方案详情" >
    <template #extra>
      <el-button type="primary" size="small" @click="$emit('closeView')"
        ><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button
      >
    </template>
    <div class="topic-div">
      <div class="title-div">
        <el-icon size="14"><Document /></el-icon> 基本信息
      </div>
      <div class="topic-content topic-content-info">
        <!-- <el-empty description="暂无数据" :image-size="35" /> -->
        <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>序号：
          <span>{{ props.planInfo.id }}</span>
        </div>
        <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>退化等级：
          <span>{{ props.planInfo.level }}</span>
        </div>
        <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>地理位置：
          <span>{{ props.planInfo.location == '01' ? '平台' : '边坡' }}</span>
        </div>
        <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>修复方向：
          <span>{{ props.planInfo.landUseType == '01' ? '草地' : '林地' }}</span>
        </div>
        <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>斑块面积：
          <span>{{ props.planInfo.area }} ㎡</span>
        </div>
      </div>
      <div class="table-div">
        <el-table :data="tableData" style="width: 100%" border>
          <el-table-column property="indicator" label="指标名称" align="center" />
          <el-table-column property="currentValue" label="现状值" align="center" />
          <el-table-column property="referenceValue" label="参考值" align="center" />
          <el-table-column property="standard" width="110" label="参考依据" align="center" />
        </el-table>
      </div>
      <div class="title-div">
        <el-icon size="14"><Document /></el-icon> 斑块图像
      </div>
      <div class="topic-content">
        <el-empty style="margin-top: 20px;" description="暂无图片" :image-size="35" />
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { Search, View, Edit } from '@element-plus/icons-vue'
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
const props = defineProps({
  // 课题信息
  planInfo: {
    required: true,
  },
})

const tableData = ref([
  {indicator: '坡度', currentValue:0.2, referenceValue: '/', standard: '/'},
  {indicator: '侵蚀沟密度', currentValue: 0.8, referenceValue: 0, standard: '《国家标准》'},
  {indicator: 'NDVI', currentValue: 0.3, referenceValue: 0.5, standard: '《国家标准》'}
])

defineExpose({ })
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  .topic-div {
    height: 100%;
    margin-top: 10px;
    overflow: auto;
    .title-div {
      font-size: 18px;
      color: #d5dbdb;
      font-family: 'PangMen';
      padding-left: 10px;
      height: 30px;
      line-height: 30px;
    }
    .topic-content {
      // width: 100%;
      padding: 10px;
      margin: 0px 10px;
      box-sizing: border-box;
      height: 160px;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      &.topic-content-info{
        height: fit-content;
      }
      // border: 1px solid orange;
      .indicator {
        display: flex;
        align-items: center;
        color: #ccd6f6;
        font-size: 14px;
        line-height: 26px;
        height: 26px;
        padding-left: 10px;
        box-sizing: border-box;
        > .el-icon {
          margin-right: 5px;
          color: orange;
        }
        >span {
          color: #fff;
          margin-left: 10px;
        }
      }
      .history-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        border-bottom: 1px solid #909399;
        > div:nth-child(1) {
          color: #ccd6f6;
          font-size: 16px;
        }
      }
    }
  }
  .table-div {
    padding: 10px;
  }
}
</style>
  