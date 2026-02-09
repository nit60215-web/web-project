<template>
  <div class="module">
    <div class="homepage-left" :class="{ collapsed: isLeftCollapsed }">
      <div class="menu">
        <div
          class="menu-child"
          v-for="(item, index) in menu"
          :key="index"
          @click="choiceMenu(item, index, true)"
          :class="{
            'special-item': index >= 6 && index <= 9, // 第7~10项（索引6~9）
            active: choiceIndex === index,
          }"
          :style="{ color: choiceIndex == index ? 'orange' : '#C8C9CC' }">
          {{ item.name }}
        </div>
      </div>
      <div class="menu-child-ren" v-show="!isLeftCollapsed">
        <div
          v-for="(child, index) in menuChildren"
          :key="index"
          :class="[
            menuChildren.length > 10 ? 'mtb5' : 'mtb10',
            choiceChildIndex == index ? 'choice-child' : 'child',
          ]"
          @click="choiceChildMenu(child, index)">
          {{ child.childName }}
        </div>
      </div>
    </div>
    <div class="homepage-middle">
      <div @click="handleUpload" class="upload-btn">
        <el-button type="primary" color="#1E3A8A"
          ><el-icon><UploadFilled /></el-icon>&nbsp;上传</el-button
        >
      </div>
      <div class="legend">
        <ChartPosition
          ref="chartPositionRef"
          v-if="chartShow"
          @closeChart="onCloseChart"></ChartPosition>
        <TiffColorBlock
          ref="tiffColorDialogRef"
          v-if="colorBarVisble"
          @change="onColorsChange"
          @colorClose="onColorClose"></TiffColorBlock>
      </div>
      <!-- 上传数据 -->
      <upload-dialog ref="uploadDialogRef" @ok="refreshNode"></upload-dialog>
      <div class="bottom-change-div" v-show="choiceChildIndex !== null">
        <div class="title-div">
          <div>数据列表</div>
          <div>
            <el-button
              size="small"
              type="primary"
              color="#1E3A8A"
              @click="onStartPlay">
              <template v-if="!isPlay">
                <el-icon><VideoPlay /></el-icon>&nbsp;开始播放
              </template>
              <template v-else>
                <el-icon><VideoPause /></el-icon>&nbsp;停止播放
              </template>
            </el-button>
          </div>
        </div>
        <div class="photo-div" v-show="tifDataList.length > 0">
          <div
            v-for="(item, index) in tifDataList"
            v-loading="item.loading"
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="choiceThreeMenu(item, index)"
            class="satellite-time">
            <div>{{ item.dataName || item.photoName }}</div>
            <div>{{ item.dataTime || item.photoTime }}</div>
            <div>{{ item.label }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
              @click.stop="closeEcological">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
        <div
          v-show="tifDataList.length == 0"
          class="photo-div1"
          v-loading="listLoading">
          暂无数据
        </div>
      </div>
      <!-- 时序曲线弹窗（等待getTimeSeriesData接口实现） -->
      <!-- <el-dialog
        v-model="timeSeriesDialogVisible"
        title="时序曲线"
        width="800px"
        :close-on-click-modal="false"
      >
        <div class="time-series-chart" ref="timeSeriesChartRef"></div>
      </el-dialog> -->
    </div>
    <div class="homepage-right" :class="{ collapsed: isRightCollapsed }">
      <div class="menu">
        <div
          class="menu-child"
          v-for="(item, index) in menuData.menuRight"
          :key="index"
          @click="choiceMenuRight(item.children, index)"
          :style="{ color: choiceRightIndex == index ? 'orange' : '#C8C9CC' }">
          {{ item.name }}
        </div>
      </div>
      <div
        v-show="choiceRightIndex == 0 && !isRightCollapsed"
        class="homepage-right-content">
        <Inversion
          ref="inversionRef"
          @startDrawScope="startDrawScope"
          @clearDrawScope="clearDrawScope"></Inversion>
        <InversionResult
          ref="inversionResultRef"
          @loadResult="loadResult"
          @removeResult="removeResult"></InversionResult>
      </div>
      <div
        v-show="choiceRightIndex == 1 && !isRightCollapsed"
        class="homepage-right-content">
        <!-- 新增更新任务 -->
        <AddUpdateTask></AddUpdateTask>
        <!-- 自更新任务浏览 -->
        <SelectAutoUpdateTask ref="autoUpdateTaskRef"></SelectAutoUpdateTask>
      </div>
    </div>
  </div>
  <el-dialog
    v-model="pdfDialogVisible"
    class="dark-dialog"
    width="800px"
    @close="clearPdf"
    append-to-body>
    <template #header>
      <div class="costom-header">
        <div style="color: #fff; font-size: 18px">{{ activePdfName }}</div>
      </div>
    </template>

    <div
      style="
        text-align: center;
        background: #333;
        padding: 20px;
        min-height: 400px;
        overflow: auto;
      ">
      <canvas
        ref="pdfCanvas"
        style="
          border: 1px solid #555;
          max-width: 100%;
          box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
        "
        v-if="!noPdf">
      </canvas>
      <el-empty description="暂无数据" v-else></el-empty>
    </div>

    <template #footer>
      <div
        style="
          display: flex;
          justify-content: space-between;
          align-items: center;
        ">
        <el-pagination
          background
          layout="prev, pager, next, total"
          :total="totalPages"
          :page-size="1"
          :pager-count="5"
          v-model:current-page="currentPage"
          @current-change="handlePageChange" />

        <el-button type="primary" @click="clearPdf">关闭预览</el-button>
      </div>
    </template>
  </el-dialog>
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
  nextTick,
  reactive,
} from 'vue'
import { emitter } from '@/utils/events'
import { dayjs } from 'element-plus'
import {
  ecologicalQuery,
  getTifzData,
  getTifClassfi,
  getTifGlobalZRange,
  getTifZRange,
  getTif2HeatMap,
  fieldQuery,
  surveyQuery,
  productionQuery,
  getWMSURLC,
} from '@/api/home/data-manage.js'
import { getMineFile } from '@/api/home'
import menuData from './utils/menuList'
import { menu } from '@/utils/options'
import mapUtil from './utils/map'
import * as mars3d from 'mars3d'
import useMineStore from '@/store/modules/mine'
// 新增更新任务
import AddUpdateTask from './components/addUpdateTask.vue'
// 自更新任务浏览
import SelectAutoUpdateTask from './components/selectAutoUpdateTask.vue'
// 生态参量反演
import Inversion from './components/inversion.vue'
// 反演结果
import InversionResult from './components/inversionResult.vue'
// 选择色带
import TiffColorBlock from './components/tiffColorBlock.vue'
// 上传
import UploadDialog from './components/upload-dialog/index.vue'
import * as echarts from 'echarts'
import { loadTifToMars3D } from './utils/render'
// chart图表
import ChartPosition from './components/chartPosition.vue'
import * as pdfjsLib from 'pdfjs-dist'
// 1. 引入 worker 的原始代码
import workerSrc from 'pdfjs-dist/build/pdf.worker.mjs?raw'

