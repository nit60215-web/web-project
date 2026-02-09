<template>
  <chart-card-layout class="chart" title="物联网实时数据">
    <div class="chart-content">
      <div>
        <div class="btn-title">在线率</div>
        <div id="liquidfill"></div>
        <div class="btn-select" @click="showDialog">查看</div>
      </div>
      <div>
        <div style="margin-bottom: 10px">
          <div class="index-div">
            <img src="@/assets/images/bi/temperature.png" width="30px" />
          </div>
          <div>
            <div class="index-title">温度</div>
            <div class="index-val">{{ wendu }}℃</div>
          </div>
        </div>
        <div>
          <div class="index-div">
            <img src="@/assets/images/bi/dust.png" width="30px" />
          </div>
          <div>
            <div class="index-title">粉尘浓度</div>
            <div class="index-val">{{ dust }}ug/m³</div>
          </div>
        </div>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      width="500px"
      class="dark-dialog"
      align-center>
      <template #header="{ close }">
        <div class="costom-header">
          <div>物联设备概况</div>
        </div>
      </template>
      <div class="dialog-content">
        <div v-for="(item, index) in deviceInfo" :key="index">
          <div class="device-name">{{ item.name }}</div>
          <div class="device-icon">
            <img :src="item.iconUrl" width="40px" />
          </div>
          <div class="device-on">
            <div></div>
            <div>在线</div>
            <div>{{ item.onlineNum }}</div>
          </div>
          <div class="device-off">
            <div></div>
            <div>离线</div>
            <div>{{ item.offlineNum }}</div>
          </div>
        </div>
      </div>
    </el-dialog>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted, computed } from 'vue'
import { useTransition } from '@vueuse/core'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
// import ChartCardLayout from "@/components/ChartCardLayout.vue";
import * as echarts from 'echarts'
import 'echarts-liquidfill'
const dialogVisible = ref(false)
const deviceInfo = ref([
  {
    name: '物候相机',
    onlineNum: 0,
    offlineNum: 0,
    iconUrl: '/img/bi/camera.png',
  },
  {
    name: '粉尘检测仪',
    onlineNum: 0,
    offlineNum: 0,
    iconUrl: '/img/bi/dust.png',
  },
  {
    name: '气象站',
    onlineNum: 0,
    offlineNum: 0,
    iconUrl: '/img/bi/weather.png',
  },
])
const dust = ref(15)
const wendu = ref(-2)
let myChart
let funInterVal = null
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
        borderWidth: 0, // 水球图边框宽度
      },
      label: {
        normal: {
          textStyle: {
            color: '#293441', // 水球图中心文字颜色
            fontSize: 16, // 水球图中心文字字号
          },
          position: ['50%', '50%'], // 水球图中心文字位置
        },
      },
    },
  ],
}

onMounted(() => {
  myChart = echarts.init(document.getElementById('liquidfill'), null, {
    locale: 'ZH',
  })
  myChart.setOption(option, true)
  funInterVal = setInterval(() => {
    randomValue()
  }, 5000)
})

// 物联网在线展示
function showDialog() {
  dialogVisible.value = true
}


//更新数据
function updateData(val) {
  deviceInfo.value[0].onlineNum = val[0].onlineNum
  deviceInfo.value[0].offlineNum = val[0].offNum
  deviceInfo.value[1].onlineNum = val[2].onlineNum
  deviceInfo.value[1].offlineNum = val[2].offNum
  deviceInfo.value[2].onlineNum = val[1].onlineNum
  deviceInfo.value[2].offlineNum = val[1].offNum

  let onlineNum = 0
  let offlineNum = 0
  deviceInfo.value.forEach((item) => {
    onlineNum += item.onlineNum
    offlineNum += item.offlineNum
  })
  option.series[0].data = [(onlineNum / (onlineNum + offlineNum)).toFixed(2)]
  myChart.setOption(option, true)
}

function randomValue() {
  wendu.value = Math.floor(Math.random() * (5 - 8 + 1)) - 3
  dust.value = Math.floor(Math.random() * (15 - 1 + 1)) - 1
}

onUnmounted(() => {
  if (funInterVal) {
    clearInterval(funInterVal)
    funInterVal = null
  }
})

defineExpose({ updateData })
</script>

<style lang="less" scoped>
.chart {
  margin-top: 10px;
  .chart-content {
    padding: 10px;
    box-sizing: border-box;
    font-size: 12px;
    color: #fff;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    > div:nth-child(1) {
      width: 150px;
      height: 160px;
      background-image: url('@/assets/images/bi/iot-bg1.png');
      background-size: 100% 100%;
      margin-right: 10px;
      .btn-title {
        margin-left: 15px;
        background-image: url('@/assets/images/bi/ba-btn1.png');
        background-size: 100% 100%;
        width: 120px;
        height: 36px;
        font-family: PangMen;
        color: #fff;
        font-size: 20px;
        line-height: 36px;
        text-align: center;
      }
      #liquidfill {
        width: 90px;
        height: 90px;
        margin: 0px 0px 0px 30px;
      }
      .btn-select {
        margin-left: 25px;
        background-image: url('@/assets/images/bi/title-bg.png');
        background-size: 100% 100%;
        width: 100px;
        height: 26px;
        font-family: PangMen;
        color: #fff;
        font-size: 18px;
        line-height: 26px;
        text-align: center;
        cursor: pointer;
      }
    }
    > div:nth-child(2) {
      > div {
        width: 200px;
        height: 75px;
        background-image: url('@/assets/images/bi/iot-bg1.png');
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        .index-div {
          width: 50px;
          height: 50px;
          background-image: url('@/assets/images/bi/icon-bg.png');
          background-size: 100% 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: 25px;
        }
        .index-title {
          background-image: url('@/assets/images/bi/ba-btn1.png');
          background-size: 100% 100%;
          width: 110px;
          height: 32px;
          font-family: PangMen;
          color: #fff;
          font-size: 20px;
          line-height: 32px;
          text-align: center;
          margin-bottom: 10px;
        }
        .index-val {
          text-align: center;
          color: #fff;
          font-family: PangMen;
          width: 110px;
          font-size: 20px;
          line-height: 30px;
          color: #90fab3;
        }
      }
    }
  }
  .dialog-content {
    padding: 10px;
    box-sizing: border-box;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 2%;
    > div {
      width: 31%;
      height: 174px;
      background-image: url('@/assets/images/bi/bg-iot.png');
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
        > div:nth-child(1) {
          width: 5px;
          height: 5px;
          background-color: #abf79b;
          border-radius: 50%;
          margin-right: 5px;
        }
        > div:nth-child(2) {
          font-family: PangMen;
          color: #fff;
          font-size: 20px;
          margin-right: 5px;
        }
        > div:nth-child(3) {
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
        > div:nth-child(1) {
          width: 5px;
          height: 5px;
          background-color: #ababab;
          border-radius: 50%;
          margin-right: 5px;
        }
        > div:nth-child(2) {
          font-family: PangMen;
          color: #fff;
          font-size: 20px;
          margin-right: 5px;
        }
        > div:nth-child(3) {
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
