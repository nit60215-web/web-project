<template>
  <div class="container">
    <MarsMap
        :url="configUrl"
        map-key="testwo"
        @onload="marsOnload"
        class="map-3d"
        ref="map3d">
    </MarsMap>
    <!-- 坐标显示 -->
<!--    <div v-if="clickCoordinate.lat" class="coordinate-display"-->
<!--         style="position: absolute; bottom: 20px; left: 20px; background: rgba(0,0,0,0.7); color: white; padding: 10px; border-radius: 5px; z-index: 1000;">-->
<!--      <h4>点击位置坐标</h4>-->
<!--      <p>纬度: {{ clickCoordinate.lat?.toFixed(6) }}°N</p>-->
<!--      <p>经度: {{ clickCoordinate.lng?.toFixed(6) }}°E</p>-->
<!--&lt;!&ndash;      <p>高度: {{ clickCoordinate.height?.toFixed(2) }}米</p>&ndash;&gt;-->
<!--      <button @click="copyCoordinate" style="background: #409eff; color: white; border: none; padding: 5px 10px; border-radius: 3px; margin-top: 5px; cursor: pointer;">-->
<!--        复制坐标-->
<!--      </button>-->
<!--    </div>-->
  </div>
</template>

<script setup>
import {
  onUnmounted,
  onMounted,
  computed,
  getCurrentInstance,
  reactive,
  onBeforeUnmount,
  nextTick,
  ref,
  inject,
  watch,
} from 'vue'
import { useRouter, useRoute } from 'vue-router'
import MarsMap from '@/components/MarsMap.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { emitter } from '@/utils/events'
import { dayjs, ElMessage } from 'element-plus'
import mapUtil from '../../../views/home/utils/map'
import { EventSourcePolyfill } from 'event-source-polyfill'
import { getToken } from '@/utils/auth'
import useCompareStore from '@/store/modules/compare'
const compareStore = useCompareStore()
const { proxy } = getCurrentInstance()
const route = useRoute()
const leftnum = ref(1)
const rightnum = ref(1)
const router = useRouter()
const configUrl = 'config/config.json'
const cachedRoutes = []
const routerName = computed(() => {
  return route.name
})
import * as mars3d from 'mars3d'
const emit = defineEmits(['getlnglat']);

// 点击坐标变量
const clickCoordinate = reactive({
  lat: null,
  lng: null,
  height: null
})

let map     // 地图实例
let map3dUtil

// 跟踪评价诊断子选项的选中状态
const selectedEcologicalSubOption = ref('')

// 根据路由路径更新评价诊断子选项的选中状态
const updateEcologicalSubOption = () => {
  const path = route.path
  if (path === '/ecological-degradation/analysis') {
    selectedEcologicalSubOption.value = 'analysis'
  } else if (path === '/ecological-degradation/level') {
    selectedEcologicalSubOption.value = 'level'
  } else if (path === '/ecological-degradation/factor') {
    selectedEcologicalSubOption.value = 'factor'
  } else {
    selectedEcologicalSubOption.value = ''
  }
}

// 初始化时更新一次
updateEcologicalSubOption()

