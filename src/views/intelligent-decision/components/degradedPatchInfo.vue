<template>
  <chart-card-layout class="chart" title="">
    <div class="flex-container">
      <!-- 左侧表格卡片 -->
      <div class="card-container">
        <el-card>
          <template #header>
            <div class="card-header">
              <!-- 平台选项 -->
              <el-select
                v-model="locationValue"
                placeholder="请选择地理位置"
                size="small">
                <el-option
                  v-for="item in locationOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
              <!-- 修复方向-->
              <el-select
                v-model="landUseType"
                placeholder="请选择修复方向"
                size="small">
                <el-option
                  v-for="item in directionOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
              <!-- 生态问题 -->
              <el-select
                v-model="problemValue"
                placeholder="请选择生态问题"
                size="small">
                <el-option
                  v-for="item in problemOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
              <!-- 查询按钮 -->
              <el-button
                type="primary"
                :icon="Search"
                size="small"
                @click="handleSearch"
                >查询</el-button
              >
              <!-- 关闭按钮 -->
              <el-button
                type="primary"
                :icon="Close"
                size="small"
                @click="handleClose"
                >关闭</el-button
              >
            </div>
          </template>
          <!-- 数据表格 -->
          <el-table :data="tableData" style="width: 100%"  :loading="loading">
            <el-table-column type="selection" :selectable="selectable" width="55" />
            <el-table-column prop="fid" label="序号" />
            <el-table-column prop="degradationLevel" label="退化等级">
              <template #default="scope">
                {{ map['退化等级'][scope.row.degradationLevel] }}
              </template>
            </el-table-column>
            <el-table-column prop="operation" label="操作">
              <template #default="scope">
                <el-button
                  type="text"
                  size="small"
                  @click="handleView(scope.row)"
                  :icon="View"
                  v-if="showDetail">
                </el-button>
                <el-button
                  type="text"
                  size="small"
                  @click="handleView(scope.row)"
                  :icon="Hide"
                  v-else>
                </el-button>
                <el-button
                  type="text"
                  size="small"
                  :icon="Edit"
                  @click="handleEdit(scope.row)"></el-button>
              </template>
            </el-table-column>
          </el-table>
          <template #footer>
            <!-- 底部操作 -->
            <div class="bottom">
              <el-radio v-model="selectAll" @change="handleSelectAllChange"
                >全选</el-radio
              >
              <el-button @click="handleBatchEdit">方案编辑</el-button>
            </div>
          </template>
        </el-card>
      </div>
      
      <!-- 右侧详情和编辑组件容器 -->
      <div class="right-container">
        <!-- 详情组件 -->
        <div class="component-container" v-if="showDetail">
          <degradePatchDetail
            :patchInfo="currentPatchInfo"
            @close="showDetail = false" />
        </div>
        
        <!-- 编辑组件 -->
        <div class="component-container" v-if="showEdit">
          <degradePatchEdit
            :patchInfo="currentPatchInfo"
            @close="showEdit = false" />
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { Edit, Search, Close, View, Hide } from '@element-plus/icons-vue'
import { ref, computed,onMounted,watch  } from 'vue'
import degradePatchDetail from './degradePatchDetail.vue'
import degradePatchEdit from './degradePatchEdit.vue'
import ChartCardLayout from '@/components/ChartCardLayout.vue'
import {searchPatch} from '@/api/intelligent-decision'
import map from './map.js'

// 板块信息数据
const patchInfo = ref({
  id: {
    name: '序号',
    value: '1',
  },
  degradeLevel: {
    name: '退化等级',
    value: '重度退化',
  },
  geolocation: {
    name: '地理位置',
    value: '平台',
  },
  repairDirection: {
    name: '修复方向',
    value: '草地',
  },
  area: {
    name: '板块面积',
    value: 'xx m²',
  },
})


// 当前选中的板块信息
const currentPatchInfo = ref({})

