closeLayew
<template>
  <div class="module">
    <div class="homepage-left">
      <!-- 矿山概况 -->
      <MineOverview @changeMine="changeMine"></MineOverview>
      <!-- 物联网实时数据 -->
      <IotRealTimeData ref="iotRealTimeDataRef"></IotRealTimeData>
      <!-- 历史时序 -->
      <HistoricalTimeline ref="historicalTimelineRef"></HistoricalTimeline>
      <!-- 检测概况 -->
      <!-- <TestingOverview></TestingOverview> -->
    </div>
    <div class="homepage-middle">
      <div class="legend">
        <TiffColorBlock
          ref="tiffColorDialogRef"
          v-if="colorBarVisble"
          @change="onColorsChange"
          @colorClose="onColorClose"></TiffColorBlock>
      </div>
      <Instrument
        @changeBtnParent="handleCommand"
        @showOrhideIot="showOrhideIot"
        @init="initCamera"></Instrument>
      <div class="bottom-change-div" v-show="showList">
        <div class="photo-div" v-show="btnId == 0">
          <div class="filter-div">
            <el-cascader
              v-model="satelliteTypes"
              :options="cascaderOptions"
              style="background-color: #304156; border-radius: 5px"
              :props="props"
              clearable
              @change="filterSatellite" />
          </div>
          <div
            v-for="(item, index) in satelliteDataList"
            :key="item.satelliteId"
            :style="{
              borderColor:
                activeSatelliteId == item.satelliteId ? 'orange' : '#409eff',
              color: activeSatelliteId == item.satelliteId ? 'orange' : '',
            }"
            @click="addWms(item, index, item.callBackStatus)"
            class="satellite-time">
            <div>{{ item.satelliteType }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.productName }}</div>
            <div
              class="close-btn"
              v-if="activeSatelliteId == item.satelliteId"
              @click.stop="closeLayer">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
            <!-- 遮罩层 -->
            <div
              v-if="item.callBackStatus !== 1"
              class="mask"
              :style="{
                color:
                  item.callBackStatus == 2
                    ? 'rgba(255, 0, 0, 0.5)'
                    : 'rgba(0, 255, 0, 0.5)',
              }">
              <span class="mask-status">{{
                getCallbackStatus(item.callBackStatus)
              }}</span>
            </div>
          </div>
        </div>
        <div class="photo-div" v-show="btnId == 1">
          <div
            v-for="(item, index) in uavModelList"
            :key="item.minioFileName"
            :style="{
              borderColor:
                active3DModelId == item.minioFileName ? 'orange' : '#409eff',
              color: active3DModelId == item.minioFileName ? 'orange' : '',
            }"
            @click="add3Dtiles(item, index)"
            class="satellite-time">
            <div>三维模型</div>
            <div>{{ item.uavTime }}</div>
            <div>{{ item.uavName }}</div>
            <div
              class="close-btn"
              v-if="active3DModelId == item.minioFileName"
              @click.stop="closeLayer">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
        <div class="photo-div" v-show="btnId == 4">
          <div
            v-for="(item, index) in landList"
            :key="item.imagePath"
            :style="{
              borderColor:
                activeLandUseId == item.imagePath ? 'orange' : '#409eff',
              color: activeLandUseId == item.imagePath ? 'orange' : '',
            }"
            @click="addEcological(item, index)"
            class="satellite-time">
            <div>{{ item.dataName }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.dataAutomaticName }}</div>
            <div
              class="close-btn"
              v-if="activeLandUseId == item.imagePath"
              @click.stop="closeEcological">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
      </div>
      <div class="bottom-btn-div">
        <div
          v-for="(btn, index) in btnList"
          :key="index"
          @click="bottomChangeBtn(btn.id)"
          :class="btn.show ? 'choiceBg' : 'bg'">
          <img :src="btn.iconUrl" width="30px" />&nbsp;
          <div>{{ btn.name }}</div>
        </div>
      </div>
    </div>
    <div class="homepage-right">
      <!-- 物联设备概况 -->
      <!-- <DeviceOverview ref="deviceOverviewRef"></DeviceOverview> -->
      <!-- 生态退化预警信息 -->
      <DegradeWarning
        @changeAlarm="addAlarmRange"
        @clearAlarm="clearAlarmRange"></DegradeWarning>
      <!-- 生态修复工程方案 -->
      <RepairPlan></RepairPlan>
    </div>
  </div>
</template>