// 2. 将字符串转为 Blob URL，以解决路径引用问题
const workerBlob = new Blob([workerSrc], { type: 'application/javascript' })
const workerUrl = URL.createObjectURL(workerBlob)

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

// pdf预览数据
const pdfCanvas = ref(null) // Canvas DOM 引用
const pdfDialogVisible = ref(false) // 控制 PDF 预览弹窗显示
const activePdfName = ref('') // 当前预览的文件名
const currentPage = ref(1) // 当前页码
const totalPages = ref(0) // 总页数

let pdfDoc = null // 保存 pdfjs 加载后的文档对象
let renderTask = null // 保存当前的渲染任务，用于取消过快操作
const { proxy } = getCurrentInstance()
const menuChildren = ref([])
// 选中的一级菜单数据
const choiceMenuData = ref(null)
// 选中的一级菜单index
const choiceIndex = ref(0)
// 选中的二级菜单数据
const choiceChildData = ref(null)
// 三级菜单数据
const tifDataList = ref([])
// 选中的二级菜单index
const choiceChildIndex = ref(null)
// 选中的右侧菜单index
const choiceRightIndex = ref(0)
// 生态参量类型copy
const menuDataCopy = ref({})
// 选中的三级参量数据
const colorIndex = ref(null)
const colorBarVisble = ref(false)
const filePath = ref('')
// 图表显示
const chartShow = ref(false)
const chartPositionRef = ref(null)
// 侧边栏折叠状态 - 左侧默认展开，右侧默认折叠
const isLeftCollapsed = ref(false)
const isRightCollapsed = ref(true)
// 统一的色带最大值和最小值，中断值
const maxMinValue = ref(null)
// 数据推演播放状态
const isPlay = ref(false)
// loading效果
const listLoading = ref(false)
// 地图对象获取 proxy.$map3d.mapInstance
let mapInstance, map3dUtil
// 时序曲线相关变量（等待getTimeSeriesData接口实现）
// const timeSeriesDialogVisible = ref(false);
// const timeSeriesChartRef = ref(null);
// let timeSeriesChart = null;
// const currentPointData = ref(null);
// 引用子组件实例
const autoUpdateTaskRef = ref(null)
const rectangleData = ref(null)
const imageLayerData = ref(null)
const inversionRef = ref(null) // 生态参量模块
const inversionResultRef = ref(null)
// 监听地图是否加载完毕 mapOnload-当前页面路由name
emitter.once('mapOnload', (map) => {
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
  addClick()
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
    addClick()
  }
})