// 监听路由变化，更新子选项选中状态
watch(
    route,
    () => {
      updateEcologicalSubOption()
      console.log('route.path',route.path,route.name)
    },
    { immediate: true }
)
const eventSource = ref(null)
// 最大重连次数
const MAX_RECONNECT_ATTEMPTS = 5
// 使用 ref 管理状态
const reconnectCount = ref(0)
function setfan(){
  console.log('setfan11111')
  map.setCameraView({
    "lat":39.759692,
    "lng":111.245728,
    "alt":1830.2,
    "heading":360,
    "pitch":-75
  })
}
function initEventSource() {
  if (eventSource.value) {
    eventSource.value.close()
  }

  eventSource.value = new EventSourcePolyfill(
      '/api/backend/sse/getSseEmitter',
      {
        headers: { Authorization: getToken() },
        heartbeatTimeout: 60000 * 60, // 1分钟无消息视为断开
        connectionTimeout: 10000, // 连接超时
      }
  )

  eventSource.value.onmessage = handleMessage
  eventSource.value.onerror = (err) => {
    console.error('SSE 连接错误:', err)
    handleError(err)

    // 自动重连
    setTimeout(() => {
      reconnectCount.value++
      console.log(`尝试第 ${reconnectCount.value} 次重连...`)
      initEventSource()
    }, 2000) // 3秒后重试
  }
}
// 接收子页面传来的值，左侧背景图改变，1是显示，2是不显示
function closelist(value,value2) {
  leftnum.value = value;
  rightnum.value = value2;
  console.log('接收的值',value,value2,'当前值',leftnum.value,rightnum.value)
}
// 初始化长连接
onMounted(() => {
  // initEventSource()
})

onUnmounted(() => {
  if (eventSource.value) {
    eventSource.value.close()
    eventSource.value = null
  }
  reconnectCount.value = 0
})

// 接收sse消息
function handleMessage(event) {
  try {
    const eventName = event.type
    const eventData = event.data
    // 如果是连接成功或心跳消息，不做处理
    if (eventName === 'CONNECT' || eventName === 'PING') {
      console.log('收到消息:', data)
      return
    }

    const data = JSON.parse(event.data)
    console.log('收到消息:', data)

    // 反演成功
    if (data.status && data.status === 'SUCCESS') {
      console.log('收到生态参量反演结果消息，正在刷新结果列表...')
      // ElMessage.success('反演成功')

      const fetchInversionResults = inject('fetchInversionResults')
      if (fetchInversionResults) {
        fetchInversionResults() // 刷新结果列表
        console.log('成功调用fetchInversionResults刷新反演结果列表')
        return
      }

      // // 如果未获取到函数，尝试使用事件总线触发刷新
      // console.log('未获取到fetchInversionResults函数，尝试通过事件总线通知刷新')
      // emitter.emit('refresh-inversion-results')
    } else if (data.status && data.status === 'FAIL') {
      // ElMessage.error('反演失败')
    }
  } catch (error) {
    console.error('处理SSE消息失败:', error)
  }
}

// 接收sse错误消息
function handleError(event) {
  // 处理错误
  console.log('EventSource 错误:', event)
}

// 结束sse
function stopEventSource() {
  if (eventSource) {
    eventSource.value.close()
    eventSource.value.onmessage = null
    eventSource.value.onerror = null
    eventSource.value = null
  }
}

const onRouter = (url, val) => {
  if (
      compareStore.compareName == 'roller' ||
      compareStore.compareName == 'sideBySide'
  ) {
    // ElMessage.warning('请先关闭对比功能，再切换模块！')
    return
  }
  if (val) {
    router.push({
      path: url,
      query: {
        name: val,
      },
    })
  } else {
    router.push(url)
  }
}

router.afterEach((to, from) => {
  nextTick(() => {
    // 页面切换完成后，向对应的页面发送地图初始化完成事件
    if (to.name && !cachedRoutes.includes(to.name)) {
      cachedRoutes.push(to.name)
      emitter.emit(`mapOnload`, map)
    }
  })
})

const marsOnload = (mapInstance) => {
  map = mapInstance
  proxy.$map3d.setMap3d(mapInstance)
  cachedRoutes.push(route.name)
  // 告诉订阅者地图加载完成了，并把地图实例传递给订阅者
  emitter.emit(`mapOnload`, mapInstance)

  map3dUtil = new mapUtil(mapInstance)
  const boundary = localStorage.getItem('boundary')
  if (boundary) {
    map3dUtil.addMineBoundary(JSON.parse(boundary).coordinates)
  }
  // 绑定地图点击事件 - 使用更直接的方式获取坐标
  bindMapClickEvent(mapInstance)
  // 自动重连
  setTimeout(() => {
    setfan()
  }, 3000) // 3秒后重试
}

