<template>
  <chart-card-layout
    class="chart"
    title="传感器时序数据"
    :remark="`(${deviceName})`">
    <div class="chart-content">
      <div class="btn-div">
        <div class="btn-group">
          <div
            v-for="(item, index) in btnList"
            :key="index"
            :id="'btn' + index"
            @click="changeGetData(index)"
            class="btn"
            :class="changeBtn == index ? 'btn-bg-choice' : 'btn-bg'">
            {{ item.name }}
          </div>
        </div>
        <div class="select-group">
          <el-select
            v-if="deviceType == '02'"
            v-model="weatherValue"
            placeholder="Select"
            @change="changeCondition">
            <el-option
              v-for="item in weatherCondition"
              :key="item.value"
              :label="item.label"
              :value="item.value" />
          </el-select>
          <el-select
            v-if="deviceType == '03'"
            v-model="dustValue"
            placeholder="Select"
            @change="changeCondition">
            <el-option
              v-for="item in dustCondition"
              :key="item.value"
              :label="item.label"
              :value="item.value" />
          </el-select>
        </div>
      </div>
      <div class="chart-div">
        <div
          class="historyChart"
          id="history"
          v-loading="state.loading"
          element-loading-background="rgba(0, 0, 0, 0.35)"></div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted, inject } from 'vue'
import * as echarts from 'echarts'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import {
  getCameraInfo,
  getWeatherInfo,
  getDustInfo,
  getDeviceInfo,
} from '@/api/home/index'
import { getBeforeDateRange, getNowLocalDateTime } from '@/utils'
import useMineStore from '@/store/modules/mine'
const deviceName = ref('')
const deviceType = ref('')
const deviceId = ref('')
const timeValue = ref([])
const btnList = ref([
  {
    name: '一天',
    days: 1,
    cameraUrl: '/iot/camera/day',
    dustUrl: '/iot/dust/day',
    weatherUrl: '/iot/weather/day',
  },
  {
    name: '一周',
    days: 7,
    cameraUrl: '/iot/camera/weekend',
    dustUrl: '/iot/dust/weekend',
    weatherUrl: '/iot/weather/weekend',
  },
  {
    name: '一月',
    days: 30,
    cameraUrl: '/iot/camera/month',
    dustUrl: '/iot/dust/month',
    weatherUrl: '/iot/weather/month',
  },
])
// 选中的时间
const changeBtn = ref(0)
// 粉尘检测仪选中数据
const dustValue = ref(0)
// 粉尘监测仪筛选条件
const dustCondition = [
  { label: '风力', value: 0, dataList: [], unit: '级' },
  { label: '风速', value: 1, dataList: [], unit: 'm/s' },
  { label: '温度', value: 2, dataList: [], unit: '℃' },
  { label: '湿度', value: 3, dataList: [], unit: '%RH' },
  { label: '大气压', value: 4, dataList: [], unit: 'Kpa' },
  { label: '光照', value: 5, dataList: [], unit: 'lux' },
  { label: 'PM10', value: 6, dataList: [], unit: 'ug/m³' },
  { label: 'PM2.5', value: 7, dataList: [], unit: 'ug/m³' },
  { label: 'TSP', value: 8, dataList: [], unit: 'ug/m³' },
]
// 气象站选中数据
const weatherValue = ref(0)
// 气象站筛选条件
const weatherCondition = [
  { label: '空气温度', value: 0, dataList: [], unit: '℃' },
  { label: '空气湿度', value: 1, dataList: [], unit: '%' },
  { label: '气压', value: 2, dataList: [], unit: 'hpa' },
  { label: '紫外指数', value: 3, dataList: [], unit: 'UV index' },
  { label: '风向', value: 4, dataList: [], unit: '度' },
  { label: '风速', value: 5, dataList: [], unit: 'm/s' },
  { label: '太阳辐射', value: 6, dataList: [], unit: 'W/m2' },
  { label: '日蒸发', value: 7, dataList: [], unit: 'mm' },
  { label: '雨量', value: 8, dataList: [], unit: 'mm' },
  { label: '土壤VWC1', value: 9, dataList: [], unit: 'm3/m3' },
  { label: '土壤温度1', value: 10, dataList: [], unit: '℃' },
  { label: '土壤EC1', value: 11, dataList: [], unit: 'ds/m' },
  { label: '土壤VWC2', value: 12, dataList: [], unit: 'm3/m3' },
  { label: '土壤温度2', value: 13, dataList: [], unit: '℃' },
  { label: '土壤EC2', value: 14, dataList: [], unit: 'ds/m' },
]
const state = reactive({
  loading: false,
})

let intervalFun