onDeactivated(() => {
  // 在这里清除本页面地图中的的加载内容
  console.log('组件被停用')
  map3dUtil.removeDrawGraphic()
  closeEcological()
  mapInstance.off(mars3d.EventType.click)
  maxMinValue.value = null
  stopPlay()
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
  // 确保初始化时不会折叠菜单
  isLeftCollapsed.value = false
  isRightCollapsed.value = false
  // 第三个参数传false，防止触发清除生态图层的逻辑
  choiceMenu(menu[0], 0, false)
})

// 关闭z值趋势图
function onCloseChart() {
  chartShow.value = false
}

// 关闭渲染图例
function onColorClose() {
  colorBarVisble.value = false
}

// 比较位置
const comparePosition = (clickPosition) => {
  console.log(clickPosition, positionData)
  if (clickPosition) {
    const { lng, lat } = clickPosition
    // 和记录的位置比较是否在范围内
    const { xmax, xmin, ymax, ymin } = positionData
    if (lng >= xmin && lng <= xmax && lat >= ymin && lat <= ymax) {
      return true
    }
    return false
  }
}
// 添加地图点击事件
function addClick() {
  console.log('添加了点击事件！！！！！！！！')
  mapInstance.on(mars3d.EventType.click, (event) => {
    // 先检查是否点击了图形对象
    const graphic = event.graphic
    console.log(123)
    // 如果点击了图形且当前正在显示自更新任务页面，尝试处理任务图层点击
    if (graphic && choiceRightIndex.value === 1 && autoUpdateTaskRef.value) {
      // 获取任务ID
      const taskId = graphic.attr?.taskId || graphic.attr?.task_id
      if (taskId) {
        console.log('点击图层获取到的任务ID:', taskId)
        // 调用子组件的方法显示任务详情
        autoUpdateTaskRef.value.showTaskDetailById(taskId)
        // 已处理点击事件，直接返回，不执行下面的Z值获取逻辑
        return
      }
      return
    }
    // 如果不是点击任务图层或没有taskId，继续执行原有的Z值获取逻辑
    if (colorIndex.value == null) {
      return
    } else {
      console.log(rectangleData.value, imageLayerData.value)
      if (imageLayerData.value) {
        const cartesian = event.cartesian
        console.log(event)
        if (cartesian) {
          const point = mars3d.LngLatPoint.fromCartesian(cartesian)
          console.log('点击位置坐标:', point)

          if (tifDataList && comparePosition(point)) {
            getZValue(point, event.cartesian)
          }
        }
      }
    }
  })
}

// 获取z值曲线图
async function getZValue(point, position) {
  proxy.$modal.loading('请稍后...')
  try {
    // 创建所有请求的Promise数组
    const dateList = [] // 日期数据
    const zList = [] // z值数据
    console.log('tifDataList=>', tifDataList.value)
    const promises = tifDataList.value.map((item) => {
      console.log('曲线开始构造=》', item)
      const dateTime = dayjs(item.inversionTime).format('YYYY-MM-DD')
      console.log('时间dateTime=>', item.inversionTime)
      dateList.unshift(dateTime)
      // const formData = new FormData()
      // formData.append('fileUrl', item.imagePath)
      // formData.append('action', 'getTifzData')
      // formData.append('lng', point.lng)
      // formData.append('lat', point.lat)
      let params = {
        minioBucket: item.bucketName,
        minioObject: item.fileName,
        lng: point.lng,
        lat: point.lat,
      }
      return getTifzData(params)
    })
    // 等待所有请求完成
    const responses = await Promise.all(promises)
    responses.forEach((item) => {
      zList.unshift(item.data.data)
    })
    const index = tifDataList.value.length - colorIndex.value - 1
    // 统一处理结果
    chartShow.value = true
    nextTick(() => {
      chartPositionRef.value.setChartsData(dateList, zList)
    })
    const html = `<div class='map-modal'>当前z值：${zList[index]}</div>`
    mapInstance.openPopup(position, html)
    // const html = `<div class='chart-modal'>
    //     <div class="title-chart">时序变化曲线</div>
    //     <div class="chart-value">
    //       <div>当前参量日期：${dateList[index]}</div>
    //       <div>当前z值：${zList[index]}</div>
    //     </div>
    //     <div id='zChart'></div>
    //   </div>`
    // mapInstance.openPopup(position,html)
    // nextTick(()=>{
    //   myChart = echarts.init(document.getElementById("zChart"), null, {locale: 'ZH'});
    //   option.xAxis.data = dateList
    //   option.series[0].data = zList
    //   myChart.setOption(option);
    // })
  } catch (error) {
    console.error('请求出错:', error)
    proxy.$modal.closeLoading()
  } finally {
    proxy.$modal.closeLoading()
  }
}