<script setup>
import * as mars3d from 'mars3d'
import * as Cesium from 'mars3d-cesium'
import {
  onMounted,
  computed,
  ref,
  onBeforeUnmount,
  onActivated,
  onDeactivated,
  getCurrentInstance,
  nextTick,
} from 'vue'
import { dayjs } from 'element-plus'
import { emitter } from '@/utils/events'
import mapUtil from './utils/map'
import {
  getDeviceAllById,
  getCameraInfo,
  getWeatherInfo,
  getDustInfo,
  getSatelliteDataList,
  getWMSUrl,
  getUav3DtilesList,
  get3DtilesUrl,
  getRgbTilesMetadata,
} from '@/api/home/index'
import { getBeforeDateRange, dataTimeToLocalDateTime } from '@/utils'
import {
  ecologicalQuery,
  getTif2HeatMap,
  getTifClassfi,
} from '@/api/home/data-manage.js'
// 矿山概况
import MineOverview from './components/mineOverview.vue'
// 历史时序
import HistoricalTimeline from './components/historicalTimeline.vue'
// 物联网实时数据
import IotRealTimeData from './components/iotRealTimeData.vue'
// 测量功能
import Instrument from './components/Instrument.vue'
// 物联网设备概况
import DeviceOverview from './components/deviceOverview.vue'
// 生态退化预警信息
import DegradeWarning from './components/degradeWarning.vue'
// 生态修复工程方案
import RepairPlan from './components/repairPlan.vue'
// 选择色带
import TiffColorBlock from '../data-cube/components/tiffColorBlock.vue'
import { truncate } from 'lodash'
import { fileDict } from '@/utils/options'
import { jsx } from 'vue/jsx-runtime'
import { color } from 'echarts'

const { proxy } = getCurrentInstance()
const props = { emitPath: true, value: 'label' }
const cascaderOptions = computed(() => {
  return fileDict['0']
})
const satelliteTypes = ref('')
const iotRealTimeDataRef = ref(null)
const historicalTimelineRef = ref(null)
const showList = ref(false)
const mineData = ref({})
// 卫星正射
const satelliteDataList = ref([])
// 无人机三维模型
const uavModelList = ref([])
// 土地利用类型
const landList = ref([])
// 色带控制
const colorBarVisble = ref(false)
const filePath = ref('')
// 使用唯一标识符而不是索引来标识活跃状态
const activeSatelliteId = ref(null)
const active3DModelId = ref(null)
const activeLandUseId = ref(null)
// const modelIndex = ref(1)
const btnList = ref([
  {
    id: 0,
    name: '卫星数据',
    value: 0,
    iconUrl: '/img/bi/satellite-icon.png',
    show: false,
  },
  {
    id: 1,
    name: '倾斜模型',
    value: 0,
    iconUrl: '/img/bi/uav-icon.png',
    show: false,
  },
  {
    id: 2,
    name: '生态质量',
    value: 0,
    iconUrl: '/img/bi/stzl.png',
    show: false,
  },
  {
    id: 3,
    name: '剥采排覆',
    value: 1,
    iconUrl: '/img/bi/bcpf.png',
    show: false,
  },
  {
    id: 4,
    name: '土地利用',
    value: 2,
    iconUrl: '/img/bi/tdly.png',
    show: false,
  },
])
const btnId = ref(null)
let wex = new Map([
  ['000101', 'NH'],
  ['000102', 'ZH1'],
  ['000103', 'WH1'],
  ['000104', 'JL1'],
  ['000105', 'JL1MSI'],
  ['000106', 'GF1'],
  ['000107', 'GF2'],
  ['000108', 'GF3'],
  ['000109', 'GF4'],
  ['000110', 'GF5'],
  ['000111', 'GF6'],
  ['000112', 'GF7'],
  ['000113', 'sentinel1'],
  ['000114', 'sentinel2'],
  ['000115', 'landsat5'],
  ['000116', 'landsat7'],
  ['000117', 'landsat8'],
  ['000118', 'landsat9'],
  ['000201', 'Multi'],
  ['000202', 'Hyper'],
])

