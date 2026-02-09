<template>
  <chart-card-layout class="chart" title="退化面积">
    <div
      class="content"
      v-loading="loading"
      element-loading-background="rgba(255, 255, 255, 0.15)"
    >
      <div class="flex-hrc topl-out">
        <div class="top-list1 flex-hlc"><span></span><span>轻度</span></div>
        <div class="top-list1 top-list2 flex-hlc"><span></span><span>中度</span></div>
        <div class="top-list1 top-list3 flex-hlc"><span></span><span>重度</span></div>
      </div>
      <div class="businessTypePie flex-hlc">
<!--        <div class="businessType"></div>-->
        <div id="costPie" class="w50"></div>
        <div id="costPietwo" class="w50"></div>
      </div>
      <div class="flex-cc w100">
        <div class="w40 tarea">
          <span class="tarea-sp1">退化面积</span><span class="tarea-sp2">(hm²)</span>
        </div>
        <div class="w40 tarea1">
          <span class="tarea-sp1">退化斑块数</span><span class="tarea-sp2">(个)</span>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>


<script setup>
import { watch, reactive, ref, onMounted, onUnmounted, computed, getCurrentInstance, nextTick } from "vue";
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import { ElMessage } from "element-plus";
import * as echarts from 'echarts';

const { proxy } = getCurrentInstance()
// 定义一组渐变色
const colorList = [
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(96, 250, 251, 1)' },
    { offset: 1, color: 'rgba(96, 250, 251, 0)' }
  ]),
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(94, 79, 143, 1)' },
    { offset: 1, color: 'rgba(94, 79, 143, 0)' }
  ]),
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(58, 126, 213, 1)' },
    { offset: 1, color: 'rgba(58, 126, 213, 0)' }
  ]),
];

const data =ref([15.01, 2.27, 0.35]);
const datatwo =ref([21, 16, 4]);
let myChart;
let myCharttwo;
let option = {
  // legend: {
  //   show: true,
  //   left: 'center',
  //   top: 10,
  // },

  grid: {
    left: '18%',
    right: '10%',
    top: '14%',
    bottom: '6%'
  },
  // 顶部标签配置
  label: {
    show: true,              // 显示标签
    position: 'top',         // 位置：top, bottom, inside, left, right
    color: '#fff',           // 文字颜色
    // fontSize: 12,
    // fontWeight: 'bold',
    // // 格式化显示内容
    // formatter: function(params) {
    //   // params.value 是数值
    //   return params.value + '万';
    //   // 或者使用模板
    //   // return `{a|${params.value}}\n{b|万元}`;
    // },
    // 距离柱子的距离
    distance: 5              // 标签与柱子的距离
  },
  xAxis: {
    type: 'category',
    data: ['轻度', '中度', '重度'],
    axisTick: {
      show: false
    },
    // 隐藏刻度标签
    axisLabel: {
      show: false
    },
  },
  yAxis: {
    type: 'value',
    // 修改 Y 轴标签字体颜色
    axisLabel: {
      color: '#fff',           // 字体颜色
    },
    // 只取消Y轴方向的网格线
    splitLine: {
      show: false
    }
  },
  series: [
    {
      // data: [120, 200, 150],
      // name:'111',
      type: 'bar',
      data: data.value.map((value, index) => ({
        value: value,
        itemStyle: {
          color: colorList[index % colorList.length]
        }
      })),
      barWidth: 23,
    }
  ]
}
let optionban = {
  // legend: {
  //   show: true,
  //   left: 'center',
  //   top: 10,
  // },

  grid: {
    left: '18%',
    right: '10%',
    top: '14%',
    bottom: '6%'
  },
  // 顶部标签配置
  label: {
    show: true,              // 显示标签
    position: 'top',         // 位置：top, bottom, inside, left, right
    color: '#fff',           // 文字颜色
    // fontSize: 12,
    // fontWeight: 'bold',
    // // 格式化显示内容
    // formatter: function(params) {
    //   // params.value 是数值
    //   return params.value + '万';
    //   // 或者使用模板
    //   // return `{a|${params.value}}\n{b|万元}`;
    // },
    // 距离柱子的距离
    distance: 5              // 标签与柱子的距离
  },
  xAxis: {
    type: 'category',
    data: ['轻度', '中度', '重度'],
    axisTick: {
      show: false
    },
    // 隐藏刻度标签
    axisLabel: {
      show: false
    },
  },
  yAxis: {
    type: 'value',
    // 修改 Y 轴标签字体颜色
    axisLabel: {
      color: '#fff',           // 字体颜色
    },
    // 只取消Y轴方向的网格线
    splitLine: {
      show: false
    }
  },
  series: [
    {
      // data: [120, 200, 150],
      // name:'111',
      type: 'bar',
      data: datatwo.value.map((value, index) => ({
        value: value,
        itemStyle: {
          color: colorList[index % colorList.length]
        }
      })),
      barWidth: 23,
    }
  ]
}
onMounted(() => {
  setTimeout(() => {
    myChart = echarts.init(document.getElementById("costPie"), null, {
      locale: "ZH",
    });
    myChart.setOption(option, true);
    myCharttwo = echarts.init(document.getElementById("costPietwo"), null, {
      locale: "ZH",
    });
    myCharttwo.setOption(optionban, true);
  }, 1000);
});
</script>

<style lang="less" scoped>
.topl-out{
  width: 100%;
  box-sizing: border-box;
  padding-right: 10px;
  .top-list1{
    color: white;
    font-size: 14px;
    height: 30px;
    span:nth-child(1){
      width: 18px;
      height: 11px;
      background: #5CF8F7;
      border-radius: 3px;
      margin: 0 10px 0 10px;
    }
  }
  .top-list2{
    span:nth-child(1){
      background: #5D4F90;
    }
  }
  .top-list3{
    span:nth-child(1){
      background: #3C7AD4;
    }
  }
}
.tarea{
  height: 35px;
  color: white;
  line-height: 35px;
  text-align: center;
  background-image: url("../../../assets/images/bi/bg-btn1.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  margin-right: 10%;
  font-family: 'PangMen';
  .tarea-sp1{
    font-size: 17px;
  }
  .tarea-sp2{
    font-size: 14px;
  }
}
.tarea1{
  height: 35px;
  color: white;
  line-height: 35px;
  text-align: center;
  background-image: url("../../../assets/images/bi/bg-btn1.png");
  background-repeat: no-repeat;
  background-size: 100% 100%;
  font-family: 'PangMen';
  .tarea-sp1{
    font-size: 17px;
  }
  .tarea-sp2{
    font-size: 14px;
  }
}
.chart {
  // flex: 1;
  margin-top: 10px;
  .content {
    height: 240px;
    .businessTypePie {
      position: relative;
      width: 100%;
      height: 165px;
      .businessType {
        position: absolute;
        width: 118.11px;
        height: 118.28px;
        border-radius: 50%;
        top: 15%;
        left: 9.5%;
        background-image: radial-gradient(
          rgba(6, 162, 255, 0.1) 45%,
          rgba(0, 134, 255, 0.42) 65%,
          #000329 86%
        );
      }
      #costPie {
        //width: 100%;
        height: 100%;
      }
      #costPietwo {
        //width: 100%;
        height: 100%;
      }
    }
  }
}
</style>