// 绑定地图点击事件
const bindMapClickEvent = (map) => {
  if (!map) return
  // 移除可能已存在的事件监听器
  try {
    map.off(mars3d.EventType.click)
  } catch (e) {
    console.log('移除事件监听器失败，可能不存在:', e)
  }

  // 绑定新的点击事件
  map.on(mars3d.EventType.click, (event) => {
    console.log('地图点击事件对象:', event)
    getCoordinateFromClick(event, map)
  })

  console.log('地图点击事件监听器已绑定')
}

// 从点击事件获取坐标 - 使用多种方法
const getCoordinateFromClick = (event, map) => {
  try {
    console.log('=== 开始获取坐标 ===')

    // 方法1: 使用 Mars3D 的 getPoint() 方法
    try {
      const point = mars3d.PointUtil.getCurrentPoint(map)
      if (point) {
        clickCoordinate.lat = point.lat || point.latitude
        clickCoordinate.lng = point.lng || point.longitude
        clickCoordinate.height = point.alt || point.height || 0

        console.log('方法1 - 使用 PointUtil.getCurrentPoint 获取:')
        console.log(`坐标: ${clickCoordinate.lat.toFixed(6)}°N, ${clickCoordinate.lng.toFixed(6)}°E`)
        // ElMessage.success(`坐标: ${clickCoordinate.lat.toFixed(6)}°N, ${clickCoordinate.lng.toFixed(6)}°E`)
        return
      }
    } catch (e) {
      console.log('PointUtil.getCurrentPoint 方法失败:', e)
    }

    // 方法2: 从 windowPosition 获取（最可靠的方法）
    if (event.windowPosition && map) {
      console.log('使用 windowPosition 获取坐标:', event.windowPosition)

      // 使用 pickPosition 方法（最推荐）
      try {
        const position = map.pickPosition(event.windowPosition)
        if (position) {
          const cartographic = mars3d.Cesium.Cartographic.fromCartesian(position)
          if (cartographic) {
            const lat = mars3d.Cesium.Math.toDegrees(cartographic.latitude)
            const lng = mars3d.Cesium.Math.toDegrees(cartographic.longitude)
            const height = cartographic.height

            clickCoordinate.lat = lat
            clickCoordinate.lng = lng
            clickCoordinate.height = height

            console.log('方法2 - 使用 pickPosition 获取:')
            console.log(`坐标: ${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E, 高度: ${height.toFixed(2)}米`)
            // ElMessage.success(`坐标: ${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E`)
            return
          }
        }
      } catch (e) {
        console.log('pickPosition 方法失败:', e)
      }

      // 使用 camera.pickEllipsoid 方法
      try {
        const ellipsoid = mars3d.Cesium.Ellipsoid.WGS84
        const cartesian = map.camera.pickEllipsoid(event.windowPosition, ellipsoid)

        if (cartesian) {
          const cartographic = mars3d.Cesium.Cartographic.fromCartesian(cartesian)
          const lat = mars3d.Cesium.Math.toDegrees(cartographic.latitude)
          const lng = mars3d.Cesium.Math.toDegrees(cartographic.longitude)

          clickCoordinate.lat = lat
          clickCoordinate.lng = lng
          clickCoordinate.height = 0 // 地球表面高度为0

          console.log('方法3 - 使用 pickEllipsoid 获取:')
          console.log(`坐标: ${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E`)
          emit('getlnglat',lng.toFixed(6),lat.toFixed(6))

          // ElMessage.success(`坐标: ${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E`)
          return
        }
      } catch (e) {
        console.log('pickEllipsoid 方法失败:', e)
      }
    }

    // 方法3: 检查事件对象中是否有坐标信息
    console.log('事件对象属性检查:')
    for (const key in event) {
      if (event.hasOwnProperty(key)) {
        const value = event[key]
        console.log(`${key}:`, typeof value === 'object' ? JSON.stringify(value).substring(0, 100) : value)

        // 检查是否是坐标对象
        if (value && typeof value === 'object') {
          if (value.lat !== undefined && value.lng !== undefined) {
            clickCoordinate.lat = value.lat
            clickCoordinate.lng = value.lng
            clickCoordinate.height = value.height || value.alt || 0

            console.log(`方法4 - 从 ${key} 属性获取:`)
            console.log(`坐标: ${clickCoordinate.lat.toFixed(6)}°N, ${clickCoordinate.lng.toFixed(6)}°E`)
            // ElMessage.success(`坐标: ${clickCoordinate.lat.toFixed(6)}°N, ${clickCoordinate.lng.toFixed(6)}°E`)
            return
          }
        }
      }
    }

    // 方法4: 尝试使用 scene.globe.pick
    if (event.windowPosition && map && map.camera) {
      try {
        const ray = map.camera.getPickRay(event.windowPosition)
        if (ray) {
          const position = map.scene.globe.pick(ray, map.scene)
          if (position) {
            const cartographic = mars3d.Cesium.Cartographic.fromCartesian(position)
            const lat = mars3d.Cesium.Math.toDegrees(cartographic.latitude)
            const lng = mars3d.Cesium.Math.toDegrees(cartographic.longitude)
            const height = cartographic.height

            clickCoordinate.lat = lat
            clickCoordinate.lng = lng
            clickCoordinate.height = height

            console.log('方法5 - 使用 scene.globe.pick 获取:')
            console.log(`坐标: ${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E, 高度: ${height.toFixed(2)}米`)
            // ElMessage.success(`坐标: ${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E`)
            return
          }
        }
      } catch (e) {
        console.log('scene.globe.pick 方法失败:', e)
      }
    }

    console.warn('所有方法都无法获取坐标')
    console.log('完整事件对象结构:', event)
    // ElMessage.warning('无法获取点击位置的坐标信息')

  } catch (error) {
    console.error('获取坐标失败:', error)
    // ElMessage.error('获取坐标失败: ' + error.message)
  }
}