// 加载生态参量
// 位置
const positionData = reactive({
  xmin: 111.1860639375337,
  xmax: 111.32350123418917,
  ymin: 39.664538539995824,
  ymax: 39.81140490009271,
})
function addEcological(record, index) {
  console.log(selectedMenuType.value)
  record.loading = true
  filePath.value = record.imagePath
  colorIndex.value = index
  // proxy.$modal.loading("请稍后...");
  // 判断是否为土地利用或岩土体类型
  const isLandUse = selectedMenuType.value == '0505'
  const isRockType = selectedMenuType.value == '0501'
  // 如果为岩土或者土地利用
  if (isLandUse || isRockType) {
    const formData = new FormData()
    formData.append('fileUrls', record.imagePath)
    formData.append('action', 'getTifClassfi')
    getTifClassfi(params)
      .then((res) => {
        colorBarVisble.value = true
        nextTick(() => {
          proxy.$refs['tiffColorDialogRef'].renderColors({
            ...res.data,
            type: isLandUse ? '0505' : isRockType ? '0501' : 'other',
          })
        })

        setTimeout(() => {
          record.loading = false
        }, 800)
      })
      .catch(() => {
        stopPlay()
        record.loading = false
      })
  } else {
    // 其他类型
    if (maxMinValue.value) {
      // 同一类型不需要重新请求
      // 其他类型使用色带
      colorBarVisble.value = true
      nextTick(() => {
        proxy.$refs['tiffColorDialogRef'].renderColors({
          ...maxMinValue.value,
          type: 'other',
        })
        setTimeout(() => {
          record.loading = false
        }, 800)
      })
    } else {
      // 切换类型需要重新请求
      const fileUrls = []
      console.log(tifDataList.value)
      tifDataList.value.forEach((item) => {
        fileUrls.push({
          minioBucket: item.bucketName,
          minioObject: item.fileName.replace(/:/g, '-'),
        })
      })
      // const formData = new FormData()
      // formData.append('fileUrls', fileUrls)
      // formData.append('action', 'getTifGlobalZRange')
      // formData.append('jenkscount', 7)
      const params = {
        tiffSet: fileUrls,
        jenkscount: 7,
      }
      getTifGlobalZRange(params)
        .then((res) => {
          maxMinValue.value = res.data
          // 其他类型使用色带
          colorBarVisble.value = true
          nextTick(() => {
            proxy.$refs['tiffColorDialogRef'].renderColors({
              ...res.data,
              type: 'other',
            })
          })
          setTimeout(() => {
            record.loading = false
          }, 800)
        })
        .catch(() => {
          stopPlay()
          record.loading = false
        })
    }
  }
}

function callbackSuccess(layer) {
  imageLayerData.value = layer
  if (isPlay.value) {
    playState = 2
  }
}

// 色带改变
function onColorsChange(cloortable) {
  console.log(tifDataList.value[tifDataList.value.length - 1])
  console.log(selectedThreeMenu.value.fileName.replace(/:/g, '-'))
  const params = {
    minioBucket: tifDataList.value[tifDataList.value.length - 1].bucketName,
    minioObject: selectedThreeMenu.value.fileName.replace(/:/g, '-'),
    colorTable: cloortable,
  }
  getTif2HeatMap(params)
    .then((res) => {
      if (res.data && res.code == 200) {
        let flyTo = true
        if (isPlay.value && palyCount > 0) flyTo = false
        map3dUtil.addEcologicalData(res.data, callbackSuccess, flyTo)
        positionData.xmin = res.data.xmin
        positionData.xmax = res.data.xmax
        positionData.ymin = res.data.ymin
        positionData.ymax = res.data.ymax
      }
    })
    .catch(() => {
      playState = 3
    })
}

// 关闭生态演练
function closeEcological() {
  if (map3dUtil) {
    map3dUtil.clearEcological()
    map3dUtil.clearInvestigateData()
  }
  colorIndex.value = null
  rectangleData.value = null
  imageLayerData.value = null
  colorBarVisble.value = false
  chartShow.value = false
  stopPlay()
  const scrollContainer = document.querySelector('.photo-div')
  if (scrollContainer) {
    scrollContainer.scrollLeft = 0
  }
}

// 左侧菜单切换
function choiceMenu(item, index, value) {
  if (value) {
    closeEcological()
  }
  // 如果点击的是当前选中的菜单，则切换收起状态
  if (choiceIndex.value === index && value) {
    isLeftCollapsed.value = !isLeftCollapsed.value
    return
  }
  choiceMenuData.value = item
  menuChildren.value = item.children
  choiceIndex.value = index
  choiceChildIndex.value = null
  // 初始化时确保展开侧边栏
  isLeftCollapsed.value = false
  // 清除
  maxMinValue.value = null
}

