<template>
  <!--  <chart-card-layout class="chart" title="典型退化区域">-->
  <!--    <div class="content">-->
  <!--      <div class="dege-area" v-for="item in 7">-->
  <!--        <img class="degear-img1" src="../../../assets/images/profile.jpg" alt="">-->
  <!--        <div class="dege-area2">-->
  <!--          <div class="flex-hlc">-->
  <!--            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">-->
  <!--            <span class="flex-1 overs1">2025年12月12日</span>-->
  <!--          </div>-->
  <!--          <div class="flex-hlc">-->
  <!--            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">-->
  <!--            <span class="flex-1 overs1">FID:1</span>-->
  <!--          </div>-->
  <!--          <div class="flex-hlc">-->
  <!--            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">-->
  <!--            <span class="flex-1 overs1">退化程度：重度退化</span>-->
  <!--          </div>-->
  <!--        </div>-->
  <!--      </div>-->
  <!--    </div>-->
  <!--  </chart-card-layout>-->
  <div class="card">
    <div class="header">
      <div class="title">
        典型退化区域
        <!--        <span class="remark">备注</span>-->
      </div>
    </div>
    <div class="content">
      <div class="dege-area">
        <img class="degear-img1" src="../../../assets/images/kuangimg/zt1.png" alt="">
        <div class="dege-area2">
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">2025年8月24日</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">FID:0</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">退化程度：重度退化</span>
          </div>
        </div>
      </div>
      <div class="dege-area">
        <img class="degear-img1" src="../../../assets/images/kuangimg/zt2.png" alt="">
        <div class="dege-area2">
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">2025年8月24日</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">FID:5</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">退化程度：重度退化</span>
          </div>
        </div>
      </div>
      <div class="dege-area">
        <img class="degear-img1" src="../../../assets/images/kuangimg/zt3.png" alt="">
        <div class="dege-area2">
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">2025年8月24日</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">FID:8</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">退化程度：重度退化</span>
          </div>
        </div>
      </div>
      <div class="dege-area">
        <img class="degear-img1" src="../../../assets/images/kuangimg/zt4.png" alt="">
        <div class="dege-area2">
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">2025年8月24日</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">FID:11</span>
          </div>
          <div class="flex-hlc">
            <img class="degear-img2" src="../../../assets/images/kuangimg/cimgx.png" alt="">
            <span class="flex-1 overs1">退化程度：重度退化</span>
          </div>
        </div>
      </div>
    </div>

    <div class="icon-border left-top__icon"></div>
    <div class="icon-border right-top__icon"></div>
    <div class="icon-border left-bottom__icon"></div>
    <div class="icon-border right-bottom__icon"></div>
  </div>
</template>


<script setup>
import {watch, reactive, ref, onMounted, onUnmounted, computed, getCurrentInstance, nextTick} from "vue";
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import {ElMessage} from "element-plus";
import * as echarts from 'echarts';

const {proxy} = getCurrentInstance()
// let myChart;
// let option = {
//   grid: {
//     left: '20%', // 增加左边距，向右移动
//   },
//   tooltip: {
//     trigger: 'axis',
//     axisPointer: {
//       type: 'shadow'
//     }
//   },
//   legend: {
//     top: "20px",
//     // left: "middle",
//     textStyle: {
//       //图例文字的样式
//       color: "#eef1fa",
//       fontSize: 14,
//     },
//   },
//   xAxis: {
//     type: 'value',
//     nameTextStyle: {
//       fontSize: 12,
//       color: "#eef1fa",
//     },
//     axisLabel: {
//       fontSize: 12,
//       color: "#eef1fa",
//     },
//     splitLine: {
//       lineStyle: {
//         color: "rgba(82, 149, 100, 0.7)",
//         type: "dashed",
//       },
//     },
//     axisLine: {
//       show: false,
//       lineStyle: {
//         color: "rgba(82, 149, 100, 1)",
//       },
//     },
//   },
//   yAxis: {
//     type: 'category',
//     data: ['地质灾害类', '水土流失类', '土壤损伤类', '植被退化类'],
//     axisLabel: {
//       margin: 10,
//       fontSize: 12,
//       width: 60,
//       color: "#eef1fa",
//       interval: 0,
//       overflow: "breakAll",
//     },
//     axisLine: {
//       lineStyle: {
//         color: "rgba(82, 149, 100, 1)",
//       },
//     },
//     axisTick: { show: false },
//   },
//   series: [
//     {
//       name: '一级',
//       type: 'bar',
//       data: [70, 83, 87, 85]
//     },
//     {
//       name: '二级',
//       type: 'bar',
//       data: [19, 21, 15, 33]
//     },
//     {
//       name: '三级',
//       type: 'bar',
//       data: [40, 8, 6, 15]
//     }
//   ]
// }

onMounted(() => {
  // setTimeout(() => {
  //   myChart = echarts.init(document.getElementById("typePie"), null, {
  //     locale: "ZH",
  //   });
  //   myChart.setOption(option, true);
  // }, 1000);
});
</script>

<style lang="less" scoped>
.dege-area {
  width: 100%;
  height: 153px;
  position: relative;
  margin-bottom: 10px;
  border-radius: 5px;
  &:nth-last-of-type(1){
    margin-bottom: 0;
  }
  .degear-img1 {
    width: 100%;
    height: 100%;
  }

  .dege-area2 {
    position: absolute;
    right: 5px;
    bottom: 5px;
    width: 60%;
    box-sizing: border-box;
    padding: 10px 10px;
    background-image: url("../../../assets/images/kuangimg/k.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    color: white;
    font-size: 17px;

    .degear-img2 {
      width: 20px;
      height: 20px;
      margin-right: 5px;
    }
  }
}


.card {
  pointer-events: all;
  height: calc(100vh - 395px);
  //background: pink;
  background-image: url("@/assets/images/bi/ab3.png");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  padding-top: 10px;
  box-sizing: border-box;
  margin-top: 10px;
  .content{
    box-sizing: border-box;
    padding: 10px 10px 0 10px;
    height: calc(100% - 40px);
    overflow-y: auto;
  }
  .header {
    position: relative;
    height: 30px;
    line-height: 30px;
    padding-left: 30px;
    background-image: url("@/assets/images/bi/newCardHeader.png");
    background-size: 98% 100%;
    background-repeat: no-repeat;
    background-position: bottom;

    .title {
      font-family: PangMen;
      margin-left: 8px;
      color: #fff;
      font-size: 22px;
      font-style: normal;
      font-weight: 500;
      // line-height: 40px;
      background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
      -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent; /*给文字设置成透明*/
    }

    .remark {
      font-size: 16px;
    }
  }

}

</style>