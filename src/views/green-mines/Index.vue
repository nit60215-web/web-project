<template>
  <div class="module">
    <div class="homepage-left">
      <Areas :areaList="areaList" :key="areaList"></Areas>
      <DashboardStatsPanel></DashboardStatsPanel>
    </div>
    <div class="homepage-middle">
      <Timeline @timeChange="timeChange"></Timeline>
      <div class="load-layer" :class="{ 'is-expanded': isExpanded }">
        <!-- 头部：始终显示 -->
        <el-button
          type="text"
          :icon="isExpanded ? ArrowUp : ArrowDown"
          @click="isExpanded = !isExpanded"
          class="btn"></el-button>
        <div class="load-layer-title">加载图层</div>

        <!-- 可折叠内容区 -->
        <div class="load-layer-content" v-show="isExpanded">
          <el-checkbox-group v-model="checkedLayers">
            <div
              v-for="item in layerList"
              :key="item.value"
              class="checkbox-item">
              <el-checkbox :label="item.value" :value="item.value">
                {{ item.label }}
              </el-checkbox>
            </div>
          </el-checkbox-group>
        </div>
      </div>
    </div>
    <div class="homepage-right">
      <RehabilitationInfoPanel></RehabilitationInfoPanel>
      <!-- <BuildingIdentification></BuildingIdentification> -->
    </div>
  </div>
</template>

<script setup>
import areaData1 from '/src/assets/data/1.json'
import areaData2 from '/src/assets/data/2.json'
import areaData3 from '/src/assets/data/3.json'
import areaData4 from '/src/assets/data/4.json'

import {
  onMounted,
  computed,
  ref,
  defineEmits,
  onBeforeUnmount,
  onActivated,
  onDeactivated,
  getCurrentInstance,
} from 'vue'
import { emitter } from '@/utils/events'
import { getGreenMinesData, getSatelliteList } from '@/api/green-mines'
import Areas from './components/Areas.vue'
import DashboardStatsPanel from './components/DashboardStatsPanel.vue'
import RehabilitationInfoPanel from './components/RehabilitationInfoPanel.vue'
import Timeline from './components/Timeline.vue'
import tudiIcon from '@/assets/images/green/tudi.png'
import yuejieIcon from '@/assets/images/green/yuejie.png'
import buildingIcon from '@/assets/images/green/building.png'
import { ArrowDown, ArrowUp } from '@element-plus/icons-vue'
import MapUtil from './utils/map.js'
import union from '@turf/union'
import * as turf from '@turf/turf'

const { proxy } = getCurrentInstance()
const checkedLayers = ref([])
const areaList = ref([0,0,0,0])
const timeIndex = ref(0)
const isExpanded = ref(false)
const btnList = ref([
  {
    id: 0,
    name: '土地利用动态',
    value: 0,
    iconUrl: tudiIcon,
    show: false,
  },
  {
    id: 1,
    name: '越界开采识别',
    value: 0,
    iconUrl: yuejieIcon,
    show: false,
  },
  {
    id: 2,
    name: '违章建筑识别',
    value: 0,
    iconUrl: buildingIcon,
    show: false,
  },
])

const showList = ref(false)
const btnId = ref(null)
const satelliteDataList = ref([])
// 地图对象获取 proxy.$map3d.mapInstance
let mapInstance, map3dUtil
// 监听地图是否加载完毕 mapOnload-当前页面路由name
emitter.once('mapOnload', (map) => {
  console.log('DataCube地球加载了')
  mapInstance = map
  mapInstance.setCameraView({
    lat: 39.633711,
    lng: 111.19269,
    alt: 24360.5,
    heading: 25,
    pitch: -63,
  })
  map3dUtil = new MapUtil(mapInstance)
  loadMapData()

  // 在这里初始化地球中的内容
})
// 地图对象获取 proxy.$map3d.mapInstance
// const loadMapData = async () => {
//   if (!map3dUtil) {
//     console.warn('map3dUtil 尚未初始化，延迟加载数据...')
//     return
//   }