// 二级菜单切换
const selectedMenuType = ref('')
function choiceChildMenu(item, index) {
  if (mapInstance) {
    mapInstance.closePopup()
  }
  selectedMenuType.value = item.value
  closeEcological()
  tifDataList.value = []
  console.log(item, 'item')
  if (item.isWaiYe) {
    // 外业调查数据
    const params = {
      mineId: localStorage.getItem('mineId'),
      investigateType: item.value,
    }
    listLoading.value = true
    fieldQuery(params)
      .then((res) => {
        if (res.code == 200) {
          res.data.forEach((child) => {
            child.photoTime = child.investigateTime
            const datestr = dayjs(child.photoTime).format('YYYYMMDD')
            // child.label = `${item.prefix}_${datestr}`
            child.label = child.investigateAutomatic
            child.photoName = child.investigateName
          })
          tifDataList.value = res.data
        }
      })
      .finally(() => {
        listLoading.value = false
      })
  } else if (item.isMine) {
    // 矿山文件数据
    const params = {
      mineId: localStorage.getItem('mineId'),
      fileType: item.value,
      mineFileName: '',
    }
    listLoading.value = true
    getMineFile(params)
      .then((res) => {
        if (res.code == 200) {
          res.data.forEach((child) => {
            child.photoTime = child.produceTime
            const datestr = dayjs(child.produceTime).format('YYYYMMDD')
            // child.label = `${item.prefix}_${datestr}`
            child.label = child.minioFileName
            child.photoName = item.childName
          })
          tifDataList.value = res.data
        }
      })
      .finally(() => {
        listLoading.value = false
      })
  } else {
    const params = {
      mineId: localStorage.getItem('mineId'),
      ecologicalCategory: item.value,
    }
    listLoading.value = true
    ecologicalQuery(params)
      .then((res) => {
        if (res.code == 200) {
          res.data.forEach((child) => {
            const datestr = dayjs(child.inversionTime).format('YYYY-MM-DD')
            child.label = datestr
            // child.label =
            //   child.fileName.split('_')[0] + '_' + child.fileName.split('_')[1]
          })
          tifDataList.value = res.data.map((item) => ({
            ...item,
            loading: false,
          }))
        }
      })
      .finally(() => {
        listLoading.value = false
      })
  }

  choiceChildData.value = item
  choiceChildIndex.value = index
  maxMinValue.value = null
}

// 三级菜单切换
const selectedThreeMenu = ref(null)
async function choiceThreeMenu(item, index) {
  if (mapInstance) {
    mapInstance.closePopup()
  }
  console.log(item)
  selectedThreeMenu.value = item
  if (['开采进度图', '环评报告', '水土保持报告'].includes(item.mineFileType)) {
    // 矿山文件预览
    onPreview(item)
    return
  }
  // const res = await loadTifToMars3D(mapInstance, item, { minioBase: "http://127.0.0.1:9001" })
  if (item.bucketName === 'inversion') {
    // 生态参量
    addEcological(item, index)
  } else {
    console.log(123)
    // 外业调查数据
    if (choiceChildData.value.childName == '生产报告') {
      console.log('item====', item)
    } else {
      addInvestigate(item, index)
    }
  }
}

/**
 * 外部预览按钮调用的入口函数
 * @param {Object} file 文件信息对象，包含 minioFileName 等
 */
const onPreview = (row) => {
  pdfDialogVisible.value = true
  activePdfName.value = row.mineFileName || row.minioFileName

  // 这里的 URL 需要根据你的 Minio 配置进行调整
  const url = 'http://localhost:9000/mine-file/' + row.minioFileName

  // 调用加载文档逻辑
  loadPdfDocument(url)
}

/**
 * 加载 PDF 文档对象
 */
const noPdf = ref(false)
const loadPdfDocument = async (url) => {
  try {
    // 异步加载文档
    const loadingTask = pdfjsLib.getDocument(url)
    pdfDoc = await loadingTask.promise

    // 初始化页码信息
    totalPages.value = pdfDoc.numPages
    currentPage.value = 1

    // 渲染第一页
    await renderCurrentPage()
  } catch (error) {
    console.log('PDF 文档解析失败:', error)
    noPdf.value = true
  }
}

/**
 * 渲染当前选中的页码到 Canvas
 */
const renderCurrentPage = async () => {
  if (!pdfDoc) return

  // 获取目标 Canvas
  const canvas = pdfCanvas.value
  if (!canvas) {
    // 如果 Dialog 还没完全打开，DOM 可能不存在，等待一帧
    await nextTick()
    return renderCurrentPage()
  }

  try {
    // 1. 获取特定页码的对象
    const page = await pdfDoc.getPage(currentPage.value)

    // 2. 设置缩放比例 (1.5 比较清晰)
    const viewport = page.getViewport({ scale: 1.5 })

    // 3. 准备 Canvas 上下文
    const ctx = canvas.getContext('2d')

    // 重要：必须根据 PDF 页面的实际尺寸调整 Canvas 的物理宽高
    canvas.width = viewport.width
    canvas.height = viewport.height

    // 4. 处理渲染任务冲突：如果上一个任务还在跑，先取消它
    if (renderTask) {
      renderTask.cancel()
    }

    // 5. 执行渲染
    renderTask = page.render({
      canvasContext: ctx,
      viewport: viewport,
    })

    await renderTask.promise
  } catch (error) {
    // 忽略由于快速翻页导致的“取消渲染”报错
    if (error.name !== 'RenderingCancelledException') {
      console.error('PDF 渲染出错:', error)
    }
  }
}

