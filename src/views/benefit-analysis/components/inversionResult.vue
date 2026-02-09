<template>
  <chart-card-layout class="chart" title="生态参量反演结果">
    <template #extra>
      <div class="more-div" @click="clearResult">
        <el-icon><Delete /></el-icon>清除结果
      </div>
    </template>
    <div class="eco-params-container" v-loading="loading">
      <div class="header">
        <div class="controls">
          <div class="filter-options">
            <button
              v-for="filter in filters"
              :key="filter.value"
              class="btn"
              :class="{ active: currentFilter === filter.value }"
              @click="setFilter(filter.value)">
              {{ filter.label }}
            </button>
            <button
              class="btn btn-view"
              :class="{ active: currentView === 'grid' }"
              @click="setView('grid')"
              title="卡片视图">
              <svg viewBox="0 0 24 24">
                <path d="M3 3h7v7H3zm11 0h7v7h-7zm0 11h7v7h-7zM3 14h7v7H3z" />
              </svg>
            </button>
            <button
              class="btn btn-view"
              :class="{ active: currentView === 'list' }"
              @click="setView('list')"
              title="列表视图">
              <svg viewBox="0 0 24 24">
                <path d="M3 4h18v4H3zm0 6h18v4H3zm0 6h18v4H3z" />
              </svg>
            </button>
          </div>
        </div>
        <!-- <div class="batch-actions" v-if="selectedResults.length > 0">
          <button class="btn btn-batch" @click="batchSave">
            <i>✓</i> 批量入库
          </button>
          <button class="btn btn-batch" @click="batchDiscard">
            <i>✗</i> 批量弃用
          </button>
          <button 
            class="btn btn-select-all" 
            @click="toggleSelectAll"
          >
            {{ isAllSelected ? '全不选' : '全选' }}
          </button>
        </div> -->
      </div>
      <div class="container">
        <!-- Grid View -->
        <div v-if="currentView === 'grid'" class="gallery">
          <div
            v-for="result in results"
            :key="result.fileName"
            class="result-card">
            <!-- :class="{ 'selected': selectedResults.includes(result.id) }" -->
            <!-- <div class="checkbox">
              <el-checkbox 
                v-model="selectedResults" 
                :label="result.id"
                @change="handleCheckboxChange"
              />
            </div> -->
            <div :class="'status-badge ' + getStatusClass(result.fileStatus)">
              {{ getStatusText(result.fileStatus) }}
            </div>
            <div class="thumbnail">
              <!-- <img :src="result.image" :alt="result.title" /> -->
              <el-image
                :src="result.image"
                :alt="result.title"
                v-loading="result.loading" />
            </div>
            <div class="info">
              <h3>
                {{ result.pictureName || result.fileName.replace('.tif', '') || '暂无名称' }}
              </h3>
              <p>{{ result.inversionTime }}</p>
              <!-- <div class="tags">
                <span class="tag accuracy-tag" :class="result.resolution === '10m' ? 'high-accuracy' : 'low-accuracy'">
                  {{ result.resolution === '10m' ? '高精度' : '中低精度' }}
                </span>
              </div> -->
            </div>
            <div class="hover-options" v-if="result.fileStatus !== 2">
              <button
                class="action-btn btn-load"
                @click.stop="loadImage(result)">
                <i>{{ '⏱' }}</i
                >加载
              </button>
              <button
                class="action-btn btn-save"
                @click.stop="saveResult(result.fileName)">
                <i>✓</i> 保留
              </button>
              <button
                class="action-btn btn-discard"
                @click.stop="discardResult(result.id)">
                <i>✗</i> 弃用
              </button>
            </div>
          </div>
        </div>

        <!-- List View -->
        <div v-else class="list-view">
          <div
            v-for="result in filteredResults"
            :key="result.id"
            class="list-item">
            <div class="list-thumbnail">
              <img :src="result.image" :alt="result.title" />
            </div>
            <div class="list-info">
              <div class="list-title">
                <h3>{{ result.title }}</h3>
                <div class="list-meta">
                  <div class="list-meta-item">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" />
                    </svg>
                    {{ result.date }}
                  </div>
                  <div class="list-meta-item">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                    </svg>
                    {{ result.type }}
                  </div>
                </div>
              </div>
              <div class="list-actions">
                <span :class="'list-status status-' + result.status">
                  {{ getStatusText(result.status) }}
                </span>
                <button
                  class="list-btn"
                  :class="
                    loadedResultId === result.id
                      ? 'btn-remove-list'
                      : 'btn-load-list'
                  "
                  @click.stop="loadImage(result)"
                  :title="loadedResultId === result.id ? '移除' : '加载'">
                  <svg viewBox="0 0 24 24">
                    <path
                      v-if="loadedResultId === result.id"
                      d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                    <path
                      v-else
                      d="M19 8l-4 4h3c0 3.31-2.69 6-6 6-1.01 0-1.97-.25-2.8-.7l-1.46 1.46C8.97 19.54 10.43 20 12 20c4.42 0 8-3.58 8-8h3l-4-4zM6 12c0-3.31 2.69-6 6-6 1.01 0 1.97.25 2.8.7l1.46-1.46C15.03 4.46 13.57 4 12 4c-4.42 0-8 3.58-8 8H1l4 4 4-4H6z" />
                  </svg>
                </button>
                <button
                  class="list-btn btn-save-list"
                  @click.stop="saveResult(result.fileName)"
                  title="保留">
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                  </svg>
                </button>
                <button
                  class="list-btn btn-discard-list"
                  @click.stop="discardResult(result.id)"
                  title="弃用">
                  <svg viewBox="0 0 24 24">
                    <path
                      d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="page-div">
          <el-pagination
            v-model:current-page="queryParams.pageNumber"
            background
            layout="total, prev, pager, next"
            :total="total"
            :page-size="queryParams.pageSize"
            @change="onPagechange"></el-pagination>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