let myChart
const option = {
  color: ['#80FFA5', '#00DDFF', '#37A2FF', '#FF0087', '#FFBF00'],
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
      label: {
        backgroundColor: '#6a7985',
      },
    },
    formatter: function (params) {
      let tip = params[0].name + '<br/>'
      params.forEach((param) => {
        let val = param.value
        if (typeof val === 'number') {
          // 判断是否为整数
          if (Number.isInteger(val)) {
            val = val.toString() // 整数直接转字符串，不加小数点
          } else {
            val = val.toFixed(2) // 有小数则保留两位
          }
        }
        tip += `<span style="display:inline-block;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:${param.color};"></span>
            ${param.seriesName}: ${val}<br/>`
      })
      return tip
    },
  },
  legend: {
    data: ['TSP'],
    icon: 'circle',
    itemHeight: 8,
    itemGap: 5,
    textStyle: {
      color: '#72767B',
      fontSize: '14px',
      padding: [0, 0, 0, -10],
    },
  },
  grid: {
    left: '1%',
    right: '2%',
    bottom: '3%',
    containLabel: true,
  },
  xAxis: [
    {
      type: 'category',
      axisTick: { show: true },
      boundaryGap: false,
      data: [
        '6:00',
        '8:00',
        '10:00',
        '12:00',
        '14:00',
        '16:00',
        '18:00',
        '20:00',
      ],
      axisLabel: {
        show: true,
        fontSize: 10,
        color: '#d5dbdb',
        margin: 10,
        formatter: function (value) {
          // 使用正则表达式来判断是否需要换行
          return value.replace(/ /g, '\n')
        },
      },
    },
  ],
  yAxis: [
    {
      type: 'value',
      name: 'μg/m³',
      nameTextStyle: {
        align: 'left',
        color: '#d5dbdb',
        fontSize: 12,
      },
      axisLabel: {
        show: true,
        fontSize: 12,
        color: '#d5dbdb',
        marginLeft: 10,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#72767B',
          type: 'dashed',
          opacity: 0.3,
        },
      },
    },
  ],
  series: [
    {
      name: 'TSP',
      type: 'line',
      symbol: 'none',
      sampling: 'lttb',
      itemStyle: {
        color: 'rgb(255, 70, 131)',
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgb(255, 158, 68)',
          },
          {
            offset: 1,
            color: 'rgb(255, 70, 131)',
          },
        ]),
      },
      data: [140, 232, 101, 264, 90, 340, 250],
    },
  ],
}

watch(
  () => useMineStore().mineId,
  (newVal, oldVal) => {
    console.log('改变了', newVal)
  }
)

onMounted(() => {
  myChart = echarts.init(document.getElementById('history'), null, {
    locale: 'ZH',
  })
  window.addEventListener('resize', () => {
    myChart.resize()
  })
  myChart.setOption(option)
})

onUnmounted(() => {
  window.removeEventListener('resize', () => {})
  clearInterval(intervalFun)
})

// 获取数据
const getData = () => {
  const params = {
    deviceId: props.deviceId,
    startTime: '2023-05-01T00:00:00',
    endTime: '2023-05-01T00:00:00',
  }
  getDustDataAll(params).then((res) => {
    if (res.code == 200) {
      const tsp = []
      const pm10 = []
      const pm25 = []
      const time = []
      res.data.forEach((item) => {
        tsp.push(item.tsp)
        pm10.push(item.pm10)
        pm25.push(item.pm25)
        time.push(item.recordTime.substring(11, 16))
      })
      option.xAxis[0].data = time
      option.series[0].data = tsp
      option.series[1].data = pm10
      option.series[2].data = pm25
      myChart.setOption(option)
    }
  })
}

// 时间改变
const changeGetData = (index) => {
  state.loading = true
  changeBtn.value = index
  const choiceDate = btnList.value[index]
  let params = {
    sensorId: deviceId.value,
    localTime: getNowLocalDateTime(),
  }
  if (deviceType.value == '01') {
    // 物候相机
    getDeviceInfo(choiceDate.cameraUrl, params).then((res) => {
      if (res.code == 200) {
      }
    })
  } else if (deviceType.value == '02') {
    // 气象站数据
    getDeviceInfo(choiceDate.weatherUrl, params).then((res) => {
      if (res.code == 200) {
        weatherCondition.forEach((dust) => {
          dust.dataList = []
        })
        const time = []
        res.data.forEach((item) => {
          weatherCondition[0].dataList.push(item.airTemperature)
          weatherCondition[1].dataList.push(item.airHumidity)
          weatherCondition[2].dataList.push(item.pressure)
          weatherCondition[3].dataList.push(item.uvIndex)
          weatherCondition[4].dataList.push(item.windDirection)
          weatherCondition[5].dataList.push(item.windSpeed)
          weatherCondition[6].dataList.push(item.solarRadiation)
          weatherCondition[7].dataList.push(item.dailyEvaporation)
          weatherCondition[8].dataList.push(item.rainfall)
          weatherCondition[9].dataList.push(item.soilVwc1)
          weatherCondition[10].dataList.push(item.soilTemperature1)
          weatherCondition[11].dataList.push(item.soilEC1)
          weatherCondition[12].dataList.push(item.soilVwc2)
          weatherCondition[13].dataList.push(item.soilTemperature2)
          weatherCondition[14].dataList.push(item.soilEC2)
          time.push(item.dataTime)
        })
        option.xAxis[0].data = time
        changeCondition(weatherValue.value)
      }
    })
  } else if (deviceType.value == '03') {
    // 粉尘监测仪数据
    getDeviceInfo(choiceDate.dustUrl, params).then((res) => {
      if (res.code == 200) {
        dustCondition.forEach((dust) => {
          dust.dataList = []
        })
        const time = []
        res.data.forEach((item) => {
          dustCondition[0].dataList.push(item.windPower)
          dustCondition[1].dataList.push(item.windSpeed)
          dustCondition[2].dataList.push(item.temperature)
          dustCondition[3].dataList.push(item.humidity)
          dustCondition[4].dataList.push(item.illumination)
          dustCondition[5].dataList.push(item.atmos)
          dustCondition[6].dataList.push(item.pm10)
          dustCondition[7].dataList.push(item.pm25)
          dustCondition[8].dataList.push(item.tsp)
          time.push(item.dataTime)
        })
        option.xAxis[0].data = time
        changeCondition(dustValue.value)
      }
    })
  }
}

