<template>
  <chart-card-layout class="chart" title="时序分析" >
    <div class="mt">
      <el-row :gutter="20" :align="'middle'" class="row">
        <el-col :span="8">
          <div class="task-name">展示区域</div>
        </el-col>
        <el-col :span="14">
          <div class="mb5">
            <el-select v-model="dataForm.triggerWay" placeholder="请选择评价指标">
              <el-option
                v-for="item in triggerWayList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
        </el-col>
      </el-row>
      <div id="timeChart"></div>
      <div class="btn-div">
        <div>生成生态质量评价报告</div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
import * as echarts from 'echarts';
const triggerWayList = ref([
  {label:'周边影响区', value: 0},
  {label:'复垦区', value: 1}
])
const dataForm = ref({
  // 评价指标
  triggerWay: '',
  // 评价时间
  evaluateTime: ''
})
let myChart
let option = {
  tooltip: {
    trigger: 'axis'
  },
  legend: {
    data: ['失调型', '过渡型', '协调型'],
    itemHeight: 8,
    itemGap: 20,
    textStyle: {
      color: "#72767B",
      fontSize: "16px"
    }
  },
  grid: {
    left: '1%',
    right: 0,
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['2019', '2020', '2021', '2022', '2023', '2024', '2025'],
    axisLabel: {
      show: true,
      fontSize: 14,
      color: "#d5dbdb",
      margin: 10
    }
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      show: true,
      fontSize: 16,
      color: "#d5dbdb",
      marginLeft: 10
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#72767B',
        type: 'dashed',
        opacity: 0.3
      }
    }
  },
  series: [
    {
      name: '失调型',
      type: 'line',
      stack: 'Total',
      data: [12, 13, 10, 13, 90, 23, 21]
    },
    {
      name: '过渡型',
      type: 'line',
      stack: 'Total',
      data: [22, 18, 19, 23, 29, 33, 31]
    },
    {
      name: '协调型',
      type: 'line',
      stack: 'Total',
      data: [15, 23, 20, 15, 19, 33, 41]
    }
  ]
};

onMounted(() => {
  myChart = echarts.init(document.getElementById("timeChart"), null, {locale: 'ZH'});
  window.addEventListener("resize", () => {
    myChart.resize();
  });
  myChart.setOption(option);
});

onUnmounted(() => {
  window.removeEventListener('resize', ()=>{});
})
</script>

<style lang="less" scoped>
.chart {
  margin-top: 10px;
  width: 350px;
  position: relative;
  flex: 2;
  .mt {
    margin-top: 10px;
  }
  .mb5 {
    margin: 5px 0px; 
    width: 220px;
  }
  .task-name {
    padding-left: 10px;
    box-sizing: border-box;
    font-size: 18px;
    color: #fff;
    font-family: 'PangMen';
  }
  #timeChart {
    margin-top: 20px;
    position: absolute;
    left: 0px;
    top: 70px;
    width: 350px;
    height: calc(100% - 180px);
  }
  .btn-div {
    position: absolute;
    bottom: -20px;
    width: 100%;
    margin: 20px 0px 40px 0px;
    display: flex;
    align-items: center;
    justify-content: center;
    >div {
      width: 250px;
      height: 50px;
      font-size: 22px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 50px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
      background-size: 100% 100%;
      cursor: pointer;
    }
    >div:active {
      scale: 0.9;
    }
  }
}
</style>