// 显示详情和编辑弹窗的控制变量
const showDetail = ref(false)
const showEdit = ref(false)

// 全选控制变量
const selectAll = ref(false)
const selectedRows = ref([])

// 下拉框数据
const locationOptions = [
  { value: '', label: '全部' },
  { value: '平台', label: '平台' },
  { value: '边坡', label: '边坡' },
]

const directionOptions = [
  { value: '', label: '全部' },
  { value: '草地', label: '草地' },
  { value: '林地', label: '林地' },
]

const problemOptions = [
  { value: '', label: '全部' },
  { value: '地质灾害', label: '地质灾害' },
  { value: '水土流失', label: '水土流失' },
  { value: '植被退化', label: '植被退化' },
  { value: '土壤损伤', label: '土壤损伤' },
]

// 下拉框绑定变量
const locationValue = ref('')
const landUseType = ref('')
const problemValue = ref('')


// 定义选择行的方法
const selectable = (row, index) => {
  return row.id !== 2 // 不选择 id 为 2 的行
}

// 表格数据
const tableData = ref([])

// 处理查询按钮点击
const handleSearch = () => {
  getSchemeList()
}

// 处理关闭按钮点击
const handleClose = () => {
  // 可以添加关闭面板的逻辑
  locationValue.value = ''
  landUseType.value = ''
  problemValue.value = ''
}

// 处理编辑按钮点击
const handleEdit = (row) => {
  currentPatchInfo.value = row
  showEdit.value = !showEdit.value
}

// 处理查看按钮点击
const handleView = (row) => {
  currentPatchInfo.value = row
  showDetail.value = !showDetail.value
}

// 处理全选变化
const handleSelectAllChange = (value) => {
  selectAll.value = value
  // 这里可以添加全选的逻辑
  console.log('全选状态:', value)
}

// 处理批量编辑按钮点击
const handleBatchEdit = () => {
  if (selectedRows.value.length === 0) {
    console.log('请先选择要编辑的行')
    return
  }
  console.log('批量编辑选中的行:', selectedRows.value)
  // 这里可以添加批量编辑的逻辑
}
// TODO: 完善生态修复方案的获取逻辑
const loading = ref(false)
// 获取生态修复方案
const getSchemeList = async() => {
  loading.value = true
  try{
    const res = await searchPatch({
      location: locationValue.value,
      landUseType: landUseType.value,
      ecologicalProblem: problemValue.value,
    })
    if(res.code === 200){
      tableData.value = res.data
    }
  }catch(err){
    console.log(err)
  }finally{
    loading.value = false
  }
}

onMounted(() => {
  getSchemeList()
})

watch(() => [locationValue.value, landUseType.value, problemValue.value], getSchemeList)
</script>

<style lang="less" scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
}
.bottom {
  display: flex;
  justify-content: space-between;
}

/* 弹性容器布局 */
.flex-container {
  display: flex;
  gap: 16px; /* 左右容器之间的间距 */
  width: 100%;
  height: 100%;
}

/* 左侧卡片容器 */
.card-container {
  flex: 1; /* 占据剩余空间 */
  min-width: 0; /* 防止内容溢出 */
  max-width: 50%; /* 最大宽度50% */
}

/* 右侧组件容器 */
.right-container {
  flex: 1; /* 占据剩余空间 */
  min-width: 300px; /* 最小宽度确保有足够显示空间 */
  display: flex;
  flex-direction: row; /* 修改为左右排列 */
  gap: 16px; /* 组件之间的间距 */
}

/* 当只有一个组件显示时，让其占据整个宽度 */
.right-container:has(.component-container:only-child) .component-container {
  flex: 1;
}

/* 单个组件容器 */
.component-container {
  flex: 1; /* 当两个组件都显示时平均分配宽度 */
  min-width: 0; /* 防止内容溢出 */
  min-height: 200px; /* 最小高度确保组件有足够空间 */
  border-radius: 4px;
  overflow: hidden;
}
</style>