let mapInstance, map3dUtil, measure
// 监听地图是否加载完毕
emitter.once('mapOnload', (map) => {
  console.log('Index地球加载了')
  mapInstance = map
  map3dUtil = new mapUtil(mapInstance)
  measure = new mars3d.thing.Measure({
    label: {
      color: '#ffffff',
      font_family: '楷体',
      font_size: 20,
      background: false,
    },
    isAutoEditing: false, // 关闭编辑功能（放置卡顿）
  })
  mapInstance.addThing(measure)
  // map3dUtil.add3Dtiles('http://10.100.255.37:80/store/uav/8810add72da3ae4c996c025d601fae66/tileset.json')
  initCamera()
})

onActivated(() => {
  console.log('组件被激活')
  if (mapInstance) {
    initCamera()
  }
  nextTick(() => {
    showOrhideIot(true)
  })
})

onDeactivated(() => {
  // 在这里清除本页面地图中的的加载内容
  console.log('组件被停用')
  closeLayer()
  clearAlarmRange()
  showOrhideIot(false)
})

onMounted(() => {
  const scrollContainer = document.querySelector('.photo-div')
  scrollContainer.addEventListener('wheel', (event) => {
    // 阻止默认的垂直滚动行为
    event.preventDefault()
    // 计算水平滚动的距离
    const scrollAmount = event.deltaY // deltaY 表示垂直滚动的距离
    // 调整水平滚动位置
    scrollContainer.scrollLeft += scrollAmount
  })
})

// 初始化视角
function initCamera() {
  mapInstance.setCameraView({
    lat: 39.633711,
    lng: 111.19269,
    alt: 24360.5,
    heading: 25,
    pitch: -63,
  })
  // map3dUtil.initGoHome();
}

// 矿山改变后，模型，矿边界，传感器改变
const changeMine = (mineInfo) => {
  mineData.value = mineInfo
  map3dUtil.clearDrawLayer()
  localStorage.setItem('mineId', mineInfo.mineId)
  localStorage.setItem('boundary', mineInfo.boundaryPolygon)
  const boundaryPolygonStr = JSON.parse(mineInfo.boundaryPolygon)
  map3dUtil.addMineBoundary(boundaryPolygonStr.coordinates)
  getDeviceAllById({ mineId: mineInfo.mineId }).then((res) => {
    if (res.code == 200) {
      map3dUtil.addDevicePoints(res.data, clickDeviceCallBack)
      const list = [
        { type: '01', onlineNum: 0, offNum: 0 },
        { type: '02', onlineNum: 0, offNum: 0 },
        { type: '03', onlineNum: 0, offNum: 0 },
      ]
      res.data.forEach((item) => {
        if (item.sensorType == '01') {
          // 物候相机
          if (item.runningStatus == 0) {
            list[0].onlineNum++
          } else {
            list[0].offNum++
          }
        } else if (item.sensorType == '02') {
          // 气象站
          if (item.runningStatus == 0) {
            list[1].onlineNum++
          } else {
            list[1].offNum++
          }
        } else {
          // 粉尘监测仪
          if (item.runningStatus == 0) {
            list[2].onlineNum++
          } else {
            list[2].offNum++
          }
        }
      })
      iotRealTimeDataRef.value.updateData(list)
      historicalTimelineRef.value.updateChart(res.data[0])
    }
  })
}