/**
 * 页码切换回调
 */
const handlePageChange = (page) => {
  currentPage.value = page
  renderCurrentPage()
}

/**
 * 关闭并清理预览
 */
const clearPdf = () => {
  if (pdfCanvas.value) {
    const ctx = pdfCanvas.value.getContext('2d')
    ctx.clearRect(0, 0, pdfCanvas.value.width, pdfCanvas.value.height)
  }
  if (renderTask) renderTask.cancel()
  pdfDoc = null
  pdfDialogVisible.value = false
}

let sss = 0
// 加载外业调查数据
function addInvestigate(item, index) {
  sss++
  console.log('sss===', sss)
  proxy.$modal.loading('请稍后...')
  const params = {
    investigateId: item.investigateId,
  }
  surveyQuery(params).then((res) => {
    if (res.code == 200) {
      console.log('调查数据', res)
      map3dUtil.addInvestigateData(res.data)
      colorIndex.value = index
      proxy.$modal.closeLoading()
    }
  })

  // const exsitlayer = layerGroup.getLayerById("fieldPoint");
  // exsitlayer && layerGroup.removeLayer(exsitlayer);
}

// 右侧菜单切换
function choiceMenuRight(children, index) {
  // closeEcological()
  // 如果点击的是当前选中的菜单，则切换收起状态
  if (choiceRightIndex.value === index) {
    isRightCollapsed.value = !isRightCollapsed.value
    return
  }
  choiceRightIndex.value = index
  // 展开侧边栏
  isRightCollapsed.value = false
}

// 打开上传数据页面
function handleUpload() {
  proxy.$refs['uploadDialogRef'].show()
}
let playTimer,
  playState = 0,
  palyCount = 0 // 0 未开始，1进行中，2已完成，3出错
const onStartPlay = () => {
  isPlay.value = !isPlay.value
  const scrollContainer = document.querySelector('.photo-div')
  if (isPlay.value) {
    palyCount = 0
    playState = 1
    const dataLength = tifDataList.value.length
    const item = tifDataList.value[palyCount]
    addEcological(item, palyCount)
    scrollContainer.scrollLeft = 0
    playTimer = setInterval(() => {
      if (playState == 2) {
        palyCount++
        if (palyCount > 3) {
          // 调整水平滚动位置
          scrollContainer.scrollLeft =
            palyCount * (scrollContainer.scrollWidth / dataLength)
        }

        if (palyCount > dataLength - 1) {
          // 播放完毕
          stopPlay()
          proxy.$modal.msgSuccess('播放完成！')
        } else {
          playState = 1
          const item = tifDataList.value[palyCount]
          addEcological(item, palyCount)
        }
      } else if (playState == 3 || playState == 0) {
        palyCount = 0
        playState = 0
        isPlay.value = false
        clearInterval(playTimer)
        proxy.$modal.msgWarning('播放异常！')
      }
    }, 500)
  } else {
    stopPlay()
  }
}

const stopPlay = () => {
  playState = 0
  playTimer && clearInterval(playTimer)
  isPlay.value = false
  palyCount = 0
}

// 上传成功
function refreshNode() {}

// 时序曲线相关函数（等待getTimeSeriesData接口实现）
// function showTimeSeriesChart(point) {
//   // 获取该点的时序数据
//   const params = {
//     fileUrl: filePath.value,
//     action: "getTimeSeriesData",
//     x: point.x,
//     y: point.y,
//     z: point.z
//   };
//
//   getTifEcologytools(params).then((res) => {
//     if (res.data) {
//       timeSeriesDialogVisible.value = true;
//       nextTick(() => {
//         initTimeSeriesChart(res.data);
//       });
//     }
//   });
// }
//
// function initTimeSeriesChart(data) {
//   if (timeSeriesChart) {
//     timeSeriesChart.dispose();
//   }
//
//   timeSeriesChart = echarts.init(timeSeriesChartRef.value);
//   const option = {
//     title: {
//       text: '时序曲线',
//       left: 'center'
//     },
//     tooltip: {
//       trigger: 'axis',
//       formatter: function(params) {
//         return `时间: ${params[0].name}<br/>值: ${params[0].value}`;
//       }
//     },
//     xAxis: {
//       type: 'category',
//       data: data.times,
//       name: '时间'
//     },
//     yAxis: {
//       type: 'value',
//       name: '值'
//     },
//     series: [{
//       data: data.values,
//       type: 'line',
//       smooth: true,
//       areaStyle: {
//         opacity: 0.3
//       }
//     }]
//   };
//
//   timeSeriesChart.setOption(option);
// }