// import ChartCardLayout from "@/components/ChartCardLayoutDataCube.vue";
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import { useScrollEle } from '@/components/common/scroll'
const { resetScroll } = useScrollEle('.miningSafetyBox2')
import {
  ref,
  onUnmounted,
  onMounted,
  getCurrentInstance,
  computed,
  watch,
  onBeforeUnmount,
  provide,
} from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import miniPhoto from '@/assets/images/ecology/mini_photo.png'
import {
  getInversionList,
  deleteInversion,
  saveInversion,
  getWMSURLC,
} from '@/api/home/data-manage.js'
import useMineStore from '@/store/modules/mine'
import { emitter } from '@/utils/events'
import menuList from '../utils/menuList.json'
import * as mars3d from 'mars3d'
import { getTifThumbnail } from '@/api/render.js'
import mapUtil from '../utils/map'
const emits = defineEmits(['loadResult', 'removeResult'])
const { proxy } = getCurrentInstance()
const mineStore = useMineStore()
const queryParams = ref({
  pageNumber: 1,
  pageSize: 4,
  mineId: '',
  status: null,
})
const total = ref(0)
// 视图状态
const currentView = ref('grid')
const currentFilter = ref(null)
const loading = ref(false)
// 跟踪当前加载的结果
const loadedResultId = ref(null)

// 数据
const results = ref([])

// 添加一个定时刷新功能，定期检查新的反演结果
let refreshTimer = null

const filters = [
  { label: '全部', value: null },
  { label: '未处理', value: 0 },
  { label: '已保留', value: 1 },
  { label: '已弃用', value: 2 },
]

// 计算属性
const filteredResults = computed(() => {
  if (currentFilter.value === '') {
    return results.value
  }
  return results.value.filter((r) => r.fileStatus === currentFilter.value)
})

// 添加多选相关状态
const selectedResults = ref([])
const isAllSelected = ref(false)

// 方法
function setView(view) {
  currentView.value = view
}

function setFilter(filter) {
  currentFilter.value = filter
  queryParams.value.pageNumber = 1
  queryParams.value.status = currentFilter.value
  fetchInversionResults()
}

// let mapInstance, map3dUtil;

// // 监听地图是否加载完毕
// emitter.once("mapOnload", (map) => {
//   console.log("InversionResult地球加载");
//   mapInstance = map;
//   map3dUtil = new mapUtil(mapInstance);
// });

// 添加状态样式类函数
function getStatusClass(status) {
  switch (status) {
    case 1:
      return 'status-saved'
    case 2:
      return 'status-discarded'
    default:
      return 'status-new'
  }
}

// 添加状态文字
function getStatusText(status) {
  switch (status) {
    case 1:
      return '已保留'
    case 2:
      return '已弃用'
    default:
      return '未处理'
  }
}

function loadImage(result) {
  // 只负责调用父组件的方法处理结果加载，不包含任何地图相关操作
  console.log('触发父组件loadResult事件:', result)

  // 记录当前加载的结果ID
  loadedResultId.value = result.id

  // 调用父组件方法，将结果数据传递给父组件处理
  emits('loadResult', result)
}