// 加载设备的回调函数
const clickDeviceCallBack = (e, showPopup) => {
  if (showPopup) {
    const deviceInfo = e.graphic.options.attr
    console.log(deviceInfo)
    const list = getBeforeDateRange(1)
    let params = {
      sensorId: deviceInfo.sensorInterfaceId,
      startTime: dataTimeToLocalDateTime(list[0]),
      endTime: dataTimeToLocalDateTime(list[1]),
    }
    if (deviceInfo.sensorType == '01') {
      // 物候相机
      getCameraInfo(params).then((res) => {
        if (res.code == 200) {
        }
      })
    } else if (deviceInfo.sensorType == '02') {
      // 气象站数据
      getWeatherInfo(params).then((res) => {
        if (res.code == 200) {
          let info = res.data[0]
          // console.log("ceshi==",deviceInfo)
          deviceInfo.runName = deviceInfo.runningStatus == 0 ? '正常' : '断开'
          const html = `<div class='model-div'>
                            <div class='model-title'>${deviceInfo.sensorName}<span class="model-remark">（${deviceInfo.runName}）</span></div>
                            <div class='model-divider'></div>
                            <div class="model-child-title">
                              <div class="model-child-icon">
                                <img src="img/icon/yubaofenxi.png" />
                              </div>
                              <div>&nbsp;基础信息</div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>设备编号</div>
                                <div class="model-content1-value">${deviceInfo.sensorInterfaceId}</div>
                              </div>
                              <div>
                                <div>坐标系编号</div>
                                <div class="model-content1-value">${deviceInfo.epsgCode}</div>
                              </div>
                            </div>
                            <div class="model-child-title" style="margin-top:10px">
                              <div class="model-child-icon">
                                <img src="img/icon/weizhi.png" />
                              </div>
                              <div>&nbsp;站点位置</div>
                            </div>
                            <div class="model-content"><span>经度：</span>${deviceInfo.longitude} <span> / 纬度：</span>${deviceInfo.latitude} <span> / </div>
                            <div class="model-content"><span>高程：</span>${deviceInfo.height}</div>
                            <div class="model-child-title" style="margin-top:5px">
                              <div class="model-child-icon">
                                <img src="img/icon/shishishuju.png" />
                              </div>
                              <div>&nbsp;实时数据</div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>空气温度</div>
                                <div class="model-content1-value">${info.airTemperature}℃</div>
                              </div>
                              <div>
                                <div>空气湿度</div>
                                <div class="model-content1-value">${info.airHumidity}%</div>
                              </div>
                              <div>
                                <div>紫外指数</div>
                                <div class="model-content1-value">${info.uvIndex}UV index</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>气压</div>
                                <div class="model-content1-value">${info.pressure}hpa</div>
                              </div>
                              <div>
                                <div>风向</div>
                                <div class="model-content1-value">${info.windDirection}度</div>
                              </div>
                              <div>
                                <div>风速</div>
                                <div class="model-content1-value">${info.windSpeed}m/s</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>太阳辐射</div>
                                <div class="model-content1-value">${info.solarRadiation}W/m2</div>
                              </div>
                              <div>
                                <div>日蒸发</div>
                                <div class="model-content1-value">${info.dailyEvaporation}mm</div>
                              </div>
                              <div>
                                <div>雨量</div>
                                <div class="model-content1-value">${info.rainfall}mm</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>土壤VWC1</div>
                                <div class="model-content1-value">${info.soilVwc1}m3/m3</div>
                              </div>
                              <div>
                                <div>土壤温度1</div>
                                <div class="model-content1-value">${info.soilTemperature1}℃</div>
                              </div>
                              <div>
                                <div>土壤EC1</div>
                                <div class="model-content1-value">${info.soilEC1}ds/m</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>土壤VWC2</div>
                                <div class="model-content1-value">${info.soilVwc2}m3/m3</div>
                              </div>
                              <div>
                                <div>土壤温度2</div>
                                <div class="model-content1-value">${info.soilTemperature2}℃</div>
                              </div>
                              <div>
                                <div>土壤EC2</div>
                                <div class="model-content1-value">${info.soilEC2}ds/m</div>
                              </div>
                            </div>
                        </div>`
          e.graphic.bindPopup(html).openPopup()
        }
      })
    } else if (deviceInfo.sensorType == '03') {
      // 粉尘监测仪数据
      getDustInfo(params).then((res) => {
        if (res.code == 200) {
          let info = res.data[0]
          deviceInfo.longitude = deviceInfo.longitude.toFixed(6)
          deviceInfo.latitude = deviceInfo.latitude.toFixed(6)
          deviceInfo.runName = deviceInfo.runningStatus == 0 ? '正常' : '断开'
          info.temperature = info.temperature.toFixed(2)
          info.windSpeed = info.windSpeed.toFixed(2)
          info.atmos = info.atmos.toFixed(2)
          info.humidity = info.humidity.toFixed(2)
          const html = `<div class='model-div'>
                            <div class='model-title'>${deviceInfo.sensorName}<span class="model-remark">（${deviceInfo.runName}）</span></div>
                            <div class='model-divider'></div>
                            <div class="model-child-title">
                              <div class="model-child-icon">
                                <img src="img/icon/yubaofenxi.png" />
                              </div>
                              <div>&nbsp;基础信息</div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>设备编号</div>
                                <div class="model-content1-value">${deviceInfo.sensorInterfaceId}</div>
                              </div>
                              <div>
                                <div>坐标系编号</div>
                                <div class="model-content1-value">${deviceInfo.epsgCode}</div>
                              </div>
                            </div>
                            <div class="model-child-title" style="margin-top:10px">
                              <div class="model-child-icon">
                                <img src="img/icon/weizhi.png" />
                              </div>
                              <div>&nbsp;站点位置</div>
                            </div>
                            <div class="model-content"><span>经度：</span>${deviceInfo.longitude} <span> / 纬度：</span>${deviceInfo.latitude} <span> / </div>
                            <div class="model-content"><span>高程：</span>${deviceInfo.height}</div>
                            <div class="model-child-title" style="margin-top:5px">
                              <div class="model-child-icon">
                                <img src="img/icon/shishishuju.png" />
                              </div>
                              <div>&nbsp;实时数据</div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>风力</div>
                                <div class="model-content1-value">${info.windPower}级</div>
                              </div>
                              <div>
                                <div>风速</div>
                                <div class="model-content1-value">${info.windSpeed}m/s</div>
                              </div>
                              <div>
                                <div>风向</div>
                                <div class="model-content1-value">${info.windDirection}</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>温度</div>
                                <div class="model-content1-value">${info.temperature}℃</div>
                              </div>
                              <div>
                                <div>湿度</div>
                                <div class="model-content1-value">${info.humidity}%RH</div>
                              </div>
                              <div>
                                <div>大气压</div>
                                <div class="model-content1-value">${info.atmos}Kpa</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>光照</div>
                                <div class="model-content1-value">${info.illumination}lux</div>
                              </div>
                              <div>
                                <div>PM10</div>
                                <div class="model-content1-value">${info.pm10}ug/m³</div>
                              </div>
                              <div>
                                <div>PM2.5</div>
                                <div class="model-content1-value">${info.pm25}ug/m³</div>
                              </div>
                            </div>
                            <div class="model-content1">
                              <div>
                                <div>TSP</div>
                                <div class="model-content1-value">${info.tsp}ug/m³</div>
                              </div>
                            </div>
                        </div>`
          e.graphic.bindPopup(html).openPopup()
        }
      })
    }
  }
  historicalTimelineRef.value.updateChart(e.graphic.options.attr)
}

