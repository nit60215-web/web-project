<template>
  <chart-card-layout class="chart" title="物联设备概况">
    <div class="chart-content">
      <div v-for="(item,index) in deviceInfo" :key="index">
        <div class="device-name">{{ item.name }}</div>
        <div class="device-icon">
          <img :src="item.iconUrl" width="40px" />
        </div>
        <div class="device-on">
          <div></div>
          <div>在线 </div>
          <div>{{ item.onlineNum }}</div>
        </div>
        <div class="device-off">
          <div></div>
          <div>离线 </div>
          <div>{{ item.offlineNum }}</div>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref } from "vue";
import { useTransition } from '@vueuse/core'
import ChartCardLayout from "@/components/ChartCardLayout.vue";

const deviceInfo = ref([
  {name:'物候相机',onlineNum:0, offlineNum: 0, iconUrl: '/img/bi/camera.png'},
  {name:'粉尘检测仪',onlineNum:0, offlineNum: 0, iconUrl: '/img/bi/dust.png'},
  {name:'气象站',onlineNum:0, offlineNum: 0, iconUrl: '/img/bi/weather.png'},
])

//更新数据
const updateData = (val) => {
  deviceInfo.value[0].onlineNum = val[0].onlineNum;
  deviceInfo.value[0].offlineNum = val[0].offNum;
  deviceInfo.value[1].onlineNum = val[2].onlineNum;
  deviceInfo.value[1].offlineNum = val[2].offNum;
  deviceInfo.value[2].onlineNum = val[1].onlineNum;
  deviceInfo.value[2].offlineNum = val[1].offNum
}

defineExpose({ updateData })
</script>

<style lang="less" scoped>
.chart {
  .chart-content {
    padding: 10px 0px 0px 5px;
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    >div {
      width: 120px;
      height: 174px;
      background-image: url("@/assets/images/bi/bg-iot.png");
      background-size: 100% 100%;
      .device-name {
        width: 100%;
        height: 30px;
        line-height: 30px;
        font-family: PangMen;
        color: #fff;
        text-align: center;
        font-size: 20px;
      }
      .device-icon {
        margin-top: 10px;
        text-align: center;
      }
      .device-on {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 10px;
        >div:nth-child(1) {
          width: 5px;
          height: 5px;
          background-color: #abf79b;
          border-radius: 50%;
          margin-right: 5px;
        }
        >div:nth-child(2) {
          font-family: PangMen;
          color: #fff;
          font-size: 20px;
          margin-right: 5px;
        }
        >div:nth-child(3) {
          font-family: PangMen;
          color: #cbf2e3;
          font-size: 20px;
          min-width: 30px;
        }
      }
      .device-off {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 10px;
        >div:nth-child(1) {
          width: 5px;
          height: 5px;
          background-color: #ababab;
          border-radius: 50%;
          margin-right: 5px;
        }
        >div:nth-child(2) {
          font-family: PangMen;
          color: #fff;
          font-size: 20px;
          margin-right: 5px;
        }
        >div:nth-child(3) {
          font-family: PangMen;
          color: #d5d4d4;
          font-size: 20px;
          min-width: 30px;
        }
      }
    }
  }
}
</style>
  