// 删除所有影像
function removeAllImages() {
  emits('removeResult')
  // if (window.currentWmsLayer && mapInstance) {
  //   mapInstance.removeLayer(window.currentWmsLayer);
  //   window.currentWmsLayer = null;
  //   // 清除加载状态
  //   loadedResultId.value = null;
  // }
}

async function saveResult(result) {
  await ElMessageBox.confirm('确定要保留该结果吗？', '保留确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    saveInversion({ fileName: result }).then((res) => {
      console.log(res)
      if (res.code === 200) {
        proxy.$message.success('保留成功')
        // 刷新反演结果列表
        fetchInversionResults()
      } else {
        proxy.$message.error('保留失败：' + (res.Message || '未知错误'))
      }
    })
  })
}

async function discardResult(result) {
  await ElMessageBox.confirm('确定要弃用该结果吗？', '保留确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteInversion({id: result}).then((res) => {
      if (res.code === 200) {
        proxy.$message.success('弃用成功')
        // 刷新反演结果列表
        fetchInversionResults()
      } else {
        proxy.$message.error('保留失败：' + (res.Message || '未知错误'))
      }
    })
  })
}

// 添加批量操作方法
function handleCheckboxChange() {
  // 可以在这里添加选择变化时的处理逻辑
}

async function batchSave() {
  if (selectedResults.value.length === 0) {
    proxy.$message.warning('请选择要入库的结果')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要将选中的 ${selectedResults.value.length} 个结果批量入库吗？`,
      '批量入库确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    const savePromises = selectedResults.value.map((id) => {
      const result = results.value.find((r) => r.id === id)
      if (!result) return Promise.resolve()

      const fileName = `${result.typeCode}_${result.date}_${mineStore.mineId}.tif`
      return saveInversionResult(fileName)
    })

    const results = await Promise.all(savePromises)
    const successCount = results.filter((res) => res.Code === 200).length

    if (successCount === selectedResults.value.length) {
      selectedResults.value.forEach((id) => {
        const result = results.value.find((r) => r.id === id)
        if (result) {
          result.status = 'saved'
        }
      })
      proxy.$message.success('批量入库成功')
    } else {
      proxy.$message.warning(
        `成功入库 ${successCount} 个结果，${
          selectedResults.value.length - successCount
        } 个失败`
      )
    }

    selectedResults.value = []
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量入库失败:', error)
      proxy.$message.error('批量入库失败：' + (error.message || '未知错误'))
    }
  }
}

async function batchDiscard() {
  if (selectedResults.value.length === 0) {
    proxy.$message.warning('请选择要弃用的结果')
    return
  }

  try {
    await ElMessageBox.confirm(
      `确定要弃用选中的 ${selectedResults.value.length} 个结果吗？弃用后将删除对应图像。`,
      '批量弃用确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    // 打印批量弃用请求信息
    console.log(`准备批量弃用 ${selectedResults.value.length} 个结果`)

    const deletePromises = selectedResults.value.map((id) => {
      const result = results.value.find((r) => r.id === id)
      if (!result) return Promise.resolve()

      const fileName = `${result.typeCode}_${result.date}_${mineStore.mineId}.tif`

      // 打印每个文件的请求信息
      console.log(`弃用文件 ${fileName} 的请求信息:`, {
        url: 'http://10.100.255.37:8001/temporary_ecological/delete',
        method: 'delete',
        params: { fileName: fileName },
      })

      return deleteInversionResult(fileName)
    })

    const results = await Promise.all(deletePromises)
    const successCount = results.filter((res) => res.Code === 200).length

    if (successCount === selectedResults.value.length) {
      // 从结果列表中移除已删除的项目
      results.value = results.value.filter(
        (r) => !selectedResults.value.includes(r.id)
      )
      proxy.$message.success('批量弃用成功')
    } else {
      proxy.$message.warning(
        `成功弃用 ${successCount} 个结果，${
          selectedResults.value.length - successCount
        } 个失败`
      )
    }

    selectedResults.value = []
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量弃用失败:', error)
      proxy.$message.error('批量弃用失败：' + (error.message || '未知错误'))
    }
  }
}

// 从文件名解析信息
function parseFileName(fileName) {
  // 示例文件名: Aspect_20250412_1506221234.tif
  const parts = fileName.split('_')
  if (parts.length < 3) return null

  const typeCode = parts[0] // 类型英文名
  const date = parts[1] // 日期

  const resolution = typeCode === 'Aspect' ? '10m' : '30m'

  let typeName = typeCode

  // ，则从 menuList 中查找
  for (const group of menuList.menu) {
    for (const child of group.children) {
      if (child.englishName === typeCode) {
        typeName = child.childName
        break
      }
    }
  }

  return {
    type: typeName, // 使用中文名称
    typeCode: typeCode, // 保留原始代码
    date: date,
    resolution,
  }
}

// 获取反演结果
provide('fetchInversionResults', fetchInversionResults)
const lastResultKeys = ref(new Set())
async function fetchInversionResults() {
  loading.value = true
  try {
    queryParams.value.mineId = mineStore.mineId  || localStorage.getItem('mineId')
    const res = await getInversionList(queryParams.value)
    if (res.code !== 200) return

    total.value = res.data.total

    // 提取新结果的关键字段（唯一标识）
    const newResults = res.data.list.map((item, index) => ({
      ...item,
      id: index + 1,
      loading: true,
      image: null,
    }))

    const newKeys = new Set(
      newResults.map((r) => `${r.bucketName}@@${r.fileName}`)
    )
    // 判断是否和上次完全一样
    const isSame =
      newKeys.size === lastResultKeys.value.size &&
      [...newKeys].every((key) => lastResultKeys.value.has(key))

    if (isSame) {
      // 完全一样，不重新请求缩略图
      console.log('反演结果未变化，跳过缩略图加载')
      loading.value = false
      return
    }

    // 更新缓存
    lastResultKeys.value = newKeys

    // 清空旧结果并赋值新结果（保留 loading/image 状态）
    results.value = newResults

    // 请求缩略图
    results.value.forEach((item) => {
      item.loading = true
      getTifThumbnail({
        minioBucket: item.bucketName,
        minioObject: item.fileName,
      })
        .then((thumbRes) => {
          if (thumbRes.code === 200) {
            item.image = `data:image/png;base64,${thumbRes.data.imagedata}`
          }
          item.loading = false
        })
        .catch(() => {
          item.loading = false
        })
    })
  } catch (error) {
    console.error('获取反演结果失败:', error)
    proxy.$message.error('获取反演结果失败：' + (error.message || '未知错误'))
  } finally {
    loading.value = false
  }
}
provide('fetchInversionResults', fetchInversionResults)
// 切换页函数
const onPagechange = (currentPage, pageSize) => {
  queryParams.value.pageNumber = currentPage
  queryParams.value.pageSize = pageSize
  fetchInversionResults()
}

// 组件挂载时获取数据并启动定时刷新
onMounted(() => {
  // queryParams.value.mineId = localStorage.getItem('mineId');
  console.log(mineStore.mineId)
  fetchInversionResults()
  // 每30秒刷新一次结果列表
  refreshTimer = setInterval(fetchInversionResults, 30000)

  // 监听反演完成事件
  emitter.on('refresh-inversion-results', handleRefreshInversionResults)
})

// 组件卸载时清除定时器和事件监听
onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }

  // 移除事件监听
  emitter.off('refresh-inversion-results', handleRefreshInversionResults)
})

// 处理反演完成事件
function handleRefreshInversionResults() {
  console.log('收到反演完成事件，刷新反演结果列表')
  fetchInversionResults()
}

// 监听矿区变化
watch(
  () => mineStore.mineId,
  (newVal) => {
    if (newVal) {
      queryParams.value.mineId = newVal
      fetchInversionResults()
    }
  }
)

// 添加全选/全不选方法
function toggleSelectAll() {
  if (isAllSelected.value) {
    selectedResults.value = []
  } else {
    selectedResults.value = filteredResults.value.map((result) => result.id)
  }
  isAllSelected.value = !isAllSelected.value
}

// 监听选中结果变化
watch(selectedResults, (newVal) => {
  isAllSelected.value = newVal.length === filteredResults.value.length
})

// 监听过滤结果变化
watch(filteredResults, () => {
  isAllSelected.value = false
  selectedResults.value = []
})

// 暴露给父组件调用的方法
defineExpose({})
</script>

<style lang="less" scoped>
.chart {
  flex: 2;
  margin-top: 10px;
  .more-div {
    color: #f56c6c;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .more-div:active {
    scale: 0.8;
  }
}

.eco-params-container {
  position: relative;
  padding: 5px;
  background-color: transparent;
  color: #e6f1ff;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}

.header {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(0, 183, 255, 0.3);
  padding-bottom: 10px;
  flex-shrink: 0;
}

.header h1 {
  font-size: 18px;
  color: #00b7ff;
  margin: 0;
}

.controls {
  display: flex;
  gap: 10px;
}

.filter-options {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 5px 10px;
  background: transparent;
  border: 1px solid #233554;
  border-radius: 4px;
  color: #e6f1ff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn.active {
  background: rgba(0, 183, 255, 0.2);
  border-color: #00b7ff;
  color: #00b7ff;
}

.btn-view {
  width: 30px;
  height: 30px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-view svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.gallery {
  // position: relative;
  width: 97%;
  height: calc(100% - 60px);
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  padding: 5px 5px 5px 4px;
  overflow-y: auto;
  flex-shrink: 0;
}

.result-card {
  background: rgba(17, 34, 64, 0.8);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  border: 1px solid rgba(35, 53, 84, 0.5);
  backdrop-filter: blur(5px);
  width: 100%;
  height: 170px;
}

.thumbnail {
  position: relative;
  width: 100%;
  padding-top: 60%;
}
:deep(.el-image) {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.info {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  height: 60px;
}

.info h3 {
  font-size: 14px;
  margin: 0;
  color: #00b7ff;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.info p {
  font-size: 12px;
  color: #8892b0;
  margin: 0;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tags {
  display: flex;
  justify-content: center;
  margin-top: 4px;
}

.tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 12px;
  white-space: nowrap;
}

.accuracy-tag {
  font-size: 11px;
  padding: 1px 6px;
}

.high-accuracy {
  background: rgba(0, 183, 255, 0.2);
  color: #00b7ff;
  border: 1px solid rgba(0, 183, 255, 0.3);
}

.low-accuracy {
  background: rgba(255, 183, 0, 0.2);
  color: #ffb700;
  border: 1px solid rgba(255, 183, 0, 0.3);
}

.status-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  z-index: 1;
}

.status-new {
  background: rgba(92, 107, 192, 0.8);
  color: #fff;
}

.status-saved {
  background: rgba(6, 214, 160, 0.8);
  color: #fff;
}

.status-discarded {
  background: rgba(239, 71, 111, 0.8);
  color: #fff;
}

.hover-options {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(10, 25, 47, 0.85);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  opacity: 0;
  transition: opacity 0.3s ease;
  gap: 10px;
}

.result-card:hover .hover-options {
  opacity: 1;
}

.action-btn {
  width: 80%;
  padding: 8px;
  border: none;
  border-radius: 4px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-load {
  background: #3a86ff;
}

.btn-save {
  background: #06d6a0;
}

.btn-discard {
  background: #ef476f;
}

.list-view {
  display: flex;
  flex-direction: column;
  height: calc(100% - 60px);
  gap: 8px;
  padding: 10px 2px;
}

.list-item {
  display: flex;
  // background: rgba(17, 34, 64, 0.8);
  background: linear-gradient(
    90deg,
    rgba(218, 240, 225, 0.08) 0%,
    rgba(222, 250, 255, 0.2) 99.75%
  );
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(35, 53, 84, 0.5);
  backdrop-filter: blur(5px);
}

.list-thumbnail {
  width: 100px;
  height: 80px;
  overflow: hidden;
}

.list-thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.list-info {
  flex: 1;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list-title h3 {
  font-size: 14px;
  color: #00b7ff;
  margin: 0 0 5px;
}

.list-meta {
  display: flex;
  gap: 10px;
  color: #8892b0;
  font-size: 12px;
}

.list-meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.list-meta-item svg {
  width: 14px;
  height: 14px;
  opacity: 0.7;
}

.list-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.list-status {
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 12px;
}

.list-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #233554;
  border-radius: 4px;
  background: transparent;
  color: #e6f1ff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.list-btn svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.btn-load-list {
  color: #3a86ff;
  border-color: #3a86ff;
}

.btn-save-list {
  color: #06d6a0;
  border-color: #06d6a0;
}

.btn-discard-list {
  color: #ef476f;
  border-color: #ef476f;
}

.checkbox {
  position: absolute;
  top: 10px;
  left: 10px;
  z-index: 2;
}

.result-card {
  &.selected {
    border: 2px solid #00b7ff;
  }
}

.batch-actions {
  display: flex;
  gap: 10px;
  margin-left: 0;
}

.btn-batch {
  display: flex;
  align-items: center;
  gap: 5px;
  background: rgba(0, 183, 255, 0.1);
  border-color: #00b7ff;
  color: #00b7ff;

  &:hover {
    background: rgba(0, 183, 255, 0.2);
  }
}

.btn-select-all {
  background: rgba(0, 183, 255, 0.1);
  border-color: #00b7ff;
  color: #00b7ff;

  &:hover {
    background: rgba(0, 183, 255, 0.2);
  }
}

.btn-remove {
  background: #3a86ff;
}

.btn-remove-list {
  color: #3a86ff;
  border-color: #3a86ff;
}

.page-div {
  margin-top: 10px;
  display: flex;
  justify-content: center;
}
</style>
