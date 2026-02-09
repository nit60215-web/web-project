<template>
  <div class="module">
    <!-- 顶部步骤导航 -->

    <div class="homepage-left" :class="{ collapsed: isLeftCollapsed }">
      <div class="menu">
        <div
          class="menu-child"
          v-for="(item, index) in menu"
          :key="index"
          @click="choiceMenu(item.name, index, true)"
          :class="{ active: choiceIndex === index }"
          :style="{ color: choiceIndex == index ? 'orange' : '#C8C9CC' }">
          {{ item.name }}
        </div>
      </div>
      <div class="menu-child-ren">
        <!-- 退化可视化组件 - 只在当前组件是退化评估目录时显示 -->
        <div
          class="degradation-visualization-container"
          v-show="
            activeComponent === 'degradationDiagnosisReport' && !isLeftCollapsed
          "
          style="height: 100%; width: 100%">
          <DegradationVisualization />
        </div>
        <!-- 退化评估目录表格 - 在退化评估目录时直接显示，在退化等级评价时需评价完成后显示 -->
<!--        <div-->
<!--          class="degradation-assessment-table-container"-->
<!--          style="height: 100%; width: 100%"-->
<!--          v-show="-->
<!--            !isLeftCollapsed &&-->
<!--            (activeComponent === 'mainFactorAnalysis' ||-->
<!--              (activeComponent === 'degradationLevel' &&-->
<!--                isDegradationLevelEvaluated))-->
<!--          ">-->
<!--          <DegradationLevelTable @selectAnalysis="handleAssessmentRowClick" />-->
<!--        </div>-->

        <!-- 评价区域选择表格或手动绘制区域 - 只在当前组件是诊断区域时显示 -->
        <div
          class="evaluation-table-container"
          style="height: 100%; width: 100%"
          v-show="!isLeftCollapsed && activeComponent === 'diagnosisArea'">
          <!-- 如果是手动确定边界，显示手动绘制区域 -->
          <ManualDrawingArea v-if="boundaryType === 'manual'" />
          <!-- 否则显示历史分析方案表格 -->
          <RepairedAreaList v-else @selectAnalysis="handleRowClick" />
        </div>

        <!-- 参照生态系统斑块表格 - 只在当前组件是参照生态系统识别且识别完成后显示 -->
        <div
          class="reference-ecosystem-table-container"
          style="height: 100%; width: 100%"
          v-show="
            !isLeftCollapsed &&
            activeComponent === 'mainFactorDataUpload' &&
            isReferenceEcosystemIdentified
          ">
          <ReferenceEcosystemTable @selectAnalysis="handleEcosystemRowClick" />
        </div>
      </div>
    </div>
    <div class="homepage-middle">
      <div class="top-steps">
        <el-steps
          class="custom-steps"
          :active="activeButtonIndex"
          direction="horizontal"
          align-center>
          <el-step
            v-for="(step, index) in buttonConfig"
            :key="index"
            :title="step.name"
            :description="step.description"
            :status="
              activeButtonIndex > index
                ? 'success'
                : activeButtonIndex === index
                ? 'process'
                : 'wait'
            "
            class="step-item"
            @click="handleTopButtonClick(index)">
          </el-step>
        </el-steps>
      </div>
      <!-- 评价区域选择组件 -->
      <div
        class="diagnosis-area-container"
        v-show="activeComponent === 'diagnosisArea'">
        <DiagnosisArea
          @boundary-type-change="handleBoundaryTypeChange"
          @confirm-evaluation-area="handleNextStep" />
      </div>
      <!-- 参照生态系统识别 -->
      <div
        class="reference-ecosystem-container"
        v-show="activeComponent === 'mainFactorDataUpload'">
        <ReferenceEcosystem
          ref="referenceEcosystemRef"
          @prev-step="handlePrevStep"
          @start-identify="handleStartIdentify"
          @identify-complete="handleIdentifyComplete"
          @reidentify="handleReidentify"
          @adjust-params="handleAdjustParams"
          @confirm-identify="handleConfirmIdentify" />
      </div>
      <!-- 退化等级评价 -->
      <div
        class="degradation-level-container"
        v-show="activeComponent === 'degradationLevel'">
        <DegradationLevel
          ref="degradationLevelRef"
          @prev-step="handlePrevStep"
          @start-evaluate="handleStartEvaluate"
          @evaluate-complete="handleEvaluateComplete"
          @reevaluate="handleReevaluate"
          @adjust-params="handleDegradationAdjustParams"
          @confirm-evaluate="handleConfirmEvaluate" />
      </div>
      <!-- 退化评估目录组件将通过homepage-left和homepage-right显示 -->
      <div v-show="activeComponent === 'degradationDiagnosisReport'">
        <!-- 组件内容将在homepage-left和homepage-right中显示 -->
      </div>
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
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="addWms(item, index, item.callBackStatus)"
            class="satellite-time">
            <div>{{ item.satelliteType }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.productName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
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
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="add3Dtiles(item, index)"
            class="satellite-time">
            <div>三维模型</div>
            <div>{{ item.uavTime }}</div>
            <div>{{ item.uavName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
              @click.stop="closeLayer">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
        <div class="photo-div" v-show="btnId == 2">
          <div
            v-for="(item, index) in landList"
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="addEcological(item, index)"
            class="satellite-time">
            <div>{{ item.dataName }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.dataAutomaticName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
              @click.stop="closeEcological">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
      </div>
      <!-- 底部数据列表 -->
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
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="addWms(item, index, item.callBackStatus)"
            class="satellite-time">
            <div>{{ item.satelliteType }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.productName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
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
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="add3Dtiles(item, index)"
            class="satellite-time">
            <div>三维模型</div>
            <div>{{ item.uavTime }}</div>
            <div>{{ item.uavName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
              @click.stop="closeLayer">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
        <div class="photo-div" v-show="btnId == 2">
          <div
            v-for="(item, index) in landList"
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="addEcological(item, index)"
            class="satellite-time">
            <div>{{ item.dataName }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.dataAutomaticName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
              @click.stop="closeEcological">
              <el-icon><SwitchButton /></el-icon>关闭
            </div>
          </div>
        </div>
      </div>
      <!-- 底部按钮 -->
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
      <!-- <div class="next-step-button">
        <el-button class="next-btn" @click="handleNextStep"> 下一步 </el-button>
      </div> -->
    </div>
    <div class="homepage-right">
      <!-- 退化斑块列表组件 - 在退化等级评价和退化评估目录时显示 -->
      <div
        class="degradation-patch-list-container"
        v-show="
          activeComponent === 'degradationDiagnosisReport' ||
          (activeComponent === 'degradationLevel' &&
            isDegradationLevelEvaluated)
        "
        style="height: 100%; width: 100%">
        <DegradationPatchList />
      </div>
    </div>
    <!-- 参照生态系统识别组件 - 用于显示识别进度弹窗 -->
  </div>
  <MainFactorDataUpload
    ref="mainFactorDataUploadRef"
    @identify-completed="handleIdentifyCompletedEvent" />

  <!-- 退化等级评价弹窗组件 -->
  <MainFactorAnalysis
    ref="mainFactorAnalysisRef"
    @evaluate-completed="handleEvaluateCompletedEvent" />
</template>

<script setup>
import basicData from '/src/assets/data/basic.json'
import repairData1 from '/src/assets/data/repaire1.json'
import repairData2 from '/src/assets/data/repaire2.json'
import { ref, onActivated, onDeactivated, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
// 导入 Element Plus 组件
import {
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElMessageBox,
  ElDialog,
  ElTabs,
  ElTabPane,
  ElButton,
  ElUpload,
  ElSteps,
  ElStep,
} from 'element-plus'
// 导入 Element Plus 图标
import { SwitchButton } from '@element-plus/icons-vue'
// 导入事件发射器
import { emitter } from '@/utils/events'
// 生态退化诊断
import Diagnosis from '../components/diagnosis.vue'
// 分区分级
import AreaAndLevel from '../components/areaAndLevel.vue'
// 评价区域选择
import DiagnosisArea from './components/diagnosisArea.vue'
// 手动绘制区域组件
import ManualDrawingArea from './components/ManualDrawingArea.vue'
// 参照生态系统识别
import MainFactorDataUpload from './components/mainFactorDataUpload.vue'
// 参照生态系统识别步骤组件
import ReferenceEcosystem from './components/referenceEcosystem.vue'
// 退化等级评价组件
import DegradationLevel from './components/degradationLevel.vue'

// 退化评估目录
import MainFactorAnalysis from './components/mainFactorAnalysis.vue'
// 退化诊断报告
import DegradationDiagnosisReport from './components/degradationDiagnosisReport.vue'
// 退化可视化组件
import DegradationVisualization from './components/degradationVisualization.vue'
// 退化斑块列表组件
import DegradationPatchList from './components/degradationPatchList.vue'
// 已修复区表格组件
import RepairedAreaTable from './components/RepairedAreaTable.vue'
// 已修复区表格组件
import RepairedAreaList from './components/repairedAreaList.vue'
// 参照生态系统表格组件
import ReferenceEcosystemTable from './components/referenceEcosystemTable.vue'
// 退化等级表格组件
import DegradationLevelTable from './components/degradationLevelTable.vue'
// import mapUtil from "@/views/project-supervision/utils/map.js";
import mapUtil from "@/views/ecological-degradation/utils/map.js";

// 默认边界
const choiceIndex = ref(0)
// 当前激活的组件索引 - 控制四个按钮的循序渐进关系
const activeButtonIndex = ref(0)
// 当前激活的组件
const activeComponent = ref('diagnosisArea')

// 参照生态系统识别组件的引用，用于访问其内部状态
const mainFactorDataUploadRef = ref(null)

// 侧边栏折叠状态 - 默认展开
const isLeftCollapsed = ref(false)

// 边界类型：default-使用默认边界，manual-手动确定边界
const boundaryType = ref('default')

// 参照生态系统识别完成状态
const isReferenceEcosystemIdentified = ref(false)

// 退化等级评价完成状态
const isDegradationLevelEvaluated = ref(false)

// 底部数据列表显示控制
const showList = ref(false)
// 当前选中的底部按钮ID
const btnId = ref(0)
// 卫星数据列表
const satelliteDataList = ref([])
// 倾斜模型列表
const uavModelList = ref([])
// 生态参量列表
const landList = ref([])
// 级联选择器选项
const cascaderOptions = ref([])
// 卫星类型选择
const satelliteTypes = ref([])
// 级联选择器配置
const props = ref({
  multiple: true,
  expandTrigger: 'hover',
})
// 当前选中的列表项索引
const colorIndex = ref(0)

// 处理边界类型变化
const handleBoundaryTypeChange = (type) => {
  boundaryType.value = type
  console.log('边界类型变化:', type)
  map3dUtil.clearBasicBoundaries()
  if(type==='default'){
    loadBasic()
  }
}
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
    name: '生态参量',
    value: 0,
    iconUrl: '/img/bi/stzl.png',
    show: false,
  },
])
// 当前选中的评价区域选择选项
const selectedEvaluationOption = ref(null)
// 当前选中的参照生态系统识别选项
const selectedReferenceEcosystemOption = ref(null)
// 当前选中的退化等级评价选项
const selectedDegradationLevelOption = ref(null)
// 当前选中的退化评估目录选项
const selectedDegradationAssessmentOption = ref(null)

// 确认手动选择 - 与下一步按钮效果相同
const confirmManualSelection = () => {
  // 验证逻辑
  if (
    activeSelectionTab.value === 'upload' &&
    !uploadedSelectionFileName.value
  ) {
    ElMessageBox.alert('请上传边界文件或绘制边界', '提示', {
      confirmButtonText: '确定',
      type: 'warning',
    })
    return
  }

  // 验证通过，关闭弹窗并执行下一步操作
  closeManualSelection()
  handleNextStep()
}

// 绘制边界相关方法
const startDrawSelection = () => {
  console.log('开始绘制边界')
  // 实现开始绘制逻辑
}

const cancelDrawSelection = () => {
  console.log('取消绘制边界')
  // 实现取消绘制逻辑
}

const clearDrawSelection = () => {
  console.log('清除绘制边界')
  // 实现清除绘制逻辑
}

// 上传边界相关方法 - 适配 el-upload 组件
const handleBoundarySelectionUpload = (uploadFile) => {
  const file = uploadFile.raw
  if (file) {
    console.log('上传的边界文件:', file.name)

    // 验证文件格式
    if (file.type !== 'application/json' && !file.name.endsWith('.geojson')) {
      ElMessageBox.alert('请上传 .geojson 格式的文件', '提示', {
        confirmButtonText: '确定',
        type: 'error',
      })
      return
    }

    // 读取文件内容进行验证
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const geojsonData = JSON.parse(e.target.result)
        // 这里可以添加边界验证逻辑
        console.log('边界数据:', geojsonData)

        // 假设验证通过
        uploadedSelectionFileName.value = file.name
        ElMessageBox.alert('边界文件上传成功', '提示', {
          confirmButtonText: '确定',
          type: 'success',
        })
      } catch (error) {
        console.error('解析文件失败:', error)
        ElMessageBox.alert('文件解析失败，请检查文件格式', '提示', {
          confirmButtonText: '确定',
          type: 'error',
        })
      }
    }
    reader.readAsText(file)
  }
}

const removeSelectionUploadedFile = () => {
  uploadedSelectionFileName.value = ''
}

// 按钮配置 - 按顺序定义四个按钮
const buttonConfig = [
  {
    name: '评价区域选择',
    component: 'diagnosisArea',
    description: '选择评价区域',
  },
  {
    name: '参照生态系统识别',
    component: 'mainFactorDataUpload',
    description: '识别参照生态系统斑块',
  },
  {
    name: '退化等级评价',
    component: 'degradationLevel',
    description: '评价退化等级',
  },
  {
    name: '退化评估目录',
    component: 'degradationDiagnosisReport',
    description: '生成退化评估目录',
  },
]

// 模拟菜单数据
const menu = ref([
  {
    name: '已修复区',
    children: [],
  },
  {
    name: '周边自然区',
    children: [],
  },
])

// 已修复区表格数据
const repairedAreaTableData = ref([
  {
    id: 1,
    name: '北排土场',
    area: '125.3',
  },
  {
    id: 2,
    name: '西排土场',
    area: '98.7',
  },
  {
    id: 3,
    name: '东排土场',
    area: '156.2',
  },
])

// 参照生态系统斑块表格数据
const referenceEcosystemTableData = ref([
  {
    id: 1,
    type: '草本1',
    position: '边坡',
    area: '125.3',
  },
  {
    id: 2,
    type: '草本2',
    position: '平台',
    area: '98.7',
  },
  {
    id: 3,
    type: '木本1',
    position: '平台',
    area: '156.2',
  },
])

// 退化评估目录表格数据
const degradationAssessmentTableData = ref([
  {
    id: 1,
    identificationDate: '2023年12月15日',
    degradationArea: '已修复区',
    totalArea: '125.3',
    ratio: '45%',
  },
  {
    id: 2,
    identificationDate: '2023年11月20日',
    degradationArea: '修复中区',
    totalArea: '98.7',
    ratio: '35%',
  },
  {
    id: 3,
    identificationDate: '2023年10月5日',
    degradationArea: '待修复区',
    totalArea: '80.5',
    ratio: '20%',
  },
])

// 左侧菜单切换
function choiceMenu(menuName, index, value = true) {
  // 如果点击的是当前选中的菜单，则切换收起状态
  if (choiceIndex.value === index) {
    isLeftCollapsed.value = !isLeftCollapsed.value
    return
  }
  choiceIndex.value = index
  // 初始化时确保展开侧边栏
  isLeftCollapsed.value = false
}

// 处理评价区域选择下拉菜单
function handleEvaluationAreaDropdownCommand(command) {
  console.log(`选中了评价区域选择的选项：${command}`)
  // 激活评价区域选择组件
  activeComponent.value = 'diagnosisArea'
  // 记录当前选中的选项
  selectedEvaluationOption.value = command

  // 如果选择了默认区域，显示提示并进入下一步
  if (command === 'default') {
    ElMessageBox.alert('已选择默认区域，即将进入下一步', '提示', {
      confirmButtonText: '确定',
      type: 'info',
    }).then(() => {
      handleNextStep()
    })
  }
  // 如果选择了手动选择，显示弹窗
  else if (command === 'manual') {
    showManualSelection()
  }
}

// 处理手动核验完成事件，自动跳转到退化等级评价
function handleVerifyCompleted() {
  console.log('手动核验完成，自动跳转到退化等级评价')
  if (activeButtonIndex.value < buttonConfig.length - 1) {
    activeButtonIndex.value++
    activeComponent.value = buttonConfig[activeButtonIndex.value].component
    console.log('新的activeButtonIndex:', activeButtonIndex.value)
    console.log('新的activeComponent:', activeComponent.value)
  }
}

// 处理退化等级评价手动核验完成事件，自动跳转到退化诊断报告
function handleDegradationLevelVerifyCompleted() {
  console.log('退化等级评价手动核验完成，自动跳转到退化诊断报告')
  if (activeButtonIndex.value < buttonConfig.length - 1) {
    activeButtonIndex.value++
    activeComponent.value = buttonConfig[activeButtonIndex.value].component
    console.log('新的activeButtonIndex:', activeButtonIndex.value)
    console.log('新的activeComponent:', activeComponent.value)
  }
}

// 处理参照生态系统识别下拉菜单
function handleReferenceEcosystemDropdownCommand(command) {
  console.log(`选中了参照生态系统识别的选项：${command}`)
  // 激活参照生态系统识别组件
  activeComponent.value = 'mainFactorDataUpload'
  // 记录当前选中的选项
  selectedReferenceEcosystemOption.value = command

  // 如果选择了开始评价，显示mainFactorAnalysis1弹窗
  if (command === 'start' && mainFactorAnalysis1Ref.value) {
    mainFactorAnalysis1Ref.value.show()
  }
  // 如果选择了手动核验，直接进入手动核验步骤
  else if (command === 'verify' && mainFactorDataUploadRef.value) {
    mainFactorDataUploadRef.value.handleStepChange('verify')
  }
}

// 处理退化等级评价下拉菜单
function handleDegradationLevelDropdownCommand(command) {
  console.log(`选中了退化等级评价的选项：${command}`)
  // 激活退化等级评价组件
  activeComponent.value = 'mainFactorAnalysis'
  // 记录当前选中的选项
  selectedDegradationLevelOption.value = command

  // 如果选择了手动调整，显示组件内部的弹窗
  if (command === 'manual' && mainFactorAnalysisRef.value) {
    mainFactorAnalysisRef.value.show()
  }
}

// 处理退化评估目录下拉菜单
function handleDegradationAssessmentDropdownCommand(command) {
  console.log(`选中了退化评估目录的选项：${command}`)
  // 激活退化评估目录组件
  activeComponent.value = 'degradationDiagnosisReport'
  // 记录当前选中的选项
  selectedDegradationAssessmentOption.value = command
}

// 获取表格数据
function getTableData() {
  return repairedAreaTableData.value
}

// 表格数据
const tableData = ref([
  {
    id: 1,
    name: '北排土场',
    area: '125.3',
    type: '草本',
    level: '轻度',
    status: '已修复',
  },
  {
    id: 2,
    name: '西排土场',
    area: '98.7',
    type: '木本',
    level: '中度',
    status: '修复中',
  },
  {
    id: 3,
    name: '东排土场',
    area: '156.2',
    type: '草本',
    level: '重度',
    status: '待修复',
  },
  {
    id: 4,
    name: '南排土场',
    area: '89.5',
    type: '木本',
    level: '轻度',
    status: '已修复',
  },
  {
    id: 5,
    name: '矿区中部',
    area: '210.8',
    type: '混合',
    level: '中度',
    status: '修复中',
  },
])

// 表格行点击处理
function handleRowClick(item) {
  console.log('点击了表格行:', item)

  // 模拟区域信息，与标题点击显示的格式一致
  const areaInfo = {
    id: `boundary${item.id}`,
    name: item.name,
    type: 'default',
    color: '#00d361',
  }

  // 根据区域类型设置不同的面积值
  let area = item.area + '公顷'

  // 显示区域信息，与标题点击格式一致
  ElMessageBox.alert(
    `<div style="line-height: 2;">
      <p>修复区序号：${areaInfo.id.replace('boundary', '')}</p>
      <p>修复区名称：${areaInfo.name}</p>
      <p>类型：${
        areaInfo.type === 'default'
          ? '默认区域'
          : areaInfo.type === 'manual'
          ? '手动选择'
          : '识别记录'
      }</p>
      <p>面积：${area}</p>
      <p>颜色：${areaInfo.color}</p>
    </div>`,
    '区域信息',
    {
      confirmButtonText: '确定',
      type: 'info',
      dangerouslyUseHTMLString: true,
    }
  )

  // 飞到对应区域位置
  if (map3dUtil && item.id) {
    // 根据表格行id映射到边界id
    const boundaryId = `boundary${item.id}`
    map3dUtil.highlightBoundary(boundaryId)
  }
}

// 参照生态系统斑块表格行点击处理
function handleEcosystemRowClick(item) {
  console.log('点击了参照生态系统斑块表格行:', item)
  // 显示参照生态系统斑块信息
  ElMessageBox.alert(
    `<div style="line-height: 2;">
      <p>参照生态系统斑块序号：${item.id}</p>
      <p>类型：${item.type}</p>
      <p>位置：${item.position || '无'}</p>
      <p>面积：${item.area}公顷</p>
    </div>`,
    '参照生态系统斑块信息',
    {
      confirmButtonText: '确定',
      type: 'info',
      dangerouslyUseHTMLString: true,
    }
  )
}

// 退化评估目录表格行点击处理
function handleAssessmentRowClick(item) {
  console.log('点击了退化评估目录表格行:', item)
  // 显示退化评估目录信息
  ElMessageBox.alert(
    `<div style="line-height: 2;">
      <p>退化识别日期：${item.identificationDate}</p>
      <p>退化区域：${item.degradationArea}</p>
      <p>总退化面积：${item.totalArea}</p>
      <p>比例：${item.ratio}</p>
    </div>`,
    '退化评估目录信息',
    {
      confirmButtonText: '确定',
      type: 'info',
      dangerouslyUseHTMLString: true,
    }
  )
}

// 底部按钮点击处理
function handleBottomButtonClick(btnType) {
  console.log('点击了底部按钮:', btnType)
  switch (btnType) {
    case 'btn1':
      // 导出报告逻辑
      break
    case 'btn2':
      // 查看详情逻辑
      break
    case 'btn3':
      // 打印逻辑
      break
    case 'suspected':
      // 疑似退化区识别结果
      console.log('查看疑似退化区识别结果')
      break
    case 'refined':
      // 精细化退化评价识别结果
      console.log('查看精细化退化评价识别结果')
      break
  }
}

// 定义退化评估目录组件的引用
const mainFactorAnalysisRef = ref(null)

// 定义主因子分析1组件的引用
const mainFactorAnalysis1Ref = ref(null)

// 定义参照生态系统识别组件的引用
const referenceEcosystemRef = ref(null)

// 定义退化诊断报告组件的引用
const degradationDiagnosisRef = ref(null)

// 定义退化等级评价组件的引用
const degradationLevelRef = ref(null)

// 上一步按钮点击处理 - 直接返回上一步操作
function handlePrevStep() {
  console.log('点击了上一步按钮')
  console.log('当前activeButtonIndex:', activeButtonIndex.value)
  console.log('当前activeComponent:', activeComponent.value)
  console.log('buttonConfig.length:', buttonConfig.length)
  map3dUtil.clearBasicBoundaries()
  // 检查当前是否可以返回上一步
  if (activeButtonIndex.value > 0) {
    activeButtonIndex.value--
    activeComponent.value = buttonConfig[activeButtonIndex.value].component
    console.log('新的activeButtonIndex:', activeButtonIndex.value)
    console.log('新的activeComponent:', activeComponent.value)
    changeMap()
  } else {
    console.log('已经是第一个步骤')
  }
}

// 开始识别按钮点击处理
function handleStartIdentify() {
  console.log('点击了开始识别按钮')
  // 显示识别进度弹窗
  if (mainFactorDataUploadRef.value) {
    mainFactorDataUploadRef.value.showIdentifyDialog = true
    mainFactorDataUploadRef.value.startIdentify()
  }
}

// 处理识别完成事件
function handleIdentifyComplete() {
  console.log('识别完成')
  // 这里可以添加识别完成后的逻辑，如显示识别结果等


}

// 处理重新识别事件
function handleReidentify() {
  console.log('重新识别')
  // 重置识别完成状态，隐藏表格组件
  isReferenceEcosystemIdentified.value = false
  // 显示识别进度弹窗
  if (mainFactorDataUploadRef.value) {
    mainFactorDataUploadRef.value.showIdentifyDialog = true
    mainFactorDataUploadRef.value.startIdentify()
  }
}

// 处理调整参数事件
function handleAdjustParams() {
  console.log('调整参数')
  // 这里可以添加调整参数的逻辑，如显示参数调整弹窗等
}

// 处理确认识别结果事件
function handleConfirmIdentify() {
  console.log('确认识别结果')
  // 这里可以添加确认识别结果后的逻辑，如进入下一步等
  handleNextStep()
}

// 处理识别完成事件（从mainFactorDataUpload组件传递）
function handleIdentifyCompletedEvent() {
  console.log('收到识别完成事件')
  // 更新referenceEcosystem组件的状态
  if (referenceEcosystemRef.value) {
    referenceEcosystemRef.value.setIdentifyCompleted(true)
  }
  // 设置识别完成状态，用于显示表格组件
  isReferenceEcosystemIdentified.value = true
  map3dUtil.clearBasicBoundaries()
  const colors = {
    '草本1':'#ff6b6b',
    '草本2':'#4ecdc4',
    '草本3':'#ffeaa7',
    '木本1':'#45b7d1',
    '木本2':'#16ee20',
    '木本3':'#d15f45',
  }
  for(let i=0;i<repairData1.features.length;i++){
    let item = repairData1.features[i]
    item.properties.color = colors[item.properties['类型']]
    item.properties.id = i
    map3dUtil.addRepairBoundary(item)
  }
}

// 处理开始评价按钮点击
function handleStartEvaluate() {
  console.log('点击了开始评价按钮')
  // 显示评价进度弹窗
  if (mainFactorAnalysisRef.value) {
    mainFactorAnalysisRef.value.showIdentifyDialog = true
    mainFactorAnalysisRef.value.startIdentify()
  }
}

// 处理评价完成事件
function handleEvaluateComplete() {
  console.log('评价完成')
  // 这里可以添加评价完成后的逻辑，如显示评价结果等
}

// 处理重新评价按钮点击
function handleReevaluate() {
  console.log('重新评价')
  // 重置评价完成状态，隐藏表格组件
  isDegradationLevelEvaluated.value = false
  // 显示评价进度弹窗
  if (mainFactorAnalysisRef.value) {
    mainFactorAnalysisRef.value.showIdentifyDialog = true
    mainFactorAnalysisRef.value.startIdentify()
  }
}

// 处理调整参数按钮点击（退化等级评价）
function handleDegradationAdjustParams() {
  console.log('调整参数')
  // 这里可以添加调整参数的逻辑，如显示参数调整弹窗等
}

// 处理确认评价结果事件
function handleConfirmEvaluate() {
  console.log('确认评价结果')
  // 这里可以添加确认评价结果后的逻辑，如进入下一步等
  handleNextStep()
}

// 处理评价完成事件（从mainFactorAnalysis组件传递）
function handleEvaluateCompletedEvent() {
  console.log('收到评价完成事件')
  // 更新degradationLevel组件的状态
  if (degradationLevelRef.value) {
    degradationLevelRef.value.setEvaluateCompleted(true)
  }
  // 设置评价完成状态，用于显示表格组件
  isDegradationLevelEvaluated.value = true
  map3dUtil.clearBasicBoundaries()
  const colors = {
    '重度退化':'#ff4d4f',
    '中度退化':'#fa8c16',
    '轻度退化':'yellow'
  }
  for(let i=0;i<repairData2.features.length;i++){
    let item = repairData2.features[i]
    item.properties.color = colors[item.properties['退化等']]
    item.properties.id = i
    map3dUtil.addRepairBoundary(item)
  }
}

// 下一步按钮点击处理 - 直接执行下一步操作
function handleNextStep() {
  console.log('点击了下一步按钮')
  console.log('当前activeButtonIndex:', activeButtonIndex.value)
  console.log('当前activeComponent:', activeComponent.value)
  console.log('buttonConfig.length:', buttonConfig.length)

  // 其他组件，正常进入下一个步骤
  if (activeButtonIndex.value < buttonConfig.length - 1) {
    activeButtonIndex.value++
    activeComponent.value = buttonConfig[activeButtonIndex.value].component
    console.log('新的activeButtonIndex:', activeButtonIndex.value)
    console.log('新的activeComponent:', activeComponent.value)
  } else {
    console.log('已经是最后一个按钮页面')
    // 可以在这里添加完成所有步骤后的逻辑
  }
}

// 处理顶部按钮点击 - 只能按顺序点击，不能跳步
function handleTopButtonClick(index) {
  console.log('点击了顶部按钮，索引:', index)
  console.log('当前activeButtonIndex:', activeButtonIndex.value)
  // 只能点击当前步骤或之前的步骤，不能跳步
  if (index <= activeButtonIndex.value) {
    activeButtonIndex.value = index
    activeComponent.value = buttonConfig[index].component
    console.log('切换到按钮索引:', index)
    changeMap()
  }
}

// 底部按钮点击处理 - 切换显示不同的数据列表
function bottomChangeBtn(id) {
  console.log('点击了底部按钮，ID:', id)
  closeLayer()
  btnId.value = id

  // 切换当前按钮的选中状态
  const currentBtn = btnList.value.find((btn) => btn.id === id)
  if (currentBtn) {
    currentBtn.show = !currentBtn.show

    // 如果当前按钮显示，则隐藏其他按钮
    if (currentBtn.show) {
      btnList.value.forEach((btn) => {
        if (btn.id !== id) {
          btn.show = false
        }
      })
    }

    // 设置显示列表的状态
    showList.value = currentBtn.show

    // 根据按钮ID加载对应的数据
    loadDataByBtnId(id, currentBtn.show)
  }
}

// 根据按钮ID加载对应的数据
function loadDataByBtnId(id, show) {
  if (!show) {
    // 如果按钮隐藏，清空对应的数据列表
    switch (id) {
      case 0: // 卫星数据
        satelliteDataList.value = []
        break
      case 1: // 倾斜模型
        uavModelList.value = []
        break
      case 2: // 生态参量
        landList.value = []
        break
    }
    return
  }

  // 根据按钮ID加载对应的数据
  switch (id) {
    case 0: // 卫星数据
      console.log('加载卫星数据')
      // 这里可以添加加载卫星数据的API调用
      // 暂时使用模拟数据
      satelliteDataList.value = []
      break
    case 1: // 倾斜模型
      console.log('加载倾斜模型数据')
      // 这里可以添加加载倾斜模型数据的API调用
      // 暂时使用模拟数据
      uavModelList.value = []
      break
    case 2: // 生态参量
      console.log('加载生态参量数据')
      // 这里可以添加加载生态参量数据的API调用
      // 暂时使用模拟数据
      landList.value = []
      break
  }
}

// 筛选卫星数据
function filterSatellite(value) {
  console.log('筛选卫星数据:', value)
  // 这里可以添加筛选逻辑
}

// 添加卫星图层
function addWms(item, index, status) {
  console.log('添加卫星图层:', item, index, status)
  colorIndex.value = index
  // 这里可以添加添加卫星图层的逻辑
}

// 关闭图层
function closeLayer() {
  console.log('关闭图层')
  // 这里可以添加关闭图层的逻辑
}

// 添加3D模型
function add3Dtiles(item, index) {
  console.log('添加3D模型:', item, index)
  colorIndex.value = index
  // 这里可以添加添加3D模型的逻辑
}

// 添加生态参量
function addEcological(item, index) {
  console.log('添加生态参量:', item, index)
  colorIndex.value = index
  // 这里可以添加添加生态参量的逻辑
}

// 关闭生态参量
function closeEcological() {
  console.log('关闭生态参量')
  // 这里可以添加关闭生态参量的逻辑
}

// 获取回调状态文本
function getCallbackStatus(status) {
  switch (status) {
    case 0:
      return '处理中'
    case 1:
      return '成功'
    case 2:
      return '失败'
    default:
      return '未知状态'
  }
}

// 路由对象
const route = useRoute()
const router = useRouter()

// 地图对象获取 proxy.$map3d.mapInstance
let mapInstance, map3dUtil

// 重置所有状态
const resetAllStates = () => {
  console.log('重置所有状态')
  // 重置步骤索引
  activeButtonIndex.value = 0
  // 重置激活组件
  activeComponent.value = 'diagnosisArea'
  // 重置识别完成状态
  isReferenceEcosystemIdentified.value = false
  // 重置评价完成状态
  isDegradationLevelEvaluated.value = false
  // 重置左侧菜单折叠状态
  isLeftCollapsed.value = false
  // 重置当前选中的菜单项
  choiceIndex.value = 0
  // 重置边界类型
  boundaryType.value = 'default'
  // 重置底部数据列表显示控制
  showList.value = false
  // 重置当前选中的底部按钮ID
  btnId.value = 0
  // 重置当前选中的列表项索引
  colorIndex.value = 0
  // 重置按钮显示状态
  btnList.value.forEach((btn) => {
    btn.show = false
  })
  // 重置卫星类型选择
  satelliteTypes.value = []
  // 重置选中的评价区域选择选项
  selectedEvaluationOption.value = null
  // 重置选中的参照生态系统识别选项
  selectedReferenceEcosystemOption.value = null
  // 重置选中的退化等级评价选项
  selectedDegradationLevelOption.value = null
  // 重置选中的退化评估目录选项
  selectedDegradationAssessmentOption.value = null
  // 重置数据列表
  satelliteDataList.value = []
  uavModelList.value = []
  landList.value = []

}
//加载默认边界
const loadBasic = ()=>{
  for(let i=0;i<basicData.features.length;i++){
    map3dUtil.addBasicBoundary(basicData.features[i])

  }
}
const changeMap = ()=>{
  if(activeButtonIndex.value===0){
    loadBasic()
  }else if(activeButtonIndex.value===1){
    const colors = {
      '草本1':'#ff6b6b',
      '草本2':'#4ecdc4',
      '草本3':'#ffeaa7',
      '木本1':'#45b7d1',
      '木本2':'#16ee20',
      '木本3':'#d15f45',
    }
    for(let i=0;i<repairData1.features.length;i++){
      let item = repairData1.features[i]
      item.properties.color = colors[item.properties['类型']]
      item.properties.id = i
      map3dUtil.addRepairBoundary(item)
    }
  }else if(activeButtonIndex.value>=2){
    const colors = {
      '重度退化':'#ff4d4f',
      '中度退化':'#fa8c16',
      '轻度退化':'yellow'
    }
    for(let i=0;i<repairData2.features.length;i++){
      let item = repairData2.features[i]
      item.properties.color = colors[item.properties['退化等']]
      item.properties.id = i
      map3dUtil.addRepairBoundary(item)
    }
  }
}
// 监听路由变化，当离开当前页面时重置状态
watch(
  route,
  (newRoute, oldRoute) => {
    console.log('路由变化:', oldRoute.path, '->', newRoute.path)
    // 检查是否离开当前模块
    if (
      oldRoute.path.includes('/ecological-degradation/level') &&
      !newRoute.path.includes('/ecological-degradation/level')
    ) {
      resetAllStates()
    }
  },
  { deep: true }
)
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
  loadBasic()
  // // 初始化地图工具类
  // import('@/views/ecological-degradation/utils/map.js').then((module) => {
  //   map3dUtil = new module.default(map)
  //   // 初始绘制边界
  //   map3dUtil.renderBoundaries()
  // })
})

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
    // 每次激活时重新绘制边界
    // if (map3dUtil) {
    //   map3dUtil.renderBoundaries()
    // }
    changeMap()
  }
})