// 组件卸载时清理（等待getTimeSeriesData接口实现）
// onBeforeUnmount(() => {
//   if (timeSeriesChart) {
//     timeSeriesChart.dispose();
//   }
//   map3dUtil.removeClickHandler();
// });

// 生态参量反演子模块函数
// 开始绘制
// -------------------------------------生态参量反演模块--------------------------------------------//
function startDrawScope() {
  map3dUtil.startDrawGraphic(drawComplete)
}

// 绘制完成的回调
function drawComplete(info) {
  inversionRef.value.drawCompleteSave(info)
}

// 清除绘制
function clearDrawScope() {
  console.log('清除绘制')
  map3dUtil.removeDrawGraphic()
}

// -------------------------------------反演结果加载模块--------------------------------------------//
// 参量结果加载
// function loadResult(item) {
//   console.log('加载生态参量结果:', item);

//   // 显示加载提示
//   proxy.$modal.loading("加载生态参量结果中...");

//   // 调用getWMSURLC接口获取WMS服务信息
//   const params = {
//     // fileId: item.id,
//     // fileType: 'ecological_param'
//     minioBucket: item.bucketName,
//     fileName: item.fileName,
//   };
//   getWMSURLC(params).then(res => {
//     if (res.code === 200 && res.data) {
//       console.log('获取WMS服务信息成功:', res.data);

//       // 检查地图实例是否已初始化
//       if (map3dUtil && map3dUtil.addEcological) {
//         // 清除之前的生态图层
//         map3dUtil.clearEcological();

//         // 使用地图工具加载生态参量数据
//         map3dUtil.addEcological(res.data);

//         // 显示成功消息
//         proxy.$message.success('生态参量结果加载成功');
//       } else {
//         console.error('地图工具未初始化或缺少addEcological方法');
//         proxy.$message.error('地图工具未初始化，请稍后再试');
//       }
//     } else {
//       console.error('获取WMS服务信息失败:', res);
//       proxy.$message.error('获取WMS服务信息失败：' + (res.message || '未知错误'));
//     }
//   }).catch(err => {
//     console.error('加载生态参量结果失败:', err);
//     proxy.$message.error('加载生态参量结果失败：' + (err.message || '未知错误'));
//   }).finally(() => {
//     // 关闭加载提示
//     proxy.$modal.closeLoading();
//   });
// }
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

