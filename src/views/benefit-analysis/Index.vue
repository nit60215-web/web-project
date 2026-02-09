<template>
  <div class="module">
    <div class="homepage-left">
      <Inversion
        ref="inversionRef"
        @startDrawScope="startDrawScope"
        @clearDrawScope="clearDrawScope"></Inversion>
      <InversionResult
        @loadResult="loadResult"
        @removeResult="removeResult"></InversionResult>
    </div>
    <div class="homepage-middle"></div>
    <div class="homepage-right">
      <AddUpdateTask></AddUpdateTask>
      <SelectAutoUpdateTask></SelectAutoUpdateTask>
    </div>
  </div>
</template>

<script setup>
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
import { getWMSURLC } from '@/api/home/data-manage.js'
import mapUtil from './utils/map'
const { proxy } = getCurrentInstance()
// 新增更新任务
import AddUpdateTask from './components/addUpdateTask.vue'
// 自更新任务浏览
import SelectAutoUpdateTask from './components/selectAutoUpdateTask.vue'
// 生态参量反演
import Inversion from './components/inversion.vue'
// 反演结果
import InversionResult from './components/inversionResult.vue'

const inversionRef = ref(null) // 生态参量模块
// 地图对象获取 proxy.$map3d.mapInstance
let mapInstance, map3dUtil
// 监听地图是否加载完毕 mapOnload-当前页面路由name
emitter.once('mapOnload', (map) => {
  console.log('DataCube地球加载了')
  mapInstance = map
  map3dUtil = new mapUtil(mapInstance)
  mapInstance.setCameraView({
    lat: 39.633711,
    lng: 111.19269,
    alt: 24360.5,
    heading: 25,
    pitch: -63,
  })
  // 在这里初始化地球中的内容
})
// 地图对象获取 proxy.$map3d.mapInstance
onActivated(() => {
  console.log('组件被激活')
  if (mapInstance) {
    mapInstance.setCameraView({
      lat: 39.633711,
      lng: 111.19269,
      alt: 24360.5,
      heading: 25,
      pitch: -63,
    })
  }
})

onDeactivated(() => {
  // 在这里清除本页面地图中的的加载内容
  console.log('组件被停用')
  map3dUtil.removeDrawGraphic()
})

// 生态参量反演子模块函数
// 开始绘制
function startDrawScope() {
  map3dUtil.startDrawGraphic(drawComplete)
}

// 绘制完成的回调
function drawComplete(info) {
  inversionRef.value.drawCompleteSave(info)
}

// 清除绘制
function clearDrawScope() {
  map3dUtil.removeDrawGraphic()
}

function loadResult(item) {
  // 1. 参数验证
  if (!item || !item.bucketName || !item.fileName) {
    const missing = []
    if (!item) missing.push('item')
    if (!item?.bucketName) missing.push('bucketName')
    if (!item?.fileName) missing.push('fileName')

    console.error('参数验证失败，缺少:', missing)
    proxy.$message.error(`加载失败: 缺少必要参数 ${missing.join(', ')}`)
    return
  }

  // 2. 工具验证
  if (!map3dUtil?.addWMSLayer || !map3dUtil?.clearEcological) {
    console.error('地图工具方法缺失:', {
      addWMSLayer: !!map3dUtil?.addWMSLayer,
      clearEcological: !!map3dUtil?.clearEcological,
    })
    proxy.$message.error('地图功能暂不可用，请刷新页面后重试')
    return
  }

  // 3. 加载状态
  proxy.$modal.loading('加载生态参量结果中...')

  const params = {
    minioBucket: item.bucketName,
    fileName: item.fileName,
  }

  console.log('开始加载生态参量:', params)

  // 4. 调用接口
  getWMSURLC(params)
    .then((res) => {
      if (res.code === 200 && res.data?.url && res.data?.layer) {
        console.log('WMS服务信息:', res.data)

        // 清除旧图层
        map3dUtil.clearEcological()

        // 加载新图层
        map3dUtil.addWMSLayer(res.data.url, res.data.layer)

        proxy.$message.success('生态参量结果加载成功')
      } else {
        throw new Error(res.message || 'WMS服务信息不完整')
      }
    })
    .catch((err) => {
      console.error('加载失败:', err)
      proxy.$message.error(`加载失败: ${err.message}`)
    })
    .finally(() => {
      proxy.$modal.closeLoading()
    })
}

// 清除参量结果
function removeResult() {
  map3dUtil.clearResult()
}
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px;
  overflow: hidden;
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
      bottom: 40px;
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
  }
  .homepage-right {
    width: 380px;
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