//   // ✅ 1. 并行发起 4 个分类的请求
//   const categoryList = [1, 2, 3, 4]
//   const requests = categoryList.map((category) =>
//     getGreenMinesData({
//       satelliteId: '15062212340001040100001',
//       category,
//     }).catch((error) => {
//       console.error(`获取 category=${category} 数据失败:`, error)
//       return { data: [] } // 降级为空数组，避免中断
//     })
//   )

//   try {
//     // ✅ 2. 等待所有请求完成
//     proxy.$modal.loading('请稍后...')
//     const results = await Promise.all(requests)

//     proxy.$modal.closeLoading()
//     // ✅ 3. 批量处理所有返回数据
//     let totalAdded = 0
//     results.forEach(({ data }, index) => {
//       const category = categoryList[index]
//       if (!Array.isArray(data)) {
//         console.warn(`category=${category} 返回非数组数据`, data)
//         return
//       }

//       console.log(`✅ category=${category} 获取到 ${data.length} 条数据`)

//       data.forEach((item) => {
//         if (!item.spatialCoverage) {
//           console.warn('缺少 spatialCoverage:', item.id || 'unknown')
//           return
//         }

//         try {
//           const geojson = JSON.parse(item.spatialCoverage)

//           // ✅ 4. 清晰的点击回调（按需传递）
//           map3dUtil.addTopicsRange(
//             {
//               ...geojson,
//               id: item.id,
//               name: item.name,
//               category: item.category,
//               color: getCategoryColor(item.category), // 建议抽离颜色逻辑
//             },
//             {
//               callbackClickTitle: (event) => {
//                 console.log('点击标题:', event.graphic.attr.name)
//                 // 可触发弹窗、跳转等
//               },
//               callbackClickArea: (event) => {
//                 console.log('点击区域:', event.graphic.attr)
//               },
//             }
//           )
//           totalAdded++
//         } catch (e) {
//           console.error('解析 spatialCoverage 失败:', item.id, e.message || e)
//         }
//       })
//     })