onDeactivated(() => {
  console.log('组件被停用')

  // 清除绘制图形
  map3dUtil?.removeDrawGraphic()

  // 关闭生态图层（含热力图、分类图等）
  closeEcological()

  clearDrawScope()
  map3dUtil?.clearWMSLayer()

  // 移除地图点击事件
  mapInstance?.off(mars3d.EventType.click)

  // 重置状态
  maxMinValue.value = null
  stopPlay()
})
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px 0px;
  .homepage-left {
    width: 400px;
    height: 100%;
    display: flex;
    align-items: center;
    transition: all 0.3s ease;

    &.collapsed {
      width: 50px;
    }
    .menu {
      width: 50px;
      height: 100%;
      overflow-y: auto;
      .menu-child {
        width: 40px;
        height: 110px;
        background-size: 100% 100%;
        margin-bottom: 10px;
        cursor: pointer;
        pointer-events: auto;
        writing-mode: vertical-lr; /* 或者使用 vertical-lr */
        text-orientation: upright; /* 保持文本竖直方向 */
        font-family: PangMen;
        color: #c8c9cc;
        font-size: 20px;
        text-align: center;
        padding-left: 5px;
        box-sizing: border-box;
      }
      .menu-child:hover {
        scale: 1.05;
      }
      .menu-child:active {
        scale: 0.9;
        color: orange;
      }
      > div:nth-child(1) {
        background-image: url('@/assets/images/ecology/dqc.png');
      }
      > div:nth-child(2) {
        background-image: url('@/assets/images/ecology/swc.png');
      }
      > div:nth-child(3) {
        background-image: url('@/assets/images/ecology/stc.png');
      }
      > div:nth-child(4) {
        background-image: url('@/assets/images/ecology/trc.png');
      }
      > div:nth-child(5) {
        background-image: url('@/assets/images/ecology/mtc.png');
      }
      > div:nth-child(6) {
        background-image: url('@/assets/images/ecology/swdzc.png');
      }
      > div:nth-child(7) {
        background-image: url('@/assets/images/ecology/qtc.png');
        filter: hue-rotate(0deg) saturate(2); /* 原色（绿色系） */
      }

      > div:nth-child(8) {
        background-image: url('@/assets/images/ecology/qtc.png');
        filter: hue-rotate(90deg) saturate(2) brightness(1.1); /* 蓝色系 */
      }

      > div:nth-child(9) {
        background-image: url('@/assets/images/ecology/qtc.png');
        filter: hue-rotate(180deg) saturate(2) brightness(1.1); /* 红色系 */
      }

      > div:nth-child(10) {
        background-image: url('@/assets/images/ecology/qtc.png');
        filter: hue-rotate(270deg) saturate(2) brightness(1.1); /* 紫色/品红系 */
      }
      .menu-child.special-item:nth-child(2):not(.active) {
        /* 对应第8项 */
        filter: hue-rotate(90deg) saturate(2) brightness(1.1);
      }
      /* 激活时：移除滤镜，保留背景图 */
      .menu-child.special-item.active {
        filter: none !important; /* 关键！ */
        background-image: url('@/assets/images/ecology/qtc.png'); /* 保持背景 */
        /* color 由 :style 控制为 orange */
      }
    }
    .menu-child-ren {
      height: 100%;
      width: 350px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: auto;
      // background-image: url("@/assets/images/bi/ab3.png");
      // background-size: 100% 100%;
      // background-repeat: no-repeat;
      .mtb10 {
        margin: 20px 0px;
      }
      .mtb5 {
        margin: 10px 0px;
      }
      .choice-child {
        color: #00d361;
        background-image: url('@/assets/images/bi/bg-btn1.png');
        background-size: 100% 100%;
      }
      .child {
        color: #c8c9cc;
      }
      > div {
        width: 200px;
        height: 42px;
        background-image: url('@/assets/images/bi/bg-btn.png');
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        font-family: PangMen;
        color: #c8c9cc;
        font-size: 18px;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding: 0 10px;
        box-sizing: border-box;
        writing-mode: horizontal-tb;
        text-orientation: mixed;
      }
      > div:hover {
        color: #00d361;
      }
      > div:active {
        scale: 0.9;
      }
    }
  }
  .homepage-middle {
    flex: 1;
    position: relative;
    .upload-btn {
      position: absolute;
      top: 0px;
      pointer-events: auto;
    }
    .bottom-change-div {
      position: absolute;
      bottom: 40px;

      width: 100%;
      height: 120px;
      box-sizing: border-box;
      padding: 0px 8%;

      .title-div {
        display: flex;
        justify-content: space-between;
        align-items: center;
        color: #fff;
        font-size: 18px;
        color: #fff;
        font-family: 'PangMen';
        pointer-events: all;
      }
      .photo-div {
        // margin-left: 7%;
        // width: 86%;
        margin-top: 4px;
        height: 120px;
        background-image: url('@/assets/images/ecology/bottomBg.png');
        background-size: 100% 100%;
        box-sizing: border-box;
        border-radius: 4px;
        border: 1px dashed #00d361;
        display: flex;
        align-items: center;
        overflow-x: auto;
        overflow-y: hidden;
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
        }
      }
      .photo-div1 {
        margin-top: 4px;
        height: 120px;
        background-image: url('@/assets/images/ecology/bottomBg.png');
        background-size: 100% 100%;
        box-sizing: border-box;
        border-radius: 4px;
        border: 1px dashed #00d361;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: auto;
        font-family: PangMen;
        color: #c8c9cc;
        font-size: 26px;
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
    width: 430px;
    height: 100%;
    display: flex;
    align-items: center;
    transition: all 0.3s ease;

    &.collapsed {
      width: 50px;
    }
    .homepage-right-content {
      width: 380px;
      height: 100%;
      display: flex;
      flex-direction: column;
    }
    .menu {
      width: 40px;
      height: 100%;
      margin-right: 5px;
      .menu-child {
        width: 40px;
        height: 120px;
        background-size: 100% 100%;
        margin-bottom: 5px;
        cursor: pointer;
        pointer-events: auto;
        writing-mode: vertical-lr; /* 或者使用 vertical-lr */
        text-orientation: upright; /* 保持文本竖直方向 */
        font-family: PangMen;
        color: #c8c9cc;
        font-size: 16px;
        text-align: center;
        padding-left: 10px;
        box-sizing: border-box;
        margin-left: 5px;
      }
      .menu-child:hover {
        scale: 1.05;
      }
      .menu-child:active {
        scale: 0.9;
        color: orange;
      }
      > div:nth-child(1) {
        background-image: url('@/assets/images/ecology/dqc-r.png');
      }
      > div:nth-child(2) {
        background-image: url('@/assets/images/ecology/swc-r.png');
      }
    }
  }
}

// 时序曲线样式（等待getTimeSeriesData接口实现）
// .time-series-chart {
//   width: 100%;
//   height: 400px;
// }
</style>
<style>
.map-modal {
  width: 220px;
  height: 40px;
  margin-top: 20px;
  font-size: 16px;
  text-align: center;
}
</style>
