<template>
  <chart-card-layout class="chart" title="工程造价" >
    <!-- <div class="mt">
      <el-row :gutter="10" :align="'middle'" class="row">
        <el-col :span="8">
          <div class="task-name" style="color: #fff;">估算总金额：</div>
        </el-col>
        <el-col :span="15">
          <div class="task-name" style="color: #04c47d;">4297.30</div>
        </el-col>
      </el-row>
    </div> -->
    <div id="costChart"></div>
    <div class="btn-div">
      <div>单价管理</div>
      <div>工程造价报告</div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
import * as echarts from 'echarts';
import { Bottom } from "@element-plus/icons-vue";
let myChart
let option = {
  title: {
    text: '估算总金额：4297.30',
    // subtext: '',
    left: 'center',
    top: '10px',
    textStyle: {
      color: '#ccd6f6',
      fontFamily: 'PangMen',
      fontSize: 22
    },
    // subtextStyle: {
    //   color: '#04c47d',
    //   fontFamily: 'PangMen',
    //   fontSize: 18
    // }
  },
  tooltip: {
    trigger: 'item'
  },
  legend: {
    top: '20%',
    icon: "circle",
    itemHeight: 10,
    itemGap: 10,
    textStyle: {
      color: "#a8b2d1",
      fontSize: "14px",
      padding: [0, 0, 0, -5],
    },
  },
  series: [
    {
      name: '来源',
      type: 'pie',
      center: ['50%', '65%'],
      radius: ['20%', '50%'],
      data: [
        { value: 1048, name: '工程施工费' },
        { value: 735, name: '不可预见费' },
        { value: 580, name: '监测管护费' },
        { value: 484, name: '其他费用' }
      ],
      label: {
        color: '#a8b2d1'
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
};

onMounted(() => {
  myChart = echarts.init(document.getElementById("costChart"), null, {locale: 'ZH'});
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
  flex: 2;
  height: 100%;
  .mt {
    margin-top: 10px;
  }
  .task-name {
    padding-left: 10px;
    box-sizing: border-box;
    font-size: 18px;
    font-family: 'PangMen';
  }
  #costChart {

    width: 100%;
    // height: 320px;
    height: calc(100% - 100px);
  }
  .btn-div {
    margin-top: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    >div {
      width: 150px;
      height: 40px;
      font-size: 18px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 40px;
      background-image: url(@/assets/images/bi/bg-btn.png) ;
      background-size: 100% 100%;
      margin: 0px 20px;
      cursor: pointer;
    }
    >div:active {
      scale: 0.9;
    }
  }
}
</style>
  