// 显示隐藏iot
function showOrhideIot(value) {
  if (map3dUtil) {
    map3dUtil.showOrHideDevices(value)
  }
}

// 回调状态
function getCallbackStatus(status) {
  switch (status) {
    case 0:
      return '算法处理中'
    case 1:
      return '算法处理完成'
    case 2:
      return '算法处理异常'
    default:
      return ''
  }
}
// 切换加载图
function bottomChangeBtn(id) {
  closeLayer()
  btnId.value = id
  btnList.value[id].show = !btnList.value[id].show
  if (btnList.value[id].show) {
    btnList.value.forEach((item) => {
      if (item.id != id) {
        item.show = false
      }
    })
  }
  showList.value = btnList.value[id].show
  if (btnId.value == 0 && !showList.value) {
    // 如果卫星图层关闭，请清除正射影像
    map3dUtil.clearWms()
  }
  if (btnId.value == 1 && !showList.value) {
    // 如果倾斜模型图层关闭，请清除倾斜模型
    map3dUtil.clear3Dtiles()
  }
  // console.log("showList.value",showList.value)
  satelliteDataList.value = []
  switch (id) {
    // 卫星数据
    case 0:
      if (btnList.value[id].show) {
        // 调用filterSatellite函数统一处理卫星数据获取，避免重复调用
        filterSatellite()
      }
      break
    // 倾斜模型
    case 1:
      if (btnList.value[id].show) {
        const params = {
          mineId: mineData.value.mineId,
          dataType: '0206',
        }
        getUav3DtilesList(params).then((res) => {
          if (res.code == 200) {
            res.data.forEach((item) => {
              const datestr = dayjs(item.dataTime).format('YYYYMMDD')
              item.label = `UAV_3dtiles_${datestr}`
            })
            uavModelList.value = res.data
          }
        })
      }
      break
    // 生态质量
    case 2:
      break
    // 剥采排覆
    case 3:
      // map3dUtil.showOrHideDevices(rightBtnList.value[id].status)
      break
    // 土地利用
    case 4:
      // const params = {
      //   mineId: mineData.value.mineId,
      //   dataCode: '0505',
      // }
      // ecologicalQuery(params).then((res) => {
      //   if (res.code == 200) {
      //     landList.value = res.data
      //   }
      // })
      break
    default:
      break
  }
}