//     console.log(`🟢 共成功添加 ${totalAdded} 个图形`)
//   } catch (error) {
//     console.error('❌ 加载地图数据发生未知错误:', error)
//   }
// }
const timeChange = (e)=>{
  timeIndex.value = e
  map3dUtil.clearTaskRange()
  loadMapData()
}
const loadMapData = async () => {
  if (!map3dUtil) {
    console.warn('map3dUtil 尚未初始化，延迟加载数据...')
    return
  }

  // ✅ 1. 并行发起 4 个分类的请求
  const categoryList = [1, 2, 3, 4]


  // let results = areaData1.features.concat(areaData2.features).concat(areaData3.features).concat(areaData3.features)
  let results = timeIndex.value===0?areaData1.features:timeIndex.value===1?areaData2.features:timeIndex.value===2?areaData3.features:areaData4.features
  console.log(results)
  results = results.map(item=>{
    return{
      category:item.properties.category==='剥离区'?1:item.properties.category==='采煤区'?2:item.properties.category==='排土区'?3:4,
      spatialCoverage:item.geometry,
      area:item.properties.Area
    }
  })
  console.log(results)
  // alert(timeIndex.value)
  areaList.value = timeIndex.value===0?[461.97,22.72,1373.72,1446.81]:timeIndex.value===1?[472.75,33.33,1372.28,1446.86]:timeIndex.value===2?[462.26,20.3,1379.90,1452.57]:[460.18,25.79,1376.68,1442.23]
  results.forEach((item,index) => {
    // areaList.value[item.category-1] = areaList.value[item.category-1] + item.area
    try {
      const geojson = item.spatialCoverage
      if(geojson.type==='MultiPolygon'){
        // ✅ 4. 清晰的点击回调（按需传递）
        map3dUtil.addBoundary(
            {
              ...geojson,
              id: index ,
              name: item.name,
              category: item.category,
              color: getCategoryColor(item.category), // 建议抽离颜色逻辑
            },
            {
              callbackClickTitle: (event) => {
                console.log('点击标题:', event.graphic.attr.name)
                // 可触发弹窗、跳转等
              },
              callbackClickArea: (event) => {
                console.log('点击区域:', event.graphic.attr)
              },
            }
        )
      }else{
        // ✅ 4. 清晰的点击回调（按需传递）
        map3dUtil.addTopicsRange(
            {
              ...geojson,
              id: index ,
              name: item.name,
              category: item.category,
              color: getCategoryColor(item.category), // 建议抽离颜色逻辑
            },
            {
              callbackClickTitle: (event) => {
                console.log('点击标题:', event.graphic.attr.name)
                // 可触发弹窗、跳转等
              },
              callbackClickArea: (event) => {
                console.log('点击区域:', event.graphic.attr)
              },
            }
        )
      }

    } catch (e) {
      console.error('解析 spatialCoverage 失败:', item.id, e.message || e)
    }
  })
  return
  const requests = categoryList.map((category) =>
    getGreenMinesData({
      satelliteId: '15062212340001040100001',
      category,
    }).catch((error) => {
      console.error(`获取 category=${category} 数据失败:`, error)
      return { data: [] } // 降级为空数组，避免中断
    })
  )
  try {
    // ✅ 2. 等待所有请求完成
    proxy.$modal.loading('请稍后...')
    const results = await Promise.all(requests)
    console.log(9999)
    console.log(requests)
    proxy.$modal.closeLoading()
    // ✅ 3. 批量处理所有返回数据
    let totalAdded = 0
    results.forEach(({ data }, index) => {
      const category = categoryList[index]
      if (!Array.isArray(data)) {
        console.warn(`category=${category} 返回非数组数据`, data)
        return
      }

      console.log(`✅ category=${category} 获取到 ${data.length} 条数据`)

      data.forEach((item) => {
        if (!item.spatialCoverage) {
          console.warn('缺少 spatialCoverage:', item.id || 'unknown')
          return
        }

        try {
          const geojson = JSON.parse(item.spatialCoverage)

          // ✅ 4. 清晰的点击回调（按需传递）
          map3dUtil.addTopicsRange(
            {
              ...geojson,
              id: item.id,
              name: item.name,
              category: item.category,
              color: getCategoryColor(item.category), // 建议抽离颜色逻辑
            },
            {
              callbackClickTitle: (event) => {
                console.log('点击标题:', event.graphic.attr.name)
                // 可触发弹窗、跳转等
              },
              callbackClickArea: (event) => {
                console.log('点击区域:', event.graphic.attr)
              },
            }
          )
          totalAdded++
        } catch (e) {
          console.error('解析 spatialCoverage 失败:', item.id, e.message || e)
        }
      })
    })

    console.log(`🟢 共成功添加 ${totalAdded} 个图形`)
  } catch (error) {
    console.error('❌ 加载地图数据发生未知错误:', error)
  }
}

// ✅ 抽离颜色配置（可维护性更强）
function getCategoryColor(category) {
  const colorMap = {
    1: '#FF6B6B', // 剥离区 - 红
    2: '#4ECDC4', // 采煤区 - 青
    3: '#FFE66D', // 排土场 - 黄
    4: '#1A535C', // 修复区 - 深绿
  }
  return colorMap[category] || '#00eaff'
}

onActivated(async () => {
  console.log('组件被激活')
  getSatelliteList({
    mineId: '1506221234',
  }).then((res) => {
    console.log(res)
  })
  if (mapInstance) {
    mapInstance.setCameraView({
      lat: 39.633711,
      lng: 111.19269,
      alt: 24360.5,
      heading: 25,
      pitch: -63,
    })
    loadMapData()


  }
})

onDeactivated(() => {
  // 在这里清除本页面地图中的的加载内容
  if (map3dUtil) {
    map3dUtil.clearTaskRange()
  }
  console.log('组件被停用')
})

// 添加加载状态
const crossLoading = ref(false)
const buildingLoading = ref(false)