onDeactivated(() => {
  // 在这里清除本页面地图中的的加载内容
  console.log('组件被停用')
  // 清除边界
  if (map3dUtil) {
    map3dUtil.clearBoundaries()
    map3dUtil.clearBasicBoundaries()

  }
})

watch(route, (newRoute) => {
  console.log(newRoute.query)
})
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  padding: 8px 0px;
  position: relative;

  // 底部数据列表和按钮样式
  .bottom-change-div {
    position: absolute;
    bottom: 100px;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 120px;
    pointer-events: auto;
    z-index: 100;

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

      .filter-div {
        position: absolute;
        height: 40px;
        width: 200px;
        top: -40px;
        right: 7%;
        z-index: 101;
      }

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
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding: 0px 5px;
          box-sizing: border-box;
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
  }

  .bottom-btn-div {
    position: absolute;
    bottom: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    pointer-events: auto;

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
      display: flex;
      align-items: center;
      justify-content: center;
    }

    > div:active {
      scale: 0.9;
    }
  }

  // 顶部步骤导航样式
  .top-steps {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 30px;
    gap: 0;
    pointer-events: auto;
    padding: 0 20px;
    width: 100%;
  }

  .custom-steps {
    width: 100%;
    max-width: 1600px;
    margin: 0 auto;
    display: flex;
    justify-content: center;
  }

  // 使用CSS变量定制el-steps主题颜色
  :deep(.el-steps) {
    --el-steps-process-color: #00d361;
    --el-steps-success-color: #00d361;
    --el-steps-text-color: #c8c9cc;
    --el-steps-process-text-color: #00d361;
    --el-steps-success-text-color: #00d361;
    --el-color-primary: #00d361;
    --el-color-success: #00d361;
  }

  :deep(.el-step__description) {
    font-size: 14px;
    font-family: PangMen;
    color: rgba(200, 201, 204, 0.7);
    transition: all 0.3s ease;
    white-space: nowrap;
  }
  // 确保步骤内容居中
  :deep(.el-steps__items) {
    justify-content: center;
  }

  // 调整步骤项间距，使用动态间距
  :deep(.el-step) {
    flex: 0 0 auto;
  }

  // 步骤项样式
  :deep(.el-step) {
    cursor: pointer;
    transition: all 0.3s ease;
  }

  // 步骤标题样式
  :deep(.el-step__title) {
    font-size: 18px;
    font-family: PangMen;
    color: rgba(200, 201, 204, 0.7);
    transition: all 0.3s ease;
    white-space: nowrap;
  }

  // 等待状态样式
  :deep(.el-step.is-wait) {
    :deep(.el-step__title) {
      color: rgba(200, 201, 204, 0.7);
    }

    :deep(.el-step__icon) {
      background: rgba(26, 47, 74, 0.9);
      border: 2px solid rgba(0, 211, 97, 0.6);
      color: #00d361;
    }

    :deep(.el-step__line-inner) {
      background: rgba(0, 211, 97, 0.3);
    }
  }

  // 处理中状态样式
  :deep(.el-step.is-process) {
    :deep(.el-step__title) {
      color: #00d361;
      font-weight: bold;
      text-shadow: 0 0 10px rgba(0, 211, 97, 0.3);
    }

    :deep(.el-step__icon) {
      background: linear-gradient(135deg, #00d361, #00b853) !important;
      border-color: #00d361;
      color: #ffffff;
      box-shadow: 0 0 20px rgba(0, 211, 97, 0.6);
    }

    :deep(.el-step__line-inner) {
      background: linear-gradient(90deg, #00d361, #00b853);
    }
  }

  // 成功状态样式
  :deep(.el-step.is-success) {
    :deep(.el-step__title) {
      color: #00d361;
    }

    :deep(.el-step__icon) {
      background: linear-gradient(135deg, #00d361, #00b853);
      border-color: #00d361;
      color: #ffffff;
    }

    :deep(.el-step__line-inner) {
      background: linear-gradient(90deg, #00d361, #00b853);
    }
  }

  // 步骤图标样式
  :deep(.el-step__icon) {
    width: 40px;
    height: 40px;
    font-size: 20px;
    font-weight: bold;
    transition: all 0.3s ease;
  }

  // 悬停效果
  :deep(.el-step):hover {
    :deep(.el-step__title) {
      color: #00d361;
    }

    :deep(.el-step__icon) {
      transform: scale(1.1);
    }
  }

  // 主体内容区域

  // 右下角下一步按钮样式
  .next-step-button {
    position: absolute;
    bottom: 20px;
    right: 20px;
    z-index: 100;
    pointer-events: auto;

    .next-btn {
      width: fit-content;
      padding: 10px 20px;
      height: 36px;
      line-height: 40px;
      margin: 0px 20px;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 20px;
      font-family: PangMen;
      cursor: pointer;
      pointer-events: auto;
      position: relative;
      transition: all 0.3s ease;
      background: transparent;
      border: none;
      color: #fff;

      // 使用与智能决策相同的背景图片
      background-image: url('@/assets/images/bi/bg-btn.png');
      background-size: 100% 100%;
      color: #fff;
      opacity: 1;

      &:hover {
        background-image: url('@/assets/images/bi/bg-btn1.png');
        background-size: 100% 100%;
        color: #04c47d;
        transform: translateY(-2px);
      }

      &:active {
        scale: 0.9;
      }
    }
  }

  // 手动选择弹窗样式 - 优化后
  .dark-dialog {
    --el-dialog-background-color: rgba(10, 25, 41, 0.98);
    --el-dialog-border-color: rgba(0, 211, 97, 0.6);
    --el-dialog-title-color: #ffffff;
    color: #c8c9cc;
    --el-tabs-nav-wrap-padding: 0 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(0, 211, 97, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.08);
    border-radius: 14px;
    overflow: hidden;
    backdrop-filter: blur(12px);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  // 对话框头部样式优化
  :deep(.el-dialog__header) {
    padding: 20px;
    background: linear-gradient(
      135deg,
      rgba(0, 211, 97, 0.15) 0%,
      rgba(0, 176, 80, 0.08) 100%
    );
    border-bottom: 2px solid #00d361;
    margin: 0;
  }

  // 对话框内容区样式优化
  :deep(.el-dialog__body) {
    padding: 0;
    background-color: rgba(10, 25, 41, 0.8);
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 10px;
    padding: 0 20px;
  }

  /* 手动选择弹窗标题样式 - 使用:deep确保样式能应用到append-to-body的弹窗 */
  :deep(.custom-header) {
    text-align: center;
    font-size: 24px;
    font-weight: bold;
    color: #00d361;
    margin-bottom: 20px;
    font-family: PangMen;
    padding: 10px 0;
    background: linear-gradient(
      135deg,
      rgba(0, 211, 97, 0.1) 0%,
      rgba(0, 176, 80, 0.05) 100%
    );
    border-bottom: 2px solid #00d361;
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 15px;
    padding: 20px;
    border-top: 1px solid rgba(0, 211, 97, 0.2);
    background-color: rgba(10, 25, 41, 0.5);
  }

  // 手动选择 tabs 样式优化
  .manual-selection-tabs {
    margin-top: 0;
    padding: 0;

    :deep(.el-tabs__header) {
      margin: 0;
      padding: 0;
      background: linear-gradient(
        135deg,
        rgba(0, 211, 97, 0.1) 0%,
        rgba(0, 176, 80, 0.05) 100%
      );
      border-bottom: 2px solid rgba(0, 211, 97, 0.3);
    }

    :deep(.el-tabs__nav) {
      padding: 0 20px;
      margin: 0;
    }

    :deep(.el-tabs__item) {
      color: rgba(200, 201, 204, 0.7);
      font-weight: 600;
      padding: 15px 24px;
      font-size: 16px;
      transition: all 0.3s ease;

      &:hover {
        color: #00d361;
        background-color: rgba(0, 211, 97, 0.1);
      }

      &.is-active {
        color: #00d361;
        background-color: rgba(0, 211, 97, 0.15);
        border-bottom: 3px solid #00d361;
      }
    }

    :deep(.el-tabs__content) {
      padding: 20px;
    }
  }

  // 绘制标签页样式优化
  .draw-tab-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 0;
  }

  // 绘制控制区样式优化
  .draw-controls {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;
    flex-wrap: wrap;
    padding: 18px 24px;
    background: linear-gradient(
      135deg,
      rgba(0, 211, 97, 0.12) 0%,
      rgba(0, 176, 80, 0.08) 100%
    );
    border-radius: 10px;
    border: 1px solid rgba(0, 211, 97, 0.3);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
  }

  // 地图容器样式优化
  .map-container {
    height: 420px;
    border: 1px solid rgba(0, 211, 97, 0.4);
    border-radius: 12px;
    overflow: hidden;
    background: linear-gradient(
      135deg,
      rgba(26, 47, 74, 0.9) 0%,
      rgba(10, 25, 41, 0.95) 100%
    );
    box-shadow: inset 0 2px 12px rgba(0, 0, 0, 0.4),
      0 4px 20px rgba(0, 211, 97, 0.1);
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 1px;
      background: linear-gradient(
        90deg,
        transparent,
        rgba(0, 211, 97, 0.5),
        transparent
      );
      opacity: 0.7;
    }
  }

  // 地图占位符样式优化
  .map-placeholder {
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    color: rgba(200, 201, 204, 0.6);
    background: linear-gradient(
      135deg,
      rgba(26, 47, 74, 0.9) 0%,
      rgba(10, 25, 41, 0.95) 100%
    );
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 80px;
      height: 80px;
      margin: -40px 0 0 -40px;
      background: radial-gradient(
        circle,
        rgba(0, 211, 97, 0.15) 0%,
        transparent 70%
      );
      animation: pulse 2s ease-in-out infinite;
    }

    p {
      position: relative;
      z-index: 1;
      margin: 8px 0;
      font-size: 18px;
      font-weight: 600;

      &.hint {
        font-size: 14px;
        color: rgba(200, 201, 204, 0.5);
        margin-top: 15px;
        max-width: 80%;
        text-align: center;
        line-height: 1.6;
      }
    }
  }

  // 动画效果
  @keyframes pulse {
    0% {
      transform: scale(0.8);
      opacity: 0.6;
    }
    50% {
      transform: scale(1.2);
      opacity: 0;
    }
    100% {
      transform: scale(0.8);
      opacity: 0.6;
    }
  }

  // 上传标签页样式优化
  .upload-tab-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 0;
  }

  // 上传说明样式优化
  .upload-instructions {
    padding: 20px;
    background: linear-gradient(
      135deg,
      rgba(0, 211, 97, 0.12) 0%,
      rgba(0, 176, 80, 0.08) 100%
    );
    border-radius: 10px;
    border: 1px solid rgba(0, 211, 97, 0.3);
    font-size: 15px;
    line-height: 1.7;
    color: rgba(200, 201, 204, 0.9);
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  }

  // 上传区域样式优化
  .upload-box {
    width: 100%;
    height: 240px;
    border: 2px dashed rgba(0, 211, 97, 0.6);
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    background: linear-gradient(
      135deg,
      rgba(26, 47, 74, 0.7) 0%,
      rgba(10, 25, 41, 0.8) 100%
    );
    margin: 0 auto;
    box-shadow: inset 0 2px 12px rgba(0, 0, 0, 0.3),
      0 4px 20px rgba(0, 0, 0, 0.15);
    border-image: linear-gradient(
        135deg,
        rgba(0, 211, 97, 0.6),
        rgba(0, 176, 80, 0.4)
      )
      1;

    &:hover {
      background: linear-gradient(
        135deg,
        rgba(0, 211, 97, 0.15) 0%,
        rgba(0, 176, 80, 0.1) 100%
      );
      border-color: #00d361;
      box-shadow: inset 0 2px 16px rgba(0, 211, 97, 0.2),
        0 6px 25px rgba(0, 211, 97, 0.2);
      transform: translateY(-3px);
      border-image: linear-gradient(135deg, #00d361, #00b853) 1;
    }
  }

  // 上传图标样式优化
  .upload-icon {
    font-size: 64px;
    margin-bottom: 20px;
    color: rgba(0, 211, 97, 0.5);
    transition: all 0.4s ease;
    text-shadow: 0 0 20px rgba(0, 211, 97, 0.3);
  }

  .upload-box:hover .upload-icon {
    color: #00d361;
    transform: scale(1.2) rotate(5deg);
    text-shadow: 0 0 30px rgba(0, 211, 97, 0.5);
  }

  // 文件输入样式
  .file-input {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
    z-index: 10;
  }

  // 已上传文件信息样式优化
  .uploaded-file-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    background: linear-gradient(
      135deg,
      rgba(33, 150, 243, 0.15) 0%,
      rgba(25, 118, 210, 0.1) 100%
    );
    border-radius: 10px;
    border: 1px solid rgba(33, 150, 243, 0.4);
    margin-top: 20px;
    box-shadow: 0 4px 16px rgba(33, 150, 243, 0.15);
    transition: all 0.3s ease;
  }

  .uploaded-file-info:hover {
    box-shadow: 0 6px 20px rgba(33, 150, 243, 0.25);
    transform: translateY(-2px);
  }

  .uploaded-file-info p {
    margin: 0;
    color: #64b5f6;
    font-weight: 600;
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 400px;
  }

  // 按钮样式优化
  :deep(.el-button) {
    font-weight: 600;
    border-radius: 6px;
    padding: 8px 20px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    font-family: 'Microsoft YaHei', sans-serif;
  }

  :deep(.el-button--primary) {
    background: linear-gradient(135deg, #00d361 0%, #00b853 100%);
    border: none;
    box-shadow: 0 4px 15px rgba(0, 211, 97, 0.3);

    &:hover {
      background: linear-gradient(135deg, #00c853 0%, #00a845 100%);
      box-shadow: 0 6px 20px rgba(0, 211, 97, 0.4);
      transform: translateY(-2px);
    }

    &:active {
      transform: translateY(0);
      box-shadow: 0 3px 10px rgba(0, 211, 97, 0.3);
    }
  }

  :deep(.el-button--default) {
    background: linear-gradient(
      135deg,
      rgba(255, 255, 255, 0.1) 0%,
      rgba(255, 255, 255, 0.05) 100%
    );
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #c8c9cc;

    &:hover {
      background: linear-gradient(
        135deg,
        rgba(255, 255, 255, 0.15) 0%,
        rgba(255, 255, 255, 0.08) 100%
      );
      border-color: rgba(255, 255, 255, 0.3);
      color: #fff;
    }
  }

  // 标签页样式优化 - 参考 second-step.vue
  :deep(.el-tabs__header) {
    margin: 0;
    border-bottom: 1px solid rgba(0, 211, 97, 0.2);
  }

  :deep(.el-tabs__nav) {
    padding: 0;
  }

  :deep(.el-tabs__item) {
    color: rgba(200, 201, 204, 0.7);
    font-weight: 500;
    padding: 12px 24px;
    margin-right: 0;
    transition: all 0.3s ease;

    &:hover {
      color: #00d361;
      background-color: rgba(0, 211, 97, 0.05);
    }

    &.is-active {
      color: #00d361;
      background-color: rgba(0, 211, 97, 0.1);
      border-bottom: 3px solid #00d361;
    }
  }

  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }

  // 标签页内容样式
  :deep(.el-tabs__content) {
    padding: 20px 0;
  }

  // 滚动条样式
  :deep(.el-tabs__content) {
    max-height: 500px;
    overflow-y: auto;

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-track {
      background: rgba(0, 211, 97, 0.1);
      border-radius: 4px;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(0, 211, 97, 0.5);
      border-radius: 4px;

      &:hover {
        background: rgba(0, 211, 97, 0.7);
      }
    }
  }

  // 下拉菜单选中项高亮样式
  :deep(.dropdown-item-selected) {
    background-color: rgba(0, 211, 97, 0.1);
    color: #00d361;
    font-weight: bold;
  }
}
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px;
  overflow: hidden;
  position: relative;

  /* 评价区域选择容器样式 */
  .diagnosis-area-container,
  .reference-ecosystem-container,
  .degradation-level-container {
    position: absolute;
    top: 8%;
    left: 50%;
    transform: translateX(-50%);
    z-index: 50;
    pointer-events: auto;
    width: fit-content;
    max-width: 100%;
    white-space: nowrap;
  }

  .homepage-left {
    width: 450px;
    height: 100%;
    display: flex;
    .menu {
      height: 100%;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      justify-content: center;
      .menu-child {
        width: 40px;
        height: 110px;
        background-size: 100% 100%;
        margin-bottom: 10px;
        cursor: pointer;
        pointer-events: auto;
        writing-mode: vertical-lr;
        text-orientation: upright;
        font-family: PangMen;
        color: #c8c9cc;
        font-size: 20px;
        text-align: center;
        padding-left: 5px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 211, 97, 0.1);
        border-radius: 4px;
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
    }
  }
  .homepage-middle {
    flex: 1;
    position: relative;
    .bottom-btn-div {
      position: fixed;
      bottom: 40px;
      left: 50%;
      transform: translate(-50%, -50%);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 50;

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
        width: fit-content;
        padding: 0 20px;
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
  }
  .homepage-right {
    width: 400px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}
</style>