// 查找对应type的卫星
function findProductTypeByPath(path, options) {
  if (!path || path.length === 0) return null

  let currentLevel = options
  let result = null

  for (let i = 0; i < path.length; i++) {
    const key = path[i]
    const item = currentLevel.find((opt) => opt.label === key)
    if (!item) break
    if (i === path.length - 1) {
      // 最后一级，取它的 type
      result = item.type
    } else if (item.children) {
      currentLevel = item.children
    } else {
      break
    }
  }
  return result
}
// 获取卫星数据
function selectSatelliteData(type) {
  let params = {}
  if (type) {
    params = {
      mineId: localStorage.getItem('mineId'),
      productType: type ? `00${type}` : '',
    }
  } else {
    params = {
      mineId: localStorage.getItem('mineId'),
      satelliteType: '',
    }
  }
  getSatelliteDataList(params).then((res) => {
    if (res.code == 200) {
      satelliteDataList.value = []
      res.data.forEach((item) => {
        const datestr = dayjs(item.dataTime).format('YYYYMMDD')
        item.label = `${wex.get(item.productType)}_${datestr}`
      })
      satelliteDataList.value = res.data.sort((a, b) => {
        return new Date(b.dataTime) - new Date(a.dataTime)
      })
    }
  })
}

function filterSatellite() {
  const productType = findProductTypeByPath(
    satelliteTypes.value,
    cascaderOptions.value,
  )
  selectSatelliteData(productType)
}

// 加载预警范围
function addAlarmRange(data) {
  map3dUtil.addAlarmRange(data)
}

// 清除预警范围
function clearAlarmRange() {
  map3dUtil.clearAlarmRange()
}

// 测量工具
function handleCommand(command) {
  switch (command) {
    case '清除结果':
      measure.clear()
      break
    case '空间距离':
      measure.distance({
        showAddText: true,
      })
      break
    case '贴地距离':
      measure.distanceSurface({
        showAddText: true,
        exact: false, // 是否进行精确计算， 传false时是否快速概略计算方式，该方式计算精度较低，但计算速度快，仅能计算在当前视域内坐标的高度
      })
      break
    case '水平面积':
      measure.area()
      break
    case '贴地面积':
      measure.areaSurface({
        style: {
          color: '#ffff00',
        },
        splitNum: 10, // step插值分割的个数
        exact: false, // 是否进行精确计算， 传false时是否快速概略计算方式，该方式计算精度较低，但计算速度快，仅能计算在当前视域内坐标的高度
      })
      break
    case '坐标测量':
      measure.point()
      break
    case '三角测量':
      measure.heightTriangle()
      break
    default:
      break
  }
}

// 获取wms链接并加载
async function addWms(data, index, callBackStatus) {
  if (callBackStatus !== 1) return
  console.log('data===', data)
  proxy.$modal.loading('请稍后...')

  try {
    const params = {
      minioObjectName: data.minioFileName.split('.')[0],
    }
    const res = await getRgbTilesMetadata(params)
    console.log('rgb融合切片', res.data)

    const { proj, maxzoom, minzoom, tilesize, tiletrans, bounds, contentType } =
      res.data

    // 构建正确的 TMS URL
    const metaUrl = `https://www.cumthuance.top:444/rgb-fusion-slices/${data.minioFileName.replace(
      '.tif',
      '',
    )}`

    // 使用 Mars3D 的 TileLayer 而不是 XyzLayer
    const tileLayer = new mars3d.layer.XyzLayer({
      id: 'rgbTmsLayer',
      name: 'RGB融合切片',
      url: `${metaUrl}/{z}/{x}/{y}.png`,
      minimumLevel: minzoom,
      maximumLevel: maxzoom,
      tileWidth: tilesize,
      tileHeight: tilesize,
      rectangle: {
        xmin: bounds.west,
        xmax: bounds.east,
        ymin: bounds.south,
        ymax: bounds.north,
      },
      crs: 'EPSG:4326',
      tms: tiletrans === 'tms', // 启用 TMS 模式
      flyTo: true,
    })

    const oldLayer = mapInstance.getLayerById('rgbTmsLayer')
    if (oldLayer) {
      mapInstance.removeLayer(oldLayer)
    }

    // 添加到图层组
    mapInstance.addLayer(tileLayer)

    tileLayer.readyPromise
      .then(() => {
        proxy.$modal.closeLoading()
        // rgbBarVisible.value = true
        console.log('RGB融合切片加载成功')
        // 使用卫星数据的唯一标识符而不是索引
        activeSatelliteId.value = data.satelliteId
      })
      .catch((error) => {
        console.error('图层加载失败:', error)
        proxy.$modal.closeLoading()
      })
  } catch (error) {
    console.error(error)
    proxy.$modal.closeLoading()
  }
  // getWMSUrl({
  //   minioBucket: data.minioBucketName,
  //   fileName: data.minioFileName,
  // })
  //   .then((res) => {
  //     if (res.code == 200) {
  //       colorIndex.value = index
  //       map3dUtil.addWms(res.layer, res.url)
  //     }
  //   })
  //   .finally(() => {
  //     proxy.$modal.closeLoading()
  //   })
}