// 复制坐标到剪贴板
const copyCoordinate = () => {
  if (!clickCoordinate.lat || !clickCoordinate.lng) {
    // ElMessage.warning('没有可复制的坐标')
    return
  }

  const coordText = `纬度: ${clickCoordinate.lat.toFixed(6)}°N, 经度: ${clickCoordinate.lng.toFixed(6)}°E`

  navigator.clipboard.writeText(coordText)
      .then(() => {
        // ElMessage.success('坐标已复制到剪贴板')
      })
      .catch(err => {
        console.error('复制失败:', err)
        // ElMessage.error('复制失败')
      })
}

// 测试坐标获取功能
const testCoordinate = () => {
  if (!map) {
    // ElMessage.warning('地图未加载')
    return
  }

  // 获取地图中心点坐标
  try {
    const center = map.getCenter()
    if (center) {
      clickCoordinate.lat = center.lat || center.latitude
      clickCoordinate.lng = center.lng || center.longitude
      clickCoordinate.height = center.alt || center.height || 0

      console.log('地图中心点坐标:', center)
      // ElMessage.success(`中心点: ${clickCoordinate.lat.toFixed(6)}°N, ${clickCoordinate.lng.toFixed(6)}°E`)
    }
  } catch (e) {
    console.error('获取中心点失败:', e)
    // ElMessage.error('获取中心点失败')
  }
}

onBeforeUnmount(() => {
  try {
    emitter.removeAllListeners()
  } catch (error) {}
})

function jumpTo() {
  window.open('https://www.cumthuance.top/')
}

// 在组件卸载时清理
onUnmounted(() => {
  stopEventSource()
})
</script>