// 展示条件改变
const changeCondition = (index) => {
  if (deviceType.value == '01') {
    // 物候相机
  } else if (deviceType.value == '02') {
    // 气象站数据
    option.series[0].name = weatherCondition[index].label
    option.series[0].data = weatherCondition[index].dataList
    option.yAxis[0].name = '单位：' + weatherCondition[index].unit
    option.legend.data = [weatherCondition[index].label]
  } else if (deviceType.value == '03') {
    // 粉尘监测仪数据
    option.series[0].name = dustCondition[index].label
    option.series[0].data = dustCondition[index].dataList
    option.yAxis[0].name = '单位：' + dustCondition[index].unit
    option.legend.data = [dustCondition[index].label]
  }
  myChart.setOption(option)
  state.loading = false
}

//更新数据
const updateChart = (device) => {
  deviceName.value = device.sensorName
  deviceType.value = device.sensorType
  deviceId.value = device.sensorInterfaceId
  dustValue.value = 0
  weatherValue.value = 0
  if (intervalFun) {
    clearInterval(intervalFun)
  }
  changeGetData(0)
  changeRealTime()
}

// 实时变化
function changeRealTime() {
  intervalFun = setInterval(() => {
    if (deviceType.value == '01') {
      // 物候相机
    } else if (deviceType.value == '02') {
      // 气象
      if (weatherValue.value + 1 == weatherCondition.length) {
        weatherValue.value = 0
      } else {
        weatherValue.value++
      }
    } else {
      // 粉尘
      if (dustValue.value + 1 == dustCondition.length) {
        dustValue.value = 0
      } else {
        dustValue.value++
      }
    }

    changeGetData(changeBtn.value)
  }, 20000)
}

defineExpose({ updateChart })
</script>

<style lang="less" scoped>
.chart {
  flex: 2;
  margin-top: 10px;
  .chart-content {
    box-sizing: border-box;
    width: 380px;
    height: 240px;
    padding: 8px 8px 0px 8px;

    .btn-div {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;

      .btn-group {
        display: flex;
        align-items: center;
      }

      .btn {
        margin-right: 10px;
        width: 50px;
        height: 30px;
        line-height: 30px;
        font-family: 'PangMen';
        font-size: 20px;
        text-align: center;
        cursor: pointer;
        position: relative;
        transition: all 0.3s ease;
        background-size: 100% 100%;
      }

      .btn-bg {
        color: rgba(255, 255, 255, 0.8);
        background-image: url('@/assets/images/bi/bg-btn2.png');
        background-size: 100% 100%;

        &:hover {
          color: #fff;
          filter: brightness(1.2);
        }
      }

      .btn-bg-choice {
        color: #fff;
        background-image: url('@/assets/images/bi/bg-btn3.png');
        background-size: 100% 100%;
        position: relative;

        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, #00d2ff, #3a7bd5);
        }
      }

      .el-select {
        width: 120px;

        :deep(.el-input__wrapper) {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: none;
          border-radius: 4px;
          transition: all 0.3s ease;

          &:hover {
            background: rgba(255, 255, 255, 0.1);
            border-color: rgba(0, 210, 255, 0.3);
          }

          &.is-focus {
            background: rgba(255, 255, 255, 0.1);
            border-color: rgba(0, 210, 255, 0.5);
            box-shadow: 0 0 10px rgba(0, 210, 255, 0.2);
          }
        }

        :deep(.el-input__inner) {
          color: #fff;
          font-family: 'PangMen';
          font-size: 16px;
        }

        :deep(.el-select__caret) {
          color: rgba(255, 255, 255, 0.6);
        }
      }
    }

    .chart-div {
      flex: 1;
      width: 100%;
      position: relative;
      height: calc(100% - 70px);

      .historyChart {
        width: 370px;
        height: 100%;
        position: absolute;
        left: 0px;
        bottom: 0px;
      }
    }
  }
}
</style>
