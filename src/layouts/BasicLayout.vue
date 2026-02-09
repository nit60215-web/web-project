<template>
  <div class="container">
    <MarsMap
      :url="configUrl"
      map-key="test"
      @onload="marsOnload"
      class="map-3d"
      ref="map3d">
    </MarsMap>
    <div class="ui-container" :class="[leftnum == 1 && rightnum == 1&&routerName === 'IntelligentDecision'?'ui-container-hot':leftnum == 1 && rightnum == 0&&routerName === 'IntelligentDecision'?'ui-container-left':leftnum == 0 && rightnum == 1&&routerName === 'IntelligentDecision'?'ui-container-right':routerName === 'ProjectSupervision'?'':'ui-container-hot']">
<!--    <div :class="routerName === 'ProjectSupervision'? 'ui-container-noBack':'ui-container'">-->
      <div class="top">
        <div class="info btn">
          <span
            :class="{ home: true, selected: routerName === 'Index' }"
            @click="onRouter('/index')">
            <el-icon>
              <HomeFilled />
            </el-icon>
          </span>
          <span
            :class="{ selected: routerName === 'DataCube' }"
            @click="onRouter('/data-cube')">
            海量数据
          </span>
          <span
            :class="{ selected: routerName === 'BenefitAnalysis' }"
            @click="onRouter('/benefit-analysis')"
            >参量计算</span
          >
          <span
            :class="{ selected: routerName === 'GreenMines' }"
            @click="onRouter('/green-mines')"
            >开采跟踪</span
          >
        </div>
        <div class="title">露天矿生态退化与动态修复智能监管平台</div>
        <div class="info btn">
          <span :class="{ selected: routerName === 'EcologicalDDegradation' }">
            <el-dropdown trigger="click">
              <div
                class="drop-div"
                :class="{ selected: routerName === 'EcologicalDDegradation' }">
                评价诊断
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    @click="onRouter('/ecological-degradation/analysis', 1)"
                    :class="{
                      'selected-sub-option':
                        selectedEcologicalSubOption === 'analysis',
                    }"
                    ><img src="/img/icon/analysis.png" alt="" style="width: 20px; margin-right: 5px;" />
                    生态退化总览</el-dropdown-item
                  >
                  <el-dropdown-item
                    @click="onRouter('/ecological-degradation/level', 2)"
                    :class="{
                      'selected-sub-option':
                        selectedEcologicalSubOption === 'level',
                    }"
                    >
                    <img src="/img/icon/level.png" alt="" style="width: 20px; margin-right: 5px;"/>
                    退化等级评价</el-dropdown-item
                  >
                  <el-dropdown-item
                    :class="{
                      'selected-sub-option':
                        selectedEcologicalSubOption === 'factor',
                    }"
                    >
                    <img src="/img/icon/factor.png" alt="" style="width: 20px; margin-right: 5px;"/>
                    退化诊断</el-dropdown-item
                  >
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </span>
          <!-- <span :class="{ selected: routerName === 'EcologicalDDegradation' }"
            @click="onRouter('/ecological-degradation')">
            评价诊断
          </span> -->
          <span
            :class="{ selected: routerName === 'IntelligentDecision' }"
            @click="onRouter('/intelligent-decision')"
            >智能决策</span
          >
          <span
            :class="{ selected: routerName === 'ProjectSupervision' }"
            @click="onRouter('/project-supervision')">
            工程监管
          </span>
          <span @click="jumpTo()">后台管理</span>
        </div>
        <!-- <div class="base-info">
          <div class="line-bord"></div>
          <div class="date-time">
            <div class="date">
              <div>{{ state.date }}</div>
              <div class="time">{{ state.time }}</div>
            </div>
          </div>
          <div class="line-bord"></div>
          <UserAvatar></UserAvatar>
        </div> -->
      </div>
      <div class="main">
        <!-- 这里是页面内容，使用了 Vue Router -->
        <router-view v-slot="{ Component }" @closelist="closelist">
          <keep-alive>
            <component :is="Component" />
          </keep-alive>
        </router-view>
      </div>
    </div>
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
import mapUtil from '../views/home/utils/map'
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
    }, 3000) // 3秒后重试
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
  initEventSource()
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
      ElMessage.success('反演成功')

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
      ElMessage.error('反演失败')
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
    ElMessage.warning('请先关闭对比功能，再切换模块！')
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
let map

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
  // // 告诉订阅者地图加载完成了，并把地图实例传递给订阅者
  emitter.emit(`mapOnload`, mapInstance)
  let map3dUtil = new mapUtil(mapInstance)
  const boundary = localStorage.getItem('boundary')
  if (boundary) {
    map3dUtil.addMineBoundary(JSON.parse(boundary).coordinates)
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
  height: 100vh;
  width: 100%;
  // background: transparent;
  // --el-border-color: #135280;
  // background-color: rgba(4, 16, 36, 1);
  //   background: radial-gradient(circle at center, transparent, RGBA(4, 16, 36, 1));
  //   box-shadow: inset 0 0 10px RGBA(4, 16, 36, 1);
  position: relative;
  overflow-y: hidden;

  .map-3d {
    position: absolute;
    height: 100%;
    width: 100%;
    z-index: 0;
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
    // background-image: url('@/assets/images/bi/bg-left.png');
    // background-position: left top, right top;
    // background-size: 550px 100%;
    // background-repeat: no-repeat;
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
      // margin-bottom: 6px;
      font-family: Source Han Sans CN;
      width: 560px;
      font-size: 14px;
      font-style: normal;
      // font-weight: 600;
      line-height: normal;
      // padding-top: 36px;
      margin-bottom: 12px;
      gap: 12px;

      span {
        flex: 1;
        font-size: 20px;
        text-align: center;
        font-family: PangMen;
        //   border: 1px solid #fff;
        border-radius: 4px;
        height: 34px;
        line-height: 34px;
        background: rgba(53, 129, 133, 0.45);
        //   background: linear-gradient(
        //     to bottom,
        //     rgba(255, 255, 255, 0),
        //     #439cc2
        //   );
        user-select: none;
        color: #c8c9cc;

        &.home {
          width: 60px;
          flex: none;
          font-size: 22px;
          line-height: 40px;
        }

        &.selected {
          // background: rgba(53, 129, 133, 1);
          background: #069c8e;
          color: #fff;
        }
      }

      span:hover {
        cursor: pointer;
        // background: rgba(53, 129, 133, 0.75);
        background: #069c8e;
      }

      .time {
        flex: 1.5;
        background: transparent;
      }

      &.right {
        // justify-content: flex-end;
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
      /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent;
      /*给文字设置成透明*/
    }

    .base-info {
      position: absolute;
      display: flex;
      justify-content: space-between;
      align-items: center;
      right: 10px;
      top: 30px;
      // background-color: pink;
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
    //   border: 1px solid #fff;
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