// 获取三维模型链接并加载
function add3Dtiles(data, index) {
  proxy.$modal.loading('请稍后...')
  console.log(data)
  get3DtilesUrl({ minioFileName: data.minioFileName })
    .then((res) => {
      if (res.code == 200) {
        active3DModelId.value = data.minioFileName
        if (!res.data) throw new Error('服务地址未找到')
        if (res.data.lastIndexOf('.json') < 0) throw new Error('服务地址错误')
        map3dUtil.add3Dtiles(res.data)
      }
    })
    .finally(() => {
      proxy.$modal.closeLoading()
    })
}

// 清除layer数据
function closeLayer() {
  activeSatelliteId.value = null
  if (map3dUtil) {
    map3dUtil.clearWms()
    map3dUtil.clear3Dtiles()
    const oldLayer = mapInstance.getLayerById('rgbTmsLayer')
    if (oldLayer) {
      mapInstance.removeLayer(oldLayer)
    }
  }
}

// 加载生态参量
function addEcological(item, index) {
  filePath.value = item.imagePath
  activeLandUseId.value = item.imagePath
  proxy.$modal.loading('请稍后...')
  const formData = new FormData()
  formData.append('fileUrls', item.imagePath)
  formData.append('action', 'getTifClassfi')
  getTifClassfi(formData).then((res) => {
    colorBarVisble.value = true
    nextTick(() => {
      proxy.$refs['tiffColorDialogRef'].renderColors({
        ...res.data,
        type: '0505',
      })
    })
  })
}

// 色带改变
function onColorsChange(cloortable) {
  console.log(cloortable)
  // const formData = new FormData()
  // formData.append('fileUrl', filePath.value)
  // formData.append('action', 'tif2HeatMap')
  // formData.append('cloortable', JSON.stringify(cloortable))
  const params = {
    minioBucket: tifDataList.value[0].bucketName,
    minioObject: tifDataList.value[0].fileName.replace(/:/g, '-'),
    colorTable: cloortable.map((item) => {
      return {
        color: item.color,
        value: item.value,
      }
    }),
  }
  getTif2HeatMap(params)
    .then((res) => {
      if (res.data && res.code == 200) {
        map3dUtil.addEcologicalData(res.data, callbackSuccess)
      }
    })
    .finally(() => {
      proxy.$modal.closeLoading()
    })
}

function callbackSuccess() {
  proxy.$modal.closeLoading()
}

// 关闭生态演练
function closeEcological() {
  map3dUtil.clearEcological()
  activeLandUseId.value = null
  colorBarVisble.value = false
  // chartShow.value = false
}

