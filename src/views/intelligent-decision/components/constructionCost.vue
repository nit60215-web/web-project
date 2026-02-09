<template>
  <chart-card-layout class="chart" title="工程造价">
    <div
      class="content"
      v-loading="loading"
      element-loading-background="rgba(255, 255, 255, 0.15)"
    >
      <div class="flex-cc topl-out">
        <div class="top-list1 flex-hlc"><span></span><span>地质灾害</span></div>
        <div class="top-list1 top-list2 flex-hlc"><span></span><span>水土流失</span></div>
        <div class="top-list1 top-list3 flex-hlc"><span></span><span>土壤损伤</span></div>
        <div class="top-list1 top-list4 flex-hlc"><span></span><span>植被退化</span></div>
      </div>
      <div class="businessTypePie flex-hlc">
        <div class="w50 h100">
          <div class="businessType"></div>
          <div id="minePie"></div>
        </div>
        <div class="w50" id="zhubar"></div>
      </div>
      <div class="flex-hrc w100">
<!--        <div class="w40 tarea">-->
<!--          <span class="tarea-sp1">退化面积</span><span class="tarea-sp2">(km²)</span>-->
<!--        </div>-->
        <div class="w40 tarea1 mr15">
          <span class="tarea-sp1">治理造价</span><span class="tarea-sp2">(万元)</span>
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




let myChart;
let option = {
  color: ['rgb(184, 130, 48)','rgb(160, 207, 255)','rgb(243, 209, 158)','#67C23A'],
  tooltip: {
    trigger: "item",
  },
  title: {
    show: true,
    left: "50%", //文字左边距离
    top: "35%", //文字上边距离
    text: "3988.31", //主标题(上边的文字)
    textStyle: {
      //主标题上边文字的样式
      fontFamily: "PangMen",
      color: "#0FF227",
      fontSize: 18,
      width: 100,
    },
    subtext: `工程造价(万元)`, //副标题(下边的文字)
    subtextStyle: {
      fontFamily: "PangMen",
      color: "#eef1fa",
      fontSize: 14,
    },
    textAlign: "center",
  },
  // legend: {
  //   orient: "vertical",
  //   top: "middle",
  //   left: "185px",
  //   icon: "circle",
  //   align: "left",
  //   itemWidth: 10,
  //   itemGap: 20,
  //   textStyle: {
  //     //图例文字的样式
  //     color: "#eef1fa",
  //     fontSize: 13,
  //   },
  //   formatter: function (name) {
  //     let data = option.series[0].data; // dataMap 是包含每个图例名称对应值的对象
  //     let tarValue;
  //     for (let i = 0; i < data.length; i++) {
  //       if (data[i].name === name) {
  //         tarValue = data[i].value;
  //       }
  //     }
  //     return name + " : " + tarValue+'万元';
  //   }
  // },
  series: [
    {
      name: "退化程度",
      type: "pie",
      radius: ["75%", "95%"],
      center: ["50%", "50%"],
      padAngle: 3,
      avoidLabelOverlap: false,
      labelLine: {
        show: false,
      },
      label: {
        normal: {
          show: false,
          position: "outside",
          fontSize: 10,
          color: "#eef1fa",
        },
      },
      data: [
        { value: 1760.58, name: "地质灾害治理" },
        { value: 467.15, name: "水土流失治理" },
        { value: 1173.72, name: "土壤损伤治理" },
        { value: 586.86, name: "植被退化治理" },
      ],
    },
  ],
};


let myChartbar;
// 定义一组渐变色
const colorList = [
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(184, 130, 48, 1)' },
    { offset: 1, color: 'rgba(184, 130, 48, 0)' }
  ]),
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(160, 207, 255, 1)' },
    { offset: 1, color: 'rgba(160, 207, 255, 0)' }
  ]),
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(243, 209, 158, 1)' },
    { offset: 1, color: 'rgba(243, 209, 158, 0)' }
  ]),
  new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: 'rgba(103, 194, 58, 1)' },
    { offset: 1, color: 'rgba(103, 194, 58, 0)' }
  ]),
];

const data =ref([120, 200, 150,88]);
let optionbar = {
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
    data: ['地质灾害', '水土流失', '土壤损伤', '植被退化'],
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
      barWidth: 20,
    }
  ]
}
onMounted(() => {
  setTimeout(() => {
    myChart = echarts.init(document.getElementById("minePie"), null, {
      locale: "ZH",
    });
    myChart.setOption(option, true);
    myChartbar = echarts.init(document.getElementById("zhubar"), null, {
      locale: "ZH",
    });
    myChartbar.setOption(optionbar, true);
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
      background: #B58533;
      border-radius: 3px;
      margin: 0 5px 0 5px;
    }
  }
  .top-list2{
    span:nth-child(1){
      background: #A7CFFF;
    }
  }
  .top-list3{
    span:nth-child(1){
      background: #F6D19A;
    }
  }
  .top-list4{
    span:nth-child(1){
      background: #63C033;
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
        top: 14%;
        left: 9.5%;
        background-image: radial-gradient(
          rgba(6, 162, 255, 0.1) 45%,
          rgba(0, 134, 255, 0.42) 65%,
          #000329 86%
        );
      }
      #minePie {
        width: 100%;
        height: 100%;
      }
      #zhubar {
        height: 100%;
      }
    }
  }
}
</style>