<style lang="less" scoped>
.container {
  height: 500px;
  width: 100%;
  //position: absolute;
  //left: 0;
  //bottom: 0;
  overflow-y: hidden;
  z-index: 9999;
  pointer-events: all;

  .map-3d {
    //position: absolute;
    height: 100%;
    width: 100%;
    z-index: 0;
    cursor: crosshair;
  }

  .ui-container-hot{
    background-image: url('@/assets/images/bi/bg-left.png'),
    url('@/assets/images/bi/bg-right.png');
    background-position: left top, right top;
  }

  .ui-container-left{
    background-image: url('@/assets/images/bi/bg-left.png');
    background-position: left top;
  }

  .ui-container-right{
    background-image:url('@/assets/images/bi/bg-right.png');
    background-position:right top;
  }

  .ui-container {
    position: absolute;
    display: flex;
    flex-direction: column;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
    pointer-events: none;
    background-size: 550px 100%;
    background-repeat: no-repeat;
  }

  .ui-container-noBack {
    position: absolute;
    display: flex;
    flex-direction: column;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1;
    pointer-events: none;
    background-image: url('@/assets/images/bi/bg-left.png');
    background-position: left top, right top;
    background-size: 550px 100%;
    background-repeat: no-repeat;
  }

  .top {
    box-sizing: border-box;
    height: 80px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    padding: 0px 8px;
    pointer-events: all;
    background-image: url(@/assets/images/bi/top-bg.png);
    background-size: 100% 80px;
    background-repeat: no-repeat;
    background-position: left top;

    .info {
      color: #fff;
      display: flex;
      align-items: center;
      font-family: Source Han Sans CN;
      width: 560px;
      font-size: 14px;
      font-style: normal;
      line-height: normal;
      margin-bottom: 12px;
      gap: 12px;

      span {
        flex: 1;
        font-size: 20px;
        text-align: center;
        font-family: PangMen;
        border-radius: 4px;
        height: 34px;
        line-height: 34px;
        background: rgba(53, 129, 133, 0.45);
        user-select: none;
        color: #c8c9cc;

        &.home {
          width: 60px;
          flex: none;
          font-size: 22px;
          line-height: 40px;
        }

        &.selected {
          background: #069c8e;
          color: #fff;
        }
      }

      span:hover {
        cursor: pointer;
        background: #069c8e;
      }

      .time {
        flex: 1.5;
        background: transparent;
      }

      &.right {
        justify-content: flex-end;
        display: flex;

        .head {
          display: flex;
          align-items: center;
          flex: none;
          margin-left: 24px;

          img {
            height: 36px;
            width: 36px;
          }

          div {
            width: 60px;
            margin-left: 8px;
          }
        }
      }
    }

    .title {
      font-family: PangMen;
      color: #fff;
      text-align: justify;
      font-size: 32px;
      font-style: normal;
      font-weight: 550;
      line-height: 80px;
      margin-bottom: 8px;
      background: linear-gradient(180deg, #ffffff 50%, #439cc2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .base-info {
      position: absolute;
      display: flex;
      justify-content: space-between;
      align-items: center;
      right: 10px;
      top: 30px;
      color: #edf7ff;

      .line-bord {
        width: 1px;
        height: 36px;
        background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.5) 47%,
            rgba(255, 255, 255, 0) 100%
        );
        border-radius: 0px 0px 0px 0px;
        margin: 0 10px;
      }

      .weather-info {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .weather-img {
        width: 60px;
        height: 40px;
      }

      .weather {
        display: flex;
        align-items: center;
      }
    }
  }

  .main {
    flex: 1;
    box-sizing: border-box;
    height: calc(100vh - 80px);
  }

  .drop-div {
    font-size: 20px;
    text-align: center;
    font-family: PangMen;
    border-radius: 4px;
    height: 34px;
    line-height: 34px;

    &.selected {
      color: #fff;
    }
  }

  // 评价诊断子选项高亮样式
  :deep(.selected-sub-option) {
    background-color: #069c8e;
    color: #fff;
    font-weight: bold;
  }
}
</style>