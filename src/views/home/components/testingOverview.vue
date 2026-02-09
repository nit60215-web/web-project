<template>
  <chart-card-layout class="chart" title="检测概况">
    <div class="c-content">
      <div>
        <div class="progress">
          <el-progress type="circle" :width="100" :stroke-width="10" :color="'#62a4fa'"  :percentage="75" />
        </div>
        <div class="btn">复垦率</div>
      </div>
      <div>
        <div id="liquidfill"></div>
        <div class="btn">生态质量</div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
import * as echarts from "echarts";
import 'echarts-liquidfill'
const props = defineProps({
  deviceId: {
    type: Number,
    required: true
  },
  deviceName: {
    type: String,
    required: true,
    default: ""
  }
});
let myChart
const option = {
  series: [
    {
      type: 'liquidFill',
      radius: '80%', // 水球图的半径
      center: ['50%', '50%'], // 水球图的中心位置
      data: [0.78], // 水球图的数据，支持多个数据点
      backgroundStyle: {
        borderColor: '#5293d6', // 水球图外围边框颜色
        borderWidth: 2, // 水球图外围边框宽度
      },
      outline: {
        borderColor: '#5293d6', // 水球图边框颜色
        borderWidth: 0 // 水球图边框宽度
      },
      label: {
        normal: {
          textStyle: {
            color: '#293441', // 水球图中心文字颜色
            fontSize: 20 // 水球图中心文字字号
          },
          position: ['50%', '50%'] // 水球图中心文字位置
        }
      }
    }
    ]
}

onMounted(() => {
  myChart = echarts.init(document.getElementById("liquidfill"), null, {locale: 'ZH'});
  myChart.setOption(option, true)
});


</script>

<style lang="less" scoped>
.chart {
  margin-top: 10px;
  .c-content {
    box-sizing: border-box;
    width: 390px;
    height: 240px;
    padding: 8px;
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    >div {
      width: 164px;
      height: 200px;
      background-image: url("@/assets/images/bi/bg-content.png");
      background-size: 100% 100%;
      margin: 10px;
      text-align: center;
      .progress {
        width: 100%;
        height: 100px;
        margin-top: 30px;
        margin-bottom: 20px;
      }
      #liquidfill {
        width: 120px;
        height:120px;
        margin-top: 15px;
        margin-left: 22px;
        margin-bottom: 15px;
      }
      .btn {
        background-image: url("@/assets/images/bi/ba-btn1.png");
        background-size: 100% 100%;
        width: 120px;
        height: 30px;
        margin-left: 20px;
        font-family: PangMen;
        color: #fff;
        font-size: 20px;
        line-height: 30px;
      }
    }
  }
}
::v-deep(.el-progress-circle__track) {
  stroke: #172031;
}
</style>
<style>
.el-progress--circle .el-progress__text, .el-progress--dashboard .el-progress__text {
  font-size: 22px !important;
  color: #62a4fa;
}
</style>
  