// 关闭渲染图例
function onColorClose() {
  colorBarVisble.value = false
}
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px;
  .homepage-left {
    width: 380px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .homepage-middle {
    flex: 1;
    position: relative;
    .bottom-change-div {
      position: absolute;
      bottom: 100px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 120px;
      .photo-div {
        width: 86%;
        height: 120px;
        background-image: url('@/assets/images/ecology/bottomBg.png');
        background-size: 100% 100%;
        box-sizing: border-box;
        border-radius: 4px;
        border: 1px dashed #00d361;
        display: flex;
        align-items: center;
        overflow-x: auto;
        pointer-events: auto;
        .satellite-time {
          width: 200px;
          height: 100px;
          margin: 5px 10px;
          border: 2px solid #409eff;
          background-image: url('@/assets/images/bi/tif.png');
          background-size: 100% 100%;
          flex-shrink: 0;
          cursor: pointer;
          position: relative;
          .close-btn {
            position: absolute;
            right: 5px;
            top: 5px;
            color: #fff;
            height: 20px;
            width: 50px;
            font-family: PangMen;
            font-size: 16px;
            display: flex;
            align-items: center;
            &:hover {
              color: #00d361;
            }
            &:active {
              scale: 0.9;
            }
          }
          > div {
            width: 100%;
            height: 30px;
            line-height: 30px;
          }
          > div:nth-child(1) {
            padding-left: 10px;
            box-sizing: border-box;
            font-weight: 600;
          }
          > div:nth-child(2) {
            text-align: center;
            font-weight: 600;
          }
          > div:nth-child(3) {
            text-align: center;
            white-space: nowrap; /* 不换行 */
            overflow: hidden; /* 隐藏超出的内容 */
            text-overflow: ellipsis; /* 用省略号表示被隐藏的部分 */
            padding: 0px 5px;
            box-sizing: border-box;
          }
          > div:nth-child(4) {
            text-align: center;
            font-weight: 600;
          }

          .mask {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.436);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            font-weight: bold;
            border-radius: 4px;
            z-index: 9999;
            user-select: none;
            .mask-status {
              animation: pulse 1.5s infinite;
            }
          }
          @keyframes pulse {
            0%,
            100% {
              opacity: 1;
            }
            50% {
              opacity: 0.8;
            }
          }
        }
      }
      .filter-div {
        position: absolute;
        height: 40px;
        width: 200px;
        top: -40px;
        right: 7%;
      }
    }
    .bottom-btn-div {
      position: absolute;
      bottom: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      .choiceBg {
        background-image: url('@/assets/images/bi/bg-btn1.png');
        background-size: 100% 100%;
        color: #04c47d;
      }
      .bg {
        background-image: url('@/assets/images/bi/bg-btn.png');
        background-size: 100% 100%;
        color: #fff;
      }
      > div {
        width: 150px;
        height: 46px;
        line-height: 46px;
        margin: 0px 20px;
        font-family: PangMen;
        text-align: center;
        font-size: 20px;
        cursor: pointer;
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      > div:active {
        scale: 0.9;
      }
    }
    .legend {
      position: absolute;
      top: 0px;
      right: 0px;
      width: 330px;
      z-index: 10;
      pointer-events: auto;
    }
  }
  .homepage-right {
    width: 380px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}
</style>
<style lang="less">
.model-div {
  width: 300px;
  height: 430px;
  margin-left: 8px;
  .model-content1-value {
    margin-top: 2px;
    font-size: 12px;
    color: #edf7ff;
    font-family: 'none';
  }
  .model-title {
    font-family: PangMen;
    color: #fff;
    font-size: 18px;
    font-style: normal;
    font-weight: 500;
    // line-height: 40px;
    background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
    -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
    -webkit-text-fill-color: transparent; /*给文字设置成透明*/
    .model-remark {
      font-size: 14px;
      color: #00ff01;
      -webkit-text-fill-color: #00ff01; /*给文字设置成透明*/
    }
  }
  .model-divider {
    width: 97%;
    height: 1px;
    background-color: #edf7ff;
    margin: 10px 0px;
  }
  .model-child-title {
    display: flex;
    align-items: center;
    font-family: PangMen;
    color: #fff;
    font-size: 18px;
    font-style: normal;
    font-weight: 500;
    // line-height: 40px;
    background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
    -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
    -webkit-text-fill-color: transparent; /*给文字设置成透明*/
  }
  .model-content {
    margin-left: 5px;
    margin-bottom: 5px;
    font-size: 12px;
    color: #d5dbdb;
    // font-family: 'PangMen';
    > span {
      color: #909399;
      font-size: 13px;
      font-family: 'PangMen';
    }
  }
  .model-content1 {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #909399;
    font-size: 12px;
    text-align: left;
    font-family: 'PangMen';
    margin-left: 5px;
    margin-bottom: 5px;
    > div {
      width: 33.33%;
      > div:nth-child(1) {
        font-size: 13px;
      }
    }
  }
  .model-content2 {
    display: flex;
    align-items: center;
    justify-content: start;
    font-size: 12px;
    text-align: left;
    color: #909399;
    font-family: 'PangMen';
    margin-left: 5px;
    > div {
      // margin-top: 5px;
      > div {
        margin-top: 5px;
      }
    }
  }
  .model-content3 {
    width: 188px;
    height: 120px;
    font-size: 12px;
    text-align: left;
    color: #909399;
    font-family: 'PangMen';
    margin-left: 35px;
    padding-top: 8px;
    .model-aqi-value {
      font-size: 50px;
      width: 100%;
      text-align: center;
      margin-top: 0px;
    }
    .model-level {
      font-size: 25px;
      text-align: center;
      margin-top: 0px;
    }
  }
}
</style>