// 越界开采识别处理函数
const handleCrossIdentification = () => {
  crossLoading.value = true
  setTimeout(() => {
    crossLoading.value = false
    proxy.$modal.alert('越界开采识别完成')
  }, 2000)
}

// 违章建筑识别处理函数
const handleBuildingIdentification = () => {
  buildingLoading.value = true
  setTimeout(() => {
    buildingLoading.value = false
    proxy.$modal.alert('违章建筑识别完成')
  }, 2000)
}

// 选项
const layerList = ref([
  {
    label: '采矿权边界',
    value: 0,
  },
  {
    label: '设计境界边界',
    value: 1,
  },
  {
    label: '剥采排复边界',
    value: 2,
  },
  {
    label: '计划修复区',
    value: 3,
  },
  {
    label: '排土到界区',
    value: 4,
  },
  {
    label: '排土高度到界区',
    value: 5,
  },
  {
    label: '临界到界区',
    value: 6,
  },
])
// 切换加载图
function bottomChangeBtn(id) {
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
  console.log()
  // if (btnId.value == 0 && !showList.value) { // 如果卫星图层关闭，请清除正射影像
  //   map3dUtil.clearWms()
  // }
  // if (btnId.value == 1 && !showList.value) { // 如果倾斜模型图层关闭，请清除倾斜模型
  //   map3dUtil.clear3Dtiles()
  // }
  // console.log("showList.value",showList.value)
  satelliteDataList.value = []
  switch (id) {
    // 土地利用动态
    case 0:
      if (btnList.value[id].show) {
      }
      break
    // 越界开采识别
    case 1:
      if (btnList.value[id].show) {
      }
      break
    // 违章建筑识别
    case 2:
      break
    default:
      break
  }
}

onMounted(() => {
  console.log('组件挂载完成')
})
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px;
  .homepage-left {
    width: 400px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
  .homepage-middle {
    flex: 1;
    position: relative;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    .load-layer {
      position: relative;
      margin-right: 10px;
      .btn {
        position: absolute;
        top: 0px;
        right: 0px;
        pointer-events: auto;
        transition: transform 0.3s ease;
      }
      .el-checkbox {
        pointer-events: auto;
      }
      .load-layer-title {
        width: 100%;
        height: 20px;
        line-height: 20px;
        text-align: center;
        font-size: 14px;
      }
      .load-layer-content {
        margin-top: 8px;
        max-height: 0; /* 初始高度为 0 */
        opacity: 0; /* 初始透明 */
        transform: translateY(-10px); /* 初始上移 */
        overflow: hidden;

        transition: max-height 0.35s ease-in-out, opacity 0.25s ease,
          transform 0.25s ease;
      }

      &.is-expanded .load-layer-content {
        max-height: 300px; /* 足够大，容纳所有内容 */
        opacity: 1;
        transform: translateY(0);
      }
      justify-self: end;
      width: 160px;
      padding: 10px;
      height: fit-content;
      background: rgba(16, 42, 67, 0.61);
      border: 1px solid rgba(76, 223, 246, 0.4);
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: center;
      font-size: 16px;
      font-weight: 600;
      color: #4cdff6;
      box-shadow: 0 0 8px rgba(0, 216, 255, 0.2);
      cursor: pointer;
      transition: all 0.3s ease;

      // &:hover {
      //   background: rgba(26, 60, 110, 0.9);
      //   color: #00ffff;
      //   border-color: #00d8ff;
      //   box-shadow: 0 0 12px rgba(0, 216, 255, 0.5);
      //   transform: translateY(-2px);
      // }
    }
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
        }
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
        width: 200px;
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
    .recognition-buttons {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1000;

      .el-button {
        width: 200px;
        height: 40px;
        font-size: 16px;
        margin: 0 10px;
      }
    }
  }
  .homepage-right {
    width: 400px;
    height: 100%;
    display: flex;
    flex-direction: column;
    .homepage-right-content {
      width: 350px;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
  }
}
</style>
