<template>
  <div class="module">
    <!-- ======================== 左侧父课题侧边栏 ======================== -->
    <div class="sidebar-left" v-show="!compareStart">
      <div class="menu">
        <!-- 工程总览按钮 - 固定在第一位 -->
        <!-- 点击后触发toggleShowAllTopics()，切换工程总览模式 -->
        <div
          @click="toggleShowAllTopics"
          :style="{ color: showAllTopicsMode ? 'orange' : '#C8C9CC' }"
          class="menu-child">
          工程总览
        </div>

        <!-- 四大父课题按钮 - 循环渲染 -->
        <!-- 数据源：topBtnList，包含4个父课题按钮的配置 -->
        <div
          v-for="(btn, index) in topBtnList"
          :key="index"
          @click="topChangeBtn(btn.id)"
          :style="{ color: btn.show ? 'orange' : '#C8C9CC' }"
          class="menu-child">
          {{ btn.name }}
        </div>
      </div>
      <!-- ======================== 左侧浮动面板：工程总览或父课题详情 ======================== -->
      <!-- 显示条件：
          1. showAllTopicsMode=true 时，显示工程总览组件（ProjectOverview）
          2. showAllTopicsMode=false 且 parentTopicNow.topicName != '' 时，显示父课题详情（TopicDetails）
          位置：绝对定位，top: 8px, left: 55px（紧贴左侧按钮栏右边）
          尺寸：宽度350px，最大高度calc(100vh - 80px)，超出部分可滚动
      -->
      <div v-if="showAllTopicsMode || (parentTopicNow.topicName != '' && isDetailPage) " class="parent-topic-float-panel">
        <!-- 工程总览组件 - 显示4个父课题的总览信息 -->
        <!-- 事件说明：
            @showTopicDetail：点击课题卡片，固定显示课题详情
            @showTopicDetailTemporary：悬停课题卡片，临时显示课题详情
            @hideTopicDetail：鼠标离开课题卡片，隐藏课题详情（如果未被固定）
        -->
        <ProjectOverview
          v-if="showAllTopicsMode"
          @showTopicDetail="handleShowTopicDetail"
          @showTopicDetailTemporary="handleShowTopicDetailTemporary"
          @hideTopicDetail="handleHideTopicDetail"
          @updateTopicList="updateTopicList" />

        <!-- 父课题详情组件 - 显示单个父课题的详细信息 -->
        <!-- Props说明：
            :topic - 传入当前父课题数据对象
            事件说明：
            @closeViewTopic - 关闭课题详情，返回总览
            @showHistory - 显示/隐藏历史数据面板
        -->
        <TopicDetails
          style="display: none;"
          v-else
          :topic="parentTopicNow"
          @closeViewTopic="closeTopicDetails"
          @showHistory="showOrHideHistory"
          @updateSubTopic="updateSubTopic"
          @updateIndicator="updateIndicator">
        </TopicDetails>
        <!-- 子工程列表 -->
        <TopicsList
          v-if="topicsListShow"
          ref="topicsListRef"
          :showCloseBtn="showAllTopicsMode"
          :childTopics='childTopicInfo'
          :currentIndicator="currentIndicator"
          @closeTopics="closeTopicsList"
        >
        </TopicsList>
      </div>
    </div>
    <div class="sidebar-left" v-show="compareStart"></div>
    <!-- ======================== 量测工具栏 ======================== -->
    <Instrument
      :class="compareStart ? 'projectInsCopyMap' : 'projectIns' "
      @changeBtnParent="handleMeasureCommand"
      @showOrhideIot="showOrhideIot"
      @init="initCamera"
      :isOutline="isOutlineMode"
      @changeOutline="toggleOutlineMode">
    </Instrument>
    <!-- ======================== 右侧课题信息面板（工程总览模式专用） ======================== -->
    <div v-if="showAllTopicsMode && parentTopicNow.topicName != '' && parentTopicNow.detail" class="overview-topic-detail-panel">
      <div class="topic-info-card">
        <!-- 卡片头部：课题名称 + 颜色标识 + 关闭按钮 -->
        <div class="topic-card-header">
          <div class="topic-card-title">
            {{ parentTopicNow.topicName }}
            <!-- 颜色标识：用于在地图上区分不同课题 -->
            <span
              class="color-indicator"
              :style="{ backgroundColor: parentTopicNow.color }"></span>
          </div>
          <!-- 关闭按钮：点击后强制关闭面板并重置固定状态 -->
          <el-icon class="close-icon" @click="handleCloseTopicDetail"
            ><Close
          /></el-icon>
        </div>

        <!-- 卡片主体：课题基本信息和任务指标列表 -->
        <div class="topic-card-body">
          <!-- 示范面积信息 -->
          <div class="info-item" v-if="parentTopicNow.detail.topicArea">
            <span class="info-label">示范面积：</span>
            <span class="info-value">{{
              parentTopicNow.detail.topicArea+' 公顷' || '500公顷'
            }}</span>
          </div>
          <div class="info-item" v-if="parentTopicNow.detail.topicBegin">
            <span class="info-label">开始时间：</span>
            <span class="info-value">{{
              parentTopicNow.detail.topicBegin
            }}</span>
          </div>
          <div class="info-item" v-if="parentTopicNow.detail.topicEnd">
            <span class="info-label">结束时间：</span>
            <span class="info-value">{{ parentTopicNow.detail.topicEnd }}</span>
          </div>
          <div class="info-item" v-if="parentTopicNow.detail.topicEnd">
            <span class="info-label">子工程数量：</span>
            <span class="info-value">{{ parentTopicNow.detail.subTopicList.length }} 个</span>
          </div>
          <!-- 课题说明（可选） -->
          <div class="info-item" v-if="parentTopicNow.description">
            <span class="info-label">说明：</span>
            <span class="info-text">{{ parentTopicNow.description }}</span>
          </div>
          <!-- 任务指标列表区域 -->
          <!-- 显示条件：当前课题配置了任务指标数据 -->
          <!-- 数据来源：parentTopicNow.indicators数组，每个指标包含name和childId -->
          <div
            v-if="
              parentTopicNow.detail.indexNotes &&
              parentTopicNow.detail.indexNotes.length > 0
            "
            class="indicators-section">
            <div class="section-title">任务指标</div>
            <div class="indicator-list">
              <!-- 循环渲染每个任务指标 -->
              <div
                class="indicator-item"
                v-for="(indicator, index) in parentTopicNow.detail.indexNotes"
                :key="index">
                <el-icon size="12" color="#00d361"><CircleCheck /></el-icon>
                <span class="indicator-name">{{ indicator }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- ======================== 右侧课题信息面板（工程总览模式专用） ======================== -->
    <div v-if="topicsListShow && topicsParentShow && !showAllTopicsMode" class="right-topic-detail-panel">
      <div class="topic-info-card">
        <!-- 卡片头部：课题名称 + 颜色标识 + 关闭按钮 -->
        <div class="topic-card-header">
          <div class="topic-card-title">
            {{ parentTopicNow.topicName }}
          </div>
          <!-- 关闭按钮：点击后强制关闭面板并重置固定状态 -->
          <el-icon class="close-icon" @click="closeTopicsParent"
            ><Close
          /></el-icon>
        </div>

        <!-- 卡片主体：课题基本信息和任务指标列表 -->
        <div class="topic-card-body">
          <!-- 示范面积信息 -->
          <div class="info-item" v-if="parentTopicNow.detail.topicArea">
            <span class="info-label">示范面积：</span>
            <span class="info-value">{{
              parentTopicNow.detail.topicArea+' 公顷' || '500公顷'
            }}</span>
          </div>
          <div class="info-item" v-if="parentTopicNow.detail.topicBegin">
            <span class="info-label">开始时间：</span>
            <span class="info-value">{{
              parentTopicNow.detail.topicBegin
            }}</span>
          </div>
          <div class="info-item" v-if="parentTopicNow.detail.topicEnd">
            <span class="info-label">结束时间：</span>
            <span class="info-value">{{ parentTopicNow.detail.topicEnd }}</span>
          </div>
          <div class="info-item" v-if="parentTopicNow.detail.topicEnd">
            <span class="info-label">子工程数量：</span>
            <span class="info-value">{{ parentTopicNow.detail.subTopicList.length }} 个</span>
          </div>
          <!-- 课题说明（可选） -->
          <div class="info-item" v-if="parentTopicNow.description">
            <span class="info-label">说明：</span>
            <span class="info-text">{{ parentTopicNow.description }}</span>
          </div>
          <!-- 任务指标列表区域 -->
          <!-- 显示条件：当前课题配置了任务指标数据 -->
          <!-- 数据来源：parentTopicNow.indicators数组，每个指标包含name和childId -->
          <div
            v-if="
              parentTopicNow.detail.indexNotes &&
              parentTopicNow.detail.indexNotes.length > 0
            "
            class="indicators-section">
            <div class="section-title">任务指标</div>
            <div class="indicator-list">
              <!-- 循环渲染每个任务指标 -->
              <div
                class="indicator-item"
                v-for="(indicator, index) in parentTopicNow.detail.indexNotes"
                :key="index">
                <el-icon size="12" color="#00d361"><CircleCheck /></el-icon>
                <span class="indicator-name">{{ indicator }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- ======================== 中间主体区域 ======================== -->
    <div class="homepage-middle">
      <!-- ========== 顶部任务指标按钮区域 ========== -->
      <!-- 父课题详情模式：显示当前父课题的任务指标按钮（横向排列） -->
      <!-- 显示条件：showAllTopicsMode = false 且 currentIndicators.length > 0 -->
      <!-- 数据来源：currentIndicators数组，来自当前父课题的indicators配置 -->
      <!-- 功能：点击指标按钮后，会加载对应子课题的详细数据和图表 -->
      <div
        class="top-children-div"
        v-if="!showAllTopicsMode && monitoringIndicators.length > 0 && !compareStart">
        <div
          v-for="(indicator, index) in monitoringIndicators"
          :key="index"
          @click="choiceIndicator(indicator, index)"
          :class="[
            'child-topic-btn',
            choiceChildIndex === index ? 'child-topic-active' : '',
          ]">
          {{ indicator.indexName }}
        </div>
      </div>

      <!-- ========== 底部数据面板区域 ========== -->
      <!-- 卫星历史高清影像数据面板 -->
      <div class="bottom-content" v-show="btnId == 1">
        <div class="filter-div">
          <el-cascader
            v-model="satelliteTypes"
            :options="cascaderOptions"
            style="background-color: #304156; border-radius: 5px"
            :props="props"
            clearable
            @change="filterSatellite" />
        </div>
        <div class="bottom-content-title">卫星历史高清影像数据</div>
        <div class="bottom-content-div">
          <div
            v-for="(item, index) in satelliteDataList"
            :key="index"
            :style="{
              borderColor:
                activeSatelliteId === item.satelliteId ? 'orange' : '#409eff',
              color:
                activeSatelliteId === item.satelliteId
                  ? 'orange'
                  : '',
            }"
            @click="addWms(item, index, item.callBackStatus)"
            class="bottom-content-div-child">
            <div>{{ item.satelliteType }}</div>
            <div>{{ item.dataTime }}</div>
            <div>{{ item.productName }}</div>
            <div
              class="close-btn"
              v-if="activeSatelliteId === item.satelliteId"
              @click.stop="closeLayer">
              <el-icon>
                <SwitchButton />
              </el-icon>
              关闭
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
      </div>
      <!-- 无人机倾斜模型历史数据面板 -->
      <div class="bottom-content" v-show="btnId == 2">
        <div class="bottom-content-title">无人机倾斜模型历史数据</div>
        <div class="bottom-content-div">
          <div
            v-for="(item, index) in uavModelList"
            :key="index"
            :style="{
              borderColor: colorIndex == index ? 'orange' : '#409eff',
              color: colorIndex == index ? 'orange' : '',
            }"
            @click="add3Dtiles(item, index)"
            class="bottom-content-div-child">
            <div>三维模型</div>
            <div>{{ item.uavTime }}</div>
            <div>{{ item.uavName }}</div>
            <div
              class="close-btn"
              v-if="colorIndex == index"
              @click.stop="closeLayer">
              <el-icon>
                <SwitchButton />
              </el-icon>
              关闭
            </div>
          </div>
        </div>
      </div>
      <!-- 遥感影像时期数据面板 - 植物生物量 -->
      <plantDiversity
        v-if="plantShow"
        :childTopics="currentIndicator"
        ref="plantDiversityRef"
        @addEcologicalData="addEcologicalData"
        @clearEcological="clearEcological"
      >
      </plantDiversity>
      <!-- 土壤容重添加 ttt -->
      <soildenAdd @deleteloadPoint="deleteloadPoint" @loadPoint="loadPoint" @addpointn="addpointn" :lnglatninfo="lnglatninfo" :ponintinfo="ponintinfo" :childTopics="childTopicInfo" :monitorIndexId="soilbulk" v-if="soilbulk == 5"></soildenAdd>
      <!-- 显示条件：btnId == 3 -->
      <!-- 触发时机：点击"植物生物量"指标按钮时自动显示 -->
      <!-- 功能：选择不同时期的遥感影像数据，查看植物生物量变化 -->
      <div class="bottom-content" v-if="btnId == 3">
        <div class="bottom-content-title">遥感影像时期数据 - 植物生物量</div>
        <!-- 时期选择卡片区域 -->
        <div class="period-selection">
          <!-- 循环渲染每个时期选项 -->
          <!-- 数据来源：biomassRemoteSensingPeriods数组，包含3个时期（4月、8月、11月） -->
          <div
            v-for="(period, index) in biomassRemoteSensingPeriods"
            :key="index"
            @click="selectBiomassPeriod(period)"
            :class="[
              'period-item',
              { active: selectedBiomassPeriod === period.value },
            ]">
            <div class="period-label">{{ period.label }}</div>
            <div class="period-date">{{ period.date }}</div>
          </div>
        </div>
      </div>
      <!--粉尘数据      -->
      <template v-if="dustInfo">
        <dust-view ref="dustRef" :sensorInfo="dustInfo" :currentIndicator="currentIndicator" @close="closeDust"></dust-view>
      </template>

      <!-- ========== 底部功能按钮栏 ========== -->
      <div class="bottom-btn-div">
        <!-- 卫星数据和倾斜模型按钮（动态按钮列表） -->
        <div
          v-for="(btn, index) in btnList"
          :key="index"
          @click="bottomChangeBtn(btn.id)"
          :class="btn.show ? 'choiceBg' : 'bg'">
          <img :src="btn.iconUrl" width="20px" />&nbsp;
          <div>{{ btn.name }}</div>
        </div>
        <!-- 卷帘对比按钮 -->
        <div
          @click="showCompareDialog('roller')"
          :class="showDialog && compareType === 'roller' ? 'choiceBg' : 'bg'">
          <img src="/img/bi/stzl.png" width="20px" />&nbsp;
          <div>
            {{
              showDialog && compareType === 'roller' ? '结束对比' : '卷帘对比'
            }}
          </div>
        </div>
        <!-- 分屏对比按钮 -->
        <div
          @click="showCompareDialog('sideBySide')"
          :class="
            showDialog && compareType === 'sideBySide' ? 'choiceBg' : 'bg'
          ">
          <img src="/img/bi/fenping.png" width="20px" />&nbsp;
          <div>
            {{
              showDialog && compareType === 'sideBySide'
                ? '结束对比'
                : '分屏对比'
            }}
          </div>
        </div>
        <!-- 轮廓模式切换按钮 -->
        <!-- <div @click="toggleOutlineMode" :class="isOutlineMode ? 'choiceBg' : 'bg'">
          <img src="@/assets/images/bi/outline.png" width="20px" />&nbsp;
          <div>{{ isOutlineMode ? '填充模式' : '轮廓模式' }}</div>
        </div> -->
      </div>
    </div>
    <div class="sidebar-right">
      <!-- 卡片主体：课题基本信息和任务指标列表 -->
      
      <!-- 子工程列表 -->
      <TopicsList
        v-if="showAllTopicsMode && topicsListShow"
        ref="topicsListRef"
        :showCloseBtn="showAllTopicsMode"
        :childTopics="childTopicInfo"
        @closeTopics="closeTopicsList">
      </TopicsList>
      <!-- 减损开采 -->
      <jskcMetric
        ref="jskcMetricRef"
        v-if="childTopicNow.id || childTopicNow.subTopicId"
        @closeSensorPanel="closeSensorPanel"
        :childTopicNow="childTopicNow"
        :currentIndicator="currentIndicator"
        :currentIndicatorStats="currentIndicatorStats">
      </jskcMetric>
    </div>
    <!-- ======================== 对话框组件 ======================== -->
    <!-- 课题照片弹窗：展示课题现场照片 -->
    <TopicPhotoDialog ref="topicPhotoDialogRef"></TopicPhotoDialog>

    <!-- 对比功能弹窗：配置卷帘对比和分屏对比的参数 -->
    <CompareDialog
      ref="compareDialogRef"
      :satelliteData="satelliteDataOptions"
      :uavModelData="uavModelList"
      :compareName="compareType"
      :name='indicatorName'
      @startCompare="startCompare"
      @cancelCompare="cancelCompare">
    </CompareDialog>

    <!-- 时期对比分析弹窗：详细分析不同时期的数据变化 -->
    <!-- Props说明：
         :sensor-id - 当前选中的粉尘传感器ID
         :data-type - 当前选中的数据类型（pm25/pm10/tsp）
    -->
    <PeriodAnalysisDialog
      ref="periodAnalysisDialogRef"
      :sensor-id="selectedDustSensor"
      :data-type="selectedDustDataType"></PeriodAnalysisDialog>

    <el-dialog v-model="dialogVisible" width="500" class="dark-dialog" append-to-body :close-on-click-modal="false" :close-on-press-escape="false" >
      <template #header="{ close }">
        <div class="costom-header">
          <div>边坡角保存</div>
        </div>
      </template>
      <div style="padding: 10px 20px;">
        <el-form ref="ruleFormRef" :model="slopeInfoForm" label-width="120px">
          <el-form-item :label="indicatorName=='边坡角'?'建设前边坡角度':'建设前压占面积'">
            <el-input v-model="slopeInfoForm.leftData" disabled />
          </el-form-item>
          <el-form-item :label="indicatorName=='边坡角'?'建设后边坡角度':'建设后压占面积'">
            <el-input v-model="slopeInfoForm.rightData" disabled />
          </el-form-item>
          <el-form-item label="测量时间">
            <el-input v-model="slopeInfoForm.time" disabled />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="slopeDataCancel">取消</el-button>
          <el-button type="primary" @click="slopeDataSubmit">保存</el-button>
        </div>
      </template>
    </el-dialog>
    <!-- 对比模型名称展示 -->
    <div class="sidebar-top" v-if="compareStart">
      <div>{{compareModelName.leftModelName}}</div>
      <div style="text-align: left;">{{compareModelName.rightModelName}}</div>
    </div>
  </div>
</template>

<script setup>
// ======================== 导入依赖 ========================
// Vue核心功能
import {
  onMounted, // 组件挂载生命周期钩子
  computed, // 计算属性
  ref, // 响应式引用
  defineEmits, // 定义emit事件（未使用）
  onBeforeUnmount, // 组件卸载前钩子（未使用）
  onActivated, // keep-alive激活钩子
  onDeactivated, // keep-alive停用钩子
  nextTick, // DOM更新后回调
  watch, // 监听器
  getCurrentInstance,
  reactive,
} from 'vue'

// Element Plus图标组件
import {
  Close,
  Plus,
  InfoFilled,
  TrendCharts,
  Camera,
  Document,
  DataAnalysis,
  CircleCheck,
  Warning,
  CircleClose,
} from '@element-plus/icons-vue'
import {getPoints} from '@/api/ai-intel.js'

// 事件总线：用于跨组件通信
import { emitter } from '@/utils/events'

// 地图工具类
import mapUtil from './utils/map'

// Mars3D库：3D地图核心库
import * as mars3d from 'mars3d'

// 数据配置：课题列表和集成监管范围
import { integratedSupervisionRange } from './utils/data.js'

// ECharts图表库
import * as echarts from 'echarts'
import { getTifzData } from '@/api/home/data-manage.js'
import {
  getSubProjectMonitoringIndicators,
  getAllProjectMonitoringIndicators,
  getMonitoringIndexMeasurementMethods,
  getSlopeAngleMeasurementData,
  getFieldSamplingData,
  getSlopeAngleMonitoringPoints,
  addSlopeAngleMonitoringData,
  updateSlopeAngleMonitoringData,
  deleteSlopeAngleMonitoringData,
  getEcologicalImageData,
  getAllSensors,
  searchSensor,
} from '@/api/project-supervision'

// 新增：卫星数据和倾斜模型API
import {
  getDeviceAllById,
  getSatelliteDataList,
  getWMSUrl,
  getUav3DtilesList,
  get3DtilesUrl,
  getRgbTilesMetadata,
} from '@/api/home/index'
// ======================== 子组件导入 ========================
import TopicsList from './components/topicsList.vue' // 课题列表（未使用）
import TopicDetails from './components/topicDetails.vue' // 课题详情
import ProjectOverview from './components/projectOverview.vue' // 工程总览
import Instrument from '@/views/home/components/Instrument.vue' // 量测工具栏
import TopicPhotoDialog from './components/topicPhotoDialog.vue' // 课题照片弹窗
import CompareDialog from './components/compareDialog.vue' // 卷帘/分屏对比弹窗
import PeriodAnalysisDialog from './components/periodAnalysisDialog.vue' // 时期对比分析弹窗
import jskcMetric from './components/jskcMetric.vue' // 减损开采指标（边坡角，粉尘，压占面积）
import plantDiversity from './components/plantDiversity.vue' // 植物生物量
import DustView from './components/dustView.vue' // 粉尘浓度图表页面
import soildenAdd from './components/soildenAdd.vue' // 土壤容重页面

// Cesium库（Mars3D依赖）
import { Cesium } from 'mars3d'

// Element Plus消息组件
import { ElMessage, ElMessageBox } from 'element-plus'

// GeoTIFF库：用于处理TIF影像（未使用）
import * as GeoTIFF from 'geotiff'
import { update } from 'lodash'
// dayjs：日期处理库
import dayjs from 'dayjs'
// 卫星类型
import { fileDict } from '@/utils/options'
import useCompareStore from '@/store/modules/compare'

const compareStore = useCompareStore()
// ======================== 响应式状态变量 ========================

// TODO标记的变量（开发过程中的临时变量）
const { proxy } = getCurrentInstance()
const menuChildren = ref([]) // 当前父课题的子课题列表
const currentIndicators = ref([]) // 当前父课题的任务指标列表
const choiceMenuData = ref(null) // 选中的一级菜单数据（父课题）
const choiceIndex = ref(0) // 选中的一级菜单index
const choiceChildData = ref(null) // 选中的二级菜单数据（子课题）
const choiceChildIndex = ref(null) // 选中的二级菜单index

// 页面状态控制
const isDetailPage = ref(false) // 是否处于详情页模式（区别于总览模式）

// 组件引用
const topicsListRef = ref(null) // 课题列表组件ref
const topicsListShow = ref(false) // 课题列表显示
const topicsParentShow = ref(false) // 右侧父信息显示/关闭
const topicPhotoDialogRef = ref(null) // 课题照片弹窗ref
const compareDialogRef = ref(null) // 对比弹窗ref
const periodAnalysisDialogRef = ref(null) // 时期对比分析弹窗ref

// 课题数据
const topicNow = ref({ topicName: '' }) // 当前课题（已不再使用，保留兼容）
const childTopicNow = ref({ topicName: '' }) // 当前子课题信息（用于右侧面板显示）
const parentTopicNow = ref({ topicName: '' }) // 当前父课题信息（用于左侧面板显示）
const childTopicInfo = ref() // 当前父课题信息（用于左侧面板显示）
const isTopicPinned = ref(false) // 课题详情是否被固定显示（点击=固定，悬停=临时）

// 边坡角图表相关
const slopeChartRef = ref(null) // 边坡角图表容器ref
let slopeChartInstance = null // 边坡角图表实例（ECharts）
const slopeChartData = ref([])

// 新增：视图切换和坐标编辑相关

const editableLines = ref([]) // 可编辑的测线坐标
const isMapEditMode = ref(false) // 是否在地图编辑模式
const currentEditingLineIndex = ref(null) // 当前正在编辑的测线索引
let lineIdCounter = 4 // 测线ID计数器，从4开始（因为已有3条测线）
const dustInfo = ref(null) //当前选中要显示的粉尘监测仪ID
// 数据类别
const indicatorDataTypes = {
  // 1. 现场采集数据（包括边坡角）
  fieldSampling: ['边坡角', '土地压占面积', '土壤容重'],

  // 2. 现场布设传感器数据
  sensorMonitoring: ['粉尘浓度', '土壤温湿度盐数据', '起沙风速'],

  // 3. 遥感反演数据
  remoteSensingInversion: [
    '土壤有机质',
    '植物生物量',
    '植物多样性',
    '土壤侵蚀量',
  ],
}
// 新增：粉尘传感器相关
const selectedDustSensor = ref('dust-sensor-1') // 默认选择第一个传感器
const selectedDustDataType = ref('pm25') // 默认显示PM2.5数据
const dustRealtimeChartRef = ref(null) // 实时数据图表ref
let dustRealtimeChartInstance = null
const dustPeriodChartRef = ref(null) // 时期对比图表ref
let dustPeriodChartInstance = null

// 新增：植物生物量图表相关
const plantShow = ref(false)
const biomassChartRef = ref(null) // 植物生物量图表ref
let biomassChartInstance = null

const currentIndicatorStats = computed(() => {
  // 如果还没有计算结果，返回空数组
  if (
    !slopeMonitoringSeries.value ||
    Object.keys(slopeMonitoringSeries.value).length === 0
  ) {
    return []
  }

  const result = calculateSlopeSummaryFromSeries(slopeMonitoringSeries.value)
  if (!result) return []

  return [
    {
      label: '当前平均边坡角',
      value: result.currentAverage,
      unit: '°',
      status: 'success', // 可根据阈值动态设置 success/warning/normal
    },
    {
      label: '较建设前提高',
      value: `+${result.increaseAngle}`,
      unit: '°',
      status: result.increaseAngle > 10 ? 'success' : 'warning',
    },
    {
      label: '提高幅度',
      value: result.increaseRate,
      unit: '%',
      status: 'success',
    },
  ]
})

const showHistoryData = ref(false)
const topicInfoDialog = ref(null)
const showDialog = ref(false)
const compareType = ref(null)
const btnId = ref(null)
const btnList = ref([
  {
    id: 1,
    name: '卫星数据',
    value: 0,
    iconUrl: '/img/bi/satellite-icon.png',
    show: false,
  },
  {
    id: 2,
    name: '倾斜模型',
    value: 0,
    iconUrl: '/img/bi/uav-icon.png',
    show: false,
  },
])

// 新增响应式变量：是否启用轮廓模式
const isOutlineMode = ref(false)
// 新增响应式变量：是否显示所有课题
const showAllTopicsMode = ref(false)

// 新增：植物生物量遥感影像时期数据
const biomassRemoteSensingPeriods = ref([
  { label: '2025年4月', value: '202504', date: '2025-04-15' },
  { label: '2025年8月', value: '202508', date: '2025-08-15' },
  { label: '2025年11月', value: '202511', date: '2025-11-15' },
])
const selectedBiomassPeriod = ref('202511') // 默认选择最新时期

// 选择植物生物量遥感影像时期
function selectBiomassPeriod(period) {
  selectedBiomassPeriod.value = period.value
  console.log('切换植物生物量遥感影像时期:', period.label)

  // 这里可以根据选择的时期加载不同的TIF图层
  // 例如: map3dUtil.loadBiomassTifLayer(period.value)
  ElMessage.info(`已切换到${period.label}遥感影像`)
}

// 切换轮廓/填充模式
function toggleOutlineMode() {
  isOutlineMode.value = !isOutlineMode.value
  if (map3dUtil) {
    map3dUtil.setTopicsOutlineMode(isOutlineMode.value, compareStart.value)
  }
}

// 切换显示所有课题
function toggleShowAllTopics() {
  //关闭已经打开的图表
  closeDust()
  soilbulk.value = 0;////重置土壤添加按钮状态
  plantShow.value = false
  showAllTopicsMode.value = true
  topicsListShow.value = false
  topicsParentShow.value = false
  oldBtnId.value = null
  // if (map3dUtil) {
  //   if (showAllTopicsMode.value) {
  //     // 显示所有课题
  //     map3dUtil.showAllTopics()
  //     // 关闭右侧子课题面板
  //     childTopicNow.value = { topicName: '' }
  //     // 取消所有顶部按钮的激活状态
  //     topBtnList.value.forEach((btn) => {
  //       btn.show = false
  //     })

  //     // 加载粉尘传感器到地图（工程总览模式）
  //     console.log("")
  //     const dustTopic = topicList.value[0].children.find(
  //       (child) => child.id === 102
  //     )
  //     if (dustTopic && dustTopic.dustSensors) {
  //       map3dUtil.addDustSensors(dustTopic, onSensorClick)
  //     }
  //     mapInstance.setCameraView({
  //       "lat":39.633711,
  //       "lng":111.19269,
  //       "alt":24360.5,
  //       "heading":25,
  //       "pitch":-63
  //     })

  //     // 视角飞到整个示范工程范围（包含所有技术的所有子课题）
  //     // flyToAllTopics()
  //   } else {
  //     // 只显示当前选中的父课题
  //     if (parentTopicNow.value && parentTopicNow.value.topicName) {
  //       map3dUtil.showOnlyParentTopics(parentTopicNow.value)
  //     }
  //     // 清除粉尘传感器
  //     map3dUtil.clearDustSensors()
  //   }
  // }
}

// 飞向整个示范工程范围（包含所有课题）
function flyToAllTopics() {
  // 收集所有课题的坐标
  let allCoords = []
  topicList.value.forEach((parentTopic) => {
    if (parentTopic.children && parentTopic.children.length > 0) {
      parentTopic.children.forEach((child) => {
        if (child.position && child.position.length > 0) {
          allCoords = allCoords.concat(child.position)
        }
      })
    }
  })

  if (allCoords.length === 0) {
    console.warn('没有找到任何课题坐标')
    return
  }

  // 计算边界框
  let minLng = allCoords[0][0]
  let maxLng = allCoords[0][0]
  let minLat = allCoords[0][1]
  let maxLat = allCoords[0][1]

  allCoords.forEach((coord) => {
    minLng = Math.min(minLng, coord[0])
    maxLng = Math.max(maxLng, coord[0])
    minLat = Math.min(minLat, coord[1])
    maxLat = Math.max(maxLat, coord[1])
  })

  // 计算中心点 - 稍微向北偏移以更好展示课题三和课题四的位置关系
  const centerLng = (minLng + maxLng) / 2
  const centerLat = (minLat + maxLat) / 2 + 0.001 // 向北偏移一点

  // 计算合适的高度（根据范围大小）
  const lngSpan = maxLng - minLng
  const latSpan = maxLat - minLat
  const maxSpan = Math.max(lngSpan, latSpan)

  // 根据范围大小计算相机高度 - 提高视角以便更清楚地看到整体布局
  const height = maxSpan * 20000 // 增加高度系数，从18000提升到20000

  // 使用 mars3d 的 flyToPoint 方法
  if (mapInstance) {
    mapInstance.flyToPoint(
      new mars3d.LngLatPoint(centerLng, centerLat, height),
      {
        duration: 2.5, // 增加飞行时间，让过渡更平滑
        pitch: -55, // 调整俯仰角，从-50到-55，更倾斜的视角
        heading: 0,
      },
    )
  }
}

// 建立子课题-父课题映射
const parentByChildId = new Map()

function buildParentIndexMap() {
  parentByChildId.clear()
  topicList.value.forEach((parent, pIndex) => {
    parent.detail.subTopicList.forEach((child) => {
      // console.log('建立映射', child, parent)
      parentByChildId.set(child.subTopicId, { parent, parentIndex: pIndex })
    })
  })
  console.log(parentByChildId)
}

// 选中父级菜单
function ensureParentSelectByChild(child) {
  const hit = parentByChildId.get(child.id)
  if (!hit) return
  const { parent, parentIndex } = hit
  choiceMenuData.value = parent
  menuChildren.value = parent.children || []
  choiceIndex.value = parentIndex
  topicNow.value = parent
  // 设置父课题信息用于左侧显示
  parentTopicNow.value = parent
  isDetailPage.value = true

  // 更新顶部按钮的激活状态
  topBtnList.value.forEach((btn, index) => {
    btn.show = index === parentIndex
  })

  // 找到子课题在子课题列表中的索引
  const childIndex = parent.children.findIndex((c) => c.id === child.id)
  if (childIndex !== -1) {
    choiceChildIndex.value = childIndex
  }

  // 只显示当前父课题的子课题（如果不在显示全部模式）,并且当前不是工程总览模式
  if (map3dUtil && !showAllTopicsMode.value) {
    map3dUtil.showOnlyParentTopics(parent)
  }
}
// 地图对象获取 proxy.$map3d.mapInstance 111
let mapInstance, map3dUtil, mapSplit
// measure
// 监听地图是否加载完毕 mapOnload-当前页面路由name
emitter.once('mapOnload', (map) => {
  mapInstance = map
  map3dUtil = new mapUtil(mapInstance)
  map3dUtil.initMeasurePlayer()

  // 在这里初始化地球中的内容
  nextTick(() => {
    // 添加所有的课题
    // loadAllTopicsForMap()
    // 隐藏矿边界
    showOrHideMineBoundary(false)
    // 初始化传感器加载，只需要加载一次
    loadSensors()
    //加载测试数据
    loadDust()
    // loadPoint()
    // 初始化视角
    initCamera()
    // 添加点击事件
    addClick()
  })
})

// 进入页面执行
onActivated(() => {
  console.log('工程监管组件被激活')
  // 监听地图是否加载完毕 mapOnload-当前页面路由name
  if (map3dUtil) {
    // 隐藏矿边界
    showOrHideMineBoundary(false)
    // 显示设备
    map3dUtil.showOrHideDevices(true)
    // 初始化视角
    initCamera()
    // 添加点击事件
    addClick()
  }
})
// 222
const lnglatninfo=ref({})
function addpointn(){
  let measureMain = new mars3d.thing.Measure({
    label: {
      color: '#ffffff',
      font_family: '楷体',
      font_size: 20,
      background: false,
    },
    isAutoEditing: false, // 关闭编辑功能（放置卡顿）
  })
  mapInstance.addThing(measureMain)

  measureMain.point()
  measureMain.on(mars3d.EventType.end, (e) => {
    lnglatninfo.value.lng = e.graphic.point.lng
    lnglatninfo.value.lat = e.graphic.point.lat
    lnglatninfo.value.num = new Date().getTime()
    setTimeout(()=>{
      measureMain.clear()
    },1000)
  })
}
// 离开页面执行
onDeactivated(() => {
  // 在这里清除本页面地图中的的加载内容
  console.log('工程监管组件被停用')
  mapInstance.off(mars3d.EventType.click)
  if (map3dUtil) {
    clearEcological()
    // 离开页面显示隐藏矿边界
    showOrHideMineBoundary(true)

    // 清除父标题边界
    map3dUtil.clearTopicsRange()
    // 隐藏设备
    map3dUtil.showOrHideDevices(false)
    // 清除测量结果
    handleMeasureCommand('清除结果')

    map3dUtil.clearTopicsRange()
    map3dUtil.clearIndicator()
    map3dUtil.clearCompare()
    map3dUtil.clearSlopeMeasurementLines()
    map3dUtil.clearDustSensors()
  }
  // 销毁图表实例
  if (slopeChartInstance) {
    slopeChartInstance.dispose()
    slopeChartInstance = null
  }
  if (dustRealtimeChartInstance) {
    dustRealtimeChartInstance.dispose()
    dustRealtimeChartInstance = null
  }
  if (dustPeriodChartInstance) {
    dustPeriodChartInstance.dispose()
    dustPeriodChartInstance = null
  }
  if (biomassChartInstance) {
    biomassChartInstance.dispose()
    biomassChartInstance = null
  }
})

onMounted(() => {
  selectSatelliteData()
  selectUav3DtilesData()
  const scrollContainer = document.querySelector('.bottom-content-div')
  scrollContainer.addEventListener('wheel', (event) => {
    // 阻止默认的垂直滚动行为
    event.preventDefault()
    // 计算水平滚动的距离
    const scrollAmount = event.deltaY // deltaY 表示垂直滚动的距离
    // 调整水平滚动位置
    scrollContainer.scrollLeft += scrollAmount
  })
  // 初始化时默认显示工程总览
  showAllTopicsMode.value = true

  if (topicList.value.length > 0) {
    const firstTopic = topicList.value[0]
    choiceMenuData.value = firstTopic
    menuChildren.value = firstTopic.children
    // 初始化当前任务指标列表
    currentIndicators.value = firstTopic.indicators || []
    topicNow.value = firstTopic
    // 初始化父课题信息
    parentTopicNow.value = firstTopic
    choiceIndex.value = 0
    // 不默认激活任何顶部按钮
    topBtnList.value.forEach((btn) => (btn.show = false))
    isDetailPage.value = false

    // 不自动显示子课题，保持右侧面板关闭
    childTopicNow.value = { topicName: '' }
    choiceChildIndex.value = null
  }
})

watch(
  () => showAllTopicsMode.value,
  (newVal, oldVal) => {
    if (map3dUtil) {
      if (showAllTopicsMode.value) {
        // 显示所有课题
        map3dUtil.showAllTopics()
        // 关闭右侧子课题面板
        childTopicNow.value = { topicName: '' }
        // 取消所有顶部按钮的激活状态
        topBtnList.value.forEach((btn) => {
          btn.show = false
        })
        initCamera()
      }
    }
  },
)

// 监听 childTopicNow 变化，初始化图表和显示量测线
watch(
  () => childTopicNow.value,
  async (newVal, oldVal) => {
    if (!newVal) return
    console.log('👁️ childTopicNow 变化:', newVal, '旧值:', oldVal)

    if (newVal.indexName === '边坡角' || newVal.indexName === '精准靠帮开采') {
      nextTick(() => {
        // 确保数据存在后再渲染，如果数据是 choiceIndicator 里获取的，这里直接渲染即可
        if (slopeChartData.value.length > 0) {
          initSlopeChart()
        }
      })
      // 初始化可编辑坐标
      initEditableLines(newVal)
      // 在地图上显示量测线
      if (map3dUtil) {
        map3dUtil.addSlopeMeasurementLines(newVal)
      }
    } else if (newVal.indexName === '粉尘沙尘控制') {
      // 粉尘沙尘控制 - 显示粉尘传感器和图表
      console.log('📊 切换到粉尘沙尘控制，显示传感器和图表')
      // 在地图上显示粉尘传感器
      if (map3dUtil) {
        map3dUtil.addDustSensors(newVal, onSensorClick)
      }
      // 初始化粉尘图表
      nextTick(() => {
        initDustRealtimeChart()
        initDustPeriodChart()
      })
    } else if (newVal.indexName === '造土活土改土区') {
      // 造土活土改土区 - 显示植物生物量图表
      console.log('📊 切换到造土活土改土区，显示植物生物量图表')
      nextTick(() => {
        initBiomassChart()
      })
    } else {
      // 切换到其他课题时清除量测线和传感器
      if (map3dUtil && oldVal) {
        if (oldVal.id === 101) {
          map3dUtil.clearSlopeMeasurementLines()
        } else if (oldVal.id === 102) {
          map3dUtil.clearDustSensors()
        }
      }
    }
  },
  { deep: true },
)

function showOrHideMineBoundary(value) {
  mapInstance.getLayerById('mineBoundaryLayerId').show = value
}

// 获取updateTopicList
const topicList = ref([])

function updateTopicList(newTopicList) {
  // 初始化工程总览
  // initLoadTopicsByParent(newTopicList)
  topicList.value = newTopicList
  buildParentIndexMap()
  // 绘制课题范围
  // const allSubTopics = []
  // for (let parentTopic of topicList.value) {
  //   if ( parentTopic.detail.subTopicList && parentTopic.detail.subTopicList.length > 0 ) {
  //     parentTopic.detail.subTopicList.forEach(childTopic=>{
  //       childTopic.parentColor = parentTopic.color
  //     })
  //     allSubTopics.push(...parentTopic.detail.subTopicList)
  //   }
  // }
  // // 准备地图绘制数据
  // const allMapData = []
  // if (allSubTopics.length > 0) {
  //   for (let index = 0; index < allSubTopics.length; index++) {
  //     const item = allSubTopics[index]
  //     let coordinates = []
  //     try {
  //       if (item.subTopicCoverage) {
  //         const geoData = JSON.parse(item.subTopicCoverage)
  //         if (geoData && geoData.coordinates && geoData.coordinates.length > 0) {
  //           coordinates = geoData.coordinates[0]
  //         }
  //       }
  //     } catch (e) {
  //       console.error('坐标解析失败:', item.subTopicDescription, e)
  //     }

  //     if (coordinates.length > 0) {
  //       allMapData.push({
  //         id: item.subTopicId,
  //         topicName: item.subTopicDescription,
  //         position: coordinates,
  //         color: colors[index % colors.length],
  //         rawStart: item.subTopicBegin,
  //         rawEnd: item.subTopicEnd,
  //         parentColor: item.parentColor,
  //         parentTopic: {
  //           topicName: item.topicName || '',
  //         },

  //       })
  //     }
  //   }
  // }

  // 绘制所有子课题范围
  if (map3dUtil) {
    // map3dUtil.clearTopicsRange()
    // allMapData.forEach((item) => {
    //   // 传递两个不同的回调函数：第一个是标题点回调，第二个是多边形区域回调
    //   map3dUtil.addTopicsRange(item, 'sf', click)
    // })
    initLoadTopicsByParent(newTopicList)
  }
}

// 获取所有课题数据的逻辑
function loadAllTopicsForMap() {
  let tempList = []
  if (topicList.value) {
    topicList.value.forEach((item) => {
      if (item.children && item.children.length > 0) {
        tempList = tempList.concat(item.children)
      }
    })
  }
  initLoadTopics(tempList)
}

// 新增：保存图层引用
let tiles3dLayer = null
let tifLayer = null

// 新增：卫星传感器类型映射表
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

// 新增：卫星数据和倾斜模型变量
const props = { emitPath: true, value: 'label' }
const satelliteDataList = ref([])
const satelliteDataOptions = ref([])
const satelliteTypes = ref('') // 卫星类型筛选用
const cascaderOptions = computed(() => {
  return fileDict['0']
})
const uavModelList = ref([])
const colorIndex = ref(null)

const activeSatelliteId = ref(null)
// 按父课题分组加载课题范围
function initLoadTopicsByParent(parentTopics) {
  map3dUtil.clearTopicsRange()
  parentTopics.forEach((parentTopic) => {
    if (
      parentTopic.detail.subTopicList &&
      parentTopic.detail.subTopicList.length > 0
    ) {
      // 传递父课题信息，让地图工具类按父课题分组显示
      map3dUtil.addParentTopicRange(parentTopic.detail, click)
    }
  })
  map3dUtil.addIntegratedSupervisionRange(integratedSupervisionRange)
}

// 传感器相关变量
const sensorList = ref([])

// 加载传感器
async function loadSensors() {
  getDeviceAllById({ mineId: localStorage.getItem('mineId') }).then((res) => {
    if (res.code == 200) {
      map3dUtil.addDevicePoints(res.data, clickDeviceCallBack)
    }
  })
}

// 回调函数
function clickDeviceCallBack() {}
const deleteloadPoint = (subTopicId,measurePointId)=>{
  let data={
    subTopicId,measurePointId
  }
  console.log('传来的的',data)
  map3dUtil.deletecaiPoints(data)
}
// 采样点数据查询 cc
const loadPoint = ()=>{
  if(soilbulk.value != 5){
    return
  }
  // let testname= [
  //   {
  //     key:1,
  //     height:10.0,
  //     longitude:'111.244218',
  //     latitude:'39.767253',
  //     measureName:"11111",
  //     measurePointId:"11111",
  //     indexId:5
  //
  //   },  {
  //     key:1,
  //     height:10.0,
  //     longitude:'111.247235',
  //     latitude:'39.760973',
  //     measureName:"2222",
  //     measurePointId:"2222",
  //     indexId:5
  //
  //   }
  // ]
  // map3dUtil.addcaiPoints(testname, clickPointCallBack)
  // setTimeout(()=>{
  //   map3dUtil.showOrHidePoint(true)
  // },1000)
  // return false

  const params = {
    indexId: soilbulk.value,
    subTopicId: childTopicInfo.value.detail.subTopicList&&childTopicInfo.value.detail.subTopicList.length>0?childTopicInfo.value.detail.subTopicList[0].subTopicId:'',
  }
  // proxy.$modal.loading('请稍后...')
  // console.log('9999999999',params)
  getPoints(params).then(res=>{
    if(res.data){
      const pointdata=JSON.parse(JSON.stringify(res.data))
      pointdata.forEach(item=>{
        item.key = item.subTopicId
        item.longitude = item.measureLongitude
        item.latitude = item.measureLatitude
        item.height = 10
      })
      map3dUtil.addcaiPoints(pointdata, clickPointCallBack)
      setTimeout(()=>{
        map3dUtil.showOrHidePoint(true)
        // proxy.$modal.closeLoading()
      },400)
    }
  }).catch(err=>{
    // proxy.$modal.closeLoading()
  })
}
// 采样点数据回显 dd
const ponintinfo=ref()
const clickPointCallBack=(e)=>{
  console.log('e.graphic.options.attr',e.graphic.options.attr)
  ponintinfo.value = e.graphic.options.attr
  ponintinfo.value.chindex = new Date().getTime()
}
// 加载测试数据粉尘传感器传感器
async function loadDust() {
  const data = [{
      key: 'pm25',
      name: 'PM2.5',
      unit: 'μg/m³',
      "sensorId": "15062212340300001",
      "mineId": "1506221234",
      "sensorInterfaceId": "20029339",
      "sensorName": "粉尘监测仪001",
      "sensorType": "03",
      "latitude": 39.742343,
      "longitude": 111.299625,
      "height": 10.0,
      "runningStatus": 0,
      "epsgCode": 4490,
      "createTime": null
    },
    {
      key: 'pm25',
      name: 'PM2.5',
      unit: 'μg/m³',
      "sensorId": "15062212340300002",
      "mineId": "1506221234",
      "sensorInterfaceId": "20029341",
      "sensorName": "粉尘监测仪002",
      "sensorType": "03",
      "latitude": 39.741856,
      "longitude": 111.302106,
      "height": 10.0,
      "runningStatus": 0,
      "epsgCode": 4490,
      "createTime": null
    },
    {
      key: 'pm25',
      name: 'PM2.5',
      unit: 'μg/m³',
      "sensorId": "15062212340300003",
      "mineId": "1506221234",
      "sensorInterfaceId": "20029358",
      "sensorName": "粉尘监测仪003",
      "sensorType": "03",
      "latitude": 39.740506,
      "longitude": 111.3050935,
      "height": 10.0,
      "runningStatus": 0,
      "epsgCode": 4490,
      "createTime": null
    },
    {
      key: 'pm25',
      name: 'PM2.5',
      unit: 'μg/m³',
      "sensorId": "15062212340300004",
      "mineId": "1506221234",
      "sensorInterfaceId": "20030499",
      "sensorName": "粉尘监测仪004",
      "sensorType": "03",
      "latitude": 39.739295,
      "longitude": 111.308389,
      "height": 10.0,
      "runningStatus": 0,
      "epsgCode": 4490,
      "createTime": null
    },
    {
      key: 'windSpeed',
      name: '风速',
      unit: 'm/s',
      "sensorId": "15062212340500007",
      "mineId": "1506221234",
      "sensorInterfaceId": "QS040001",
      "sensorName": "起沙风速监测仪001",
      "sensorType": "04",
      "latitude": 39.761503,
      "longitude": 111.249026,
      "height": 10.0,
      "runningStatus": 0,
      "epsgCode": 4490,
      "createTime": null
    },
    {
      key: 'soil',
      name: '土壤侵蚀',
      unit: 'ds/m',
      "sensorId": "15062212340500009",
      "mineId": "1506221234",
      "sensorInterfaceId": "S050001",
      "sensorName": "土壤侵蚀监测站001",
      "sensorType": "05",
      "latitude": 39.762366,
      "longitude": 111.249837,
      "height": 10.0,
      "runningStatus": 0,
      "epsgCode": 4490,
      "createTime": null
    },
  ];
  map3dUtil.addIndicatorsPoints(data, clickDustCallBack)
  setTimeout(()=>{
    map3dUtil.showOrHideIndicatorsDust(false)
    map3dUtil.showOrHideIndicatorsWind(false)
    map3dUtil.showOrHideIndicatorSoil(false)
  },100)
}

// 回调函数
function clickDustCallBack(e) {
  dustInfo.value = e.graphic.options.attr
}
function closeDust() {
  dustInfo.value = null
}
// 获取指定传感器
async function getSensorByType(sensorType = '03') {
  try {
    let params = {
      mineId: '1506221234',
      runningStatus: '0',
      sensorType: sensorType,
    }
    const res = await searchSensor(params)
    if (res.code === 200) {
      sensorList.value = res.data || []
      map3dUtil.addDustSensors(sensorList.value, onSensorClick)
    }
  } catch (error) {
    console.error('查询传感器失败', error)
  }
}

// TODO:修改部分
// 根据顶部按钮切换二级菜单
function switchMenuByTopButton(menuId) {
  if (topicList.value[menuId - 1]) {
    currentIndicator.value = null
    const parentTopic = topicList.value[menuId - 1]
    choiceMenuData.value = parentTopic
    menuChildren.value = parentTopic.children || []
    // 设置当前任务指标列表
    currentIndicators.value = parentTopic.indicators || []
    choiceIndex.value = menuId - 1
    choiceChildIndex.value = null
    topicNow.value = parentTopic
    // 更新父课题信息
    parentTopicNow.value = parentTopic
    isDetailPage.value = true
    // 右侧出现子课题列表
    childTopicInfo.value = parentTopic
    topicsListShow.value = true
    topicsParentShow.value = true
    // 清空右侧子课题面板，只展示左侧父课题详情和示范范围
    const emptyChild = { topicName: '', id: null }
    Object.assign(childTopicNow.value, emptyChild)
    // 清除粉尘传感器（切换父课题时清除）
    if (map3dUtil) {
      map3dUtil.clearDustSensors()
    }

    // 恢复3D模型显示
    if (tiles3dLayer && tifLayer) {
      tiles3dLayer.show = true
      tifLayer.show = false
    }

    // 只显示当前父课题的子课题（如果不在显示全部模式）
    if (map3dUtil && !showAllTopicsMode.value) {
      map3dUtil.showOnlyParentTopics(parentTopic)
    }

    // 隐藏父课题的名称标签（点击父课题时就隐藏）
    if (map3dUtil && parentTopic && parentTopic.id) {
      map3dUtil.hideParentTopicLabel(parentTopic.id)
    }

    // // 视角飞到父课题的所有子课题范围
    // if (map3dUtil && parentTopic.children && parentTopic.children.length > 0) {
    //   // 如果有子课题，计算所有子课题的中心位置并飞过去
    //   flyToParentTopic(parentTopic)
    // }
  }
}

// 飞向父课题范围（包含所有子课题）
function flyToParentTopic(parentTopic) {
  if (!parentTopic.children || parentTopic.children.length === 0) {
    return
  }

  // 收集所有子课题的坐标
  let allCoords = []
  parentTopic.children.forEach((child) => {
    if (child.position && child.position.length > 0) {
      allCoords = allCoords.concat(child.position)
    }
  })

  if (allCoords.length === 0) {
    return
  }

  // 计算边界框
  let minLng = allCoords[0][0]
  let maxLng = allCoords[0][0]
  let minLat = allCoords[0][1]
  let maxLat = allCoords[0][1]

  allCoords.forEach((coord) => {
    minLng = Math.min(minLng, coord[0])
    maxLng = Math.max(maxLng, coord[0])
    minLat = Math.min(minLat, coord[1])
    maxLat = Math.max(maxLat, coord[1])
  })

  // 计算中心点
  const centerLng = (minLng + maxLng) / 2
  const centerLat = (minLat + maxLat) / 2

  // 计算合适的高度（根据范围大小）
  const lngSpan = maxLng - minLng
  const latSpan = maxLat - minLat
  const maxSpan = Math.max(lngSpan, latSpan)

  // 根据范围大小计算相机高度 - 降低系数使视角更近
  const height = maxSpan * 15000 // 调整系数从50000降至15000，视角更接近地面

  // 使用 mars3d 的 flyToPoint 方法
  if (mapInstance) {
    mapInstance.flyToPoint(
      new mars3d.LngLatPoint(centerLng, centerLat, height),
      {
        duration: 2,
        pitch: -50, // 调整俯仰角从-45到-50，更倾斜一些
        heading: 0,
      },
    )
  }
}

// 二级菜单切换
function choiceChildMenu(item, index) {
  viewDetail(item)

  choiceChildData.value = item
  choiceChildIndex.value = index

  isDetailPage.value = true
  // maxMinValue.value = null
}

// 任务指标切换
const currentIndicator = ref(null)
const soilbulk = ref(0)//土壤容重显示添加按钮 sss
const indicatorName = ref('') // 点击指标的名字
async function choiceIndicator(indicator, index) {
  map3dUtil.showOrHideIndicatorsDust(false)
  map3dUtil.showOrHideIndicatorsWind(false)
  map3dUtil.showOrHideIndicatorSoil(false)
  map3dUtil.showOrHidePoint(false)
  if(currentIndicator.value === indicator){
    soilbulk.value = 0
    currentIndicator.value = null
    choiceChildIndex.value = null
    indicatorName.value = ''
    topChangeBtn(choiceIndex.value+1)
    return
  }
  //关闭已经打开的图表
  closeDust()
  soilbulk.value = indicator.indexId
  nextTick(() => {
    //加载采样点数据 cyd
    loadPoint()
  })
  currentIndicator.value = indicator
  indicatorName.value =indicator.indexName
  let temp = []
  if (indicator.subTopics) {
    const addType = JSON.parse(indicator.subTopics[0].subTopicCoverage).type
    map3dUtil.flyToTopic(indicator.subTopics[0].subTopicId, addType)
  }
  for (const key of Object.keys(indicatorDataTypes)) {
    // TODO：根据数据类型判断是否需要请求数据
    if (key === 'fieldSampling') {
      // 采样数据
    } else if (key === 'sensorMonitoring ') {
      // 传感器监测数据
    } else {
      // 反演数据
    }
  }
  if (indicator.indexName === '边坡角') {
    console.log('点击边坡角指标:', indicator)
  } else {
    clearAllSlopeLines()
  }
  // 根据指标的childId找到对应的子课题
  const child = menuChildren.value.find((c) => c.id === indicator.childId)
  if (child) {
    viewDetail(child)
    choiceChildData.value = child
  }

  choiceChildIndex.value = index
  isDetailPage.value = true

  // 如果点击的是"植物生物量"指标，切换图层显示并显示底部面板
  if (indicator.indexName === '植物生物量' || indicator.indexName === '植物多样性') {
    plantShow.value = !plantShow.value
  }else if(indicator.indexName === '粉尘浓度'){
    map3dUtil.showOrHideIndicatorsDust(true)
  }else if(indicator.indexName === '起沙风速'){
    map3dUtil.showOrHideIndicatorsWind(true)
  }else if(indicator.indexName === '土壤侵蚀量'){
    map3dUtil.showOrHideIndicatorSoil(true)
  }else {
    plantShow.value = false
    // 点击其他指标时，恢复3D模型显示，并隐藏底部面板
    // if (tiles3dLayer && tifLayer) {
    //   console.log(
    //     '切换前 - 3D Tiles show:',
    //     tiles3dLayer.show,
    //     'TIF show:',
    //     tifLayer.show
    //   )
    //   tiles3dLayer.show = true // 显示3D模型
    //   tifLayer.show = false // 隐藏TIF影像
    //   console.log(
    //     '切换后 - 3D Tiles show:',
    //     tiles3dLayer.show,
    //     'TIF show:',
    //     tifLayer.show
    //   )
    //   console.log('✅ 已切换到3D模型模式')
    // }
    // 隐藏底部面板
    if (btnId.value === 3) {
      btnId.value = null
    }
  }
}

// 初始化加载课题
function initLoadTopics(topics) {
  map3dUtil.clearTopicsRange()
  topics.forEach((item) => {
    // 传递两个不同的回调函数：第一个是标题点回调，第二个是多边形区域回调
    map3dUtil.addTopicsRange(item, click)
  })
}

// 回调函数集合
const click = {
  callbackClickTitle: callbackClickTopic,
  callbackClickArea: callbackClickArea,
  callbackClickCamera: callbackClickCamera,
}

// 点击课题标题点或多边形区域的回调函数
function callbackClickTopic(e) {
  // 获取当前点击图形绑定的属性数据
  const topicAttr = e.graphic.options.attr
  topicPhotoDialogRef.value.show(e.graphic.options.attr)
  if (showAllTopicsMode.value) {
    // 1. 设置当前选中的父课题数据
    parentTopicNow.value = topicAttr.parentTopic
    // 2. 将其标记为“固定”状态（这样鼠标移走面板不会消失）
    isTopicPinned.value = true
    // 3. 拦截后续的详情页跳转逻辑
    return
  }

  // viewDetail(topicAttr)
}

// 点击地区的回调
function callbackClickArea(e) {
  const topicAttr = e.graphic.options.attr
  if (showAllTopicsMode.value) {
    // 1. 设置当前选中的父课题数据
    parentTopicNow.value = topicAttr.parentTopic
    // 2. 将其标记为“固定”状态（这样鼠标移走面板不会消失）
    isTopicPinned.value = true
    // 3. 拦截后续的详情页跳转逻辑
    return
  }
  viewDetail(topicAttr)
}

// 点击摄像头图标回调函数
function callbackClickCamera(e) {
  console.log('摄像头点击回调', e)
  // 为摄像头图标实现不同的逻辑
  const camera = e.graphic.options.attr
  topicPhotoDialogRef.value.show(e.graphic.options.attr)
}

// 查看课题详情
const slopeMonitoringSeries = ref({}) // key: slopeId, value: 测量数据数组
function viewDetail(topic) {
  // 当前课题 - 设置到右侧子课题详情
  childTopicNow.value = topic
  console.log('更新后 childTopicNow:', childTopicNow.value)

  // 定义数据类型 -> 请求函数的映射
  const dataFetchers = {
    fieldSampling: getFieldSamplingData,
    // sensorMonitoring: getSensorMonitoringData,
    // 默认 fallback 到反演
  }

  getSubProjectMonitoringIndicators(topic.id).then((res) => {
    if (res.code !== 200 || !res.data) return

    childTopicNow.value.monitoringIndicators = res.data

    const requests = res.data.map((indicator) => {
      const { indexId, dataType } = indicator
      const fetchFn = dataFetchers[dataType] 
      // || getEcologicalImageData
      return fetchFn(indexId, topic.id)
        .then((res) => {
          if (res.code === 200) {
            console.log(`${dataType || '反演'}数据:`, res.data)
          }
        })
        .catch((err) => {
          console.error(`${dataType} 数据请求失败 (indexId=${indexId}):`, err)
        })
    })

    Promise.allSettled(requests).then(() => {
      console.log('所有指标数据加载完毕')
    })
  })

  // 查找所有监测点

  if (currentIndicator.value?.indexName === '边坡角') {
    getSlopeAngleMonitoringPoints(
      currentIndicator.value.indexId,
      topic.id,
    ).then((res) => {
      if (res.code !== 200 || !res.data) return

      const monitoringPoints = res.data
      initEditableLines(monitoringPoints)
      slopeChartData.value = monitoringPoints // 保留原始点信息（用于地图、列表等）

      // 为每个监测点发起测量数据请求
      const fetchPromises = monitoringPoints.map((point) =>
        getSlopeAngleMeasurementData(point.slopeId)
          .then((measureRes) => {
            if (measureRes.code === 200 && Array.isArray(measureRes.data)) {
              // 存储：以 slopeId 为 key
              slopeMonitoringSeries.value[point.slopeId] = {
                name: point.slopeName,
                data: measureRes.data, // 这就是你说的“每个监测点的数据数组”
              }
            } else {
              slopeMonitoringSeries.value[point.slopeId] = {
                name: point.slopeName,
                data: [],
              }
            }
          })
          .catch((err) => {
            console.error(`获取 slopeId=${point.slopeId} 的测量数据失败:`, err)
            slopeMonitoringSeries.value[point.slopeId] = {
              name: point.slopeName,
              data: [],
            }
          }),
      )

      // 等所有测量数据加载完后，生成 ECharts 配置
      Promise.all(fetchPromises).then(() => {
        // generateSlopeChartOption()
        console.log(slopeMonitoringSeries.value)
        initSlopeChart()
      })
    })
  }

  // 不再更新topicNow，保持左侧父课题不变
  // topicNow.value = topic

  // 隐藏父课题的名称标签（只隐藏parentTitle，不影响子课题标签）
  if (map3dUtil && parentTopicNow.value && parentTopicNow.value.id) {
    map3dUtil.hideParentTopicLabel(parentTopicNow.value.id)
  }

  // 聚焦课题位置
  const addType = JSON.parse(topic.subTopicCoverage).type
  map3dUtil.flyToTopic(topic.id,addType)
}

// 关闭topic详情
function closeTopicDetails() {
  childTopicNow.value = { topicName: '' }
  showHistoryData.value = false
  map3dUtil.flyToReturn()
}

// 关闭传感器面板
function closeSensorPanel() {
  childTopicNow.value = { topicName: '' }
  // 恢复显示父课题的名称标签
  if (map3dUtil && parentTopicNow.value && parentTopicNow.value.id) {
    map3dUtil.showParentTopicLabel(parentTopicNow.value.id)
  }
  // initCamera()
}

// 处理工程总览中点击课题卡片的事件（固定显示）
function handleShowTopicDetail(topic) {
  if (topic.id == 'integrated-supervision') {
    map3dUtil.showOrHideIntegratedSupervisionRange(integratedSupervisionRange, topic.isShow)
    return
  } else {
    childTopicInfo.value = topic
    topicsListShow.value = true
    topicsParentShow.value = true
    map3dUtil.breathePolygonPrimitive(topic.detail)
  }
  
  // isTopicPinned.value = topic.isPinned || false // 如果是点击事件，isPinned 为 true
}

function closeTopicsList(topicList) {
  topicsListShow.value = false
  topicsParentShow.value = false
  map3dUtil.clearBreathe(topicList)
}

// 关闭右侧父窗口
function closeTopicsParent() {
  topicsParentShow.value = false
}

// 处理工程总览中悬停课题卡片的事件（临时显示）
async function handleShowTopicDetailTemporary(topic) {
  // 如果当前没有被固定，才显示临时悬停的课题
  if (!isTopicPinned.value) {
    parentTopicNow.value = topic
  }
}

// 处理隐藏课题详情的事件（鼠标离开）
function handleHideTopicDetail() {
  // 只有在未被固定的情况下才隐藏
  if (!isTopicPinned.value) {
    parentTopicNow.value = { topicName: '' }
  }
}

// 处理关闭按钮点击事件（强制关闭并重置固定状态）
function handleCloseTopicDetail() {
  parentTopicNow.value = { topicName: '' }
  isTopicPinned.value = false // 重置固定状态
}

// 处理量测工具命令
function handleMeasureCommand(command) {
  map3dUtil.measureCommand(command)
}

// 物联网设备显示/隐藏
function showOrhideIot(value) {
  if (map3dUtil) {
    // 这里可以控制粉尘传感器等设备的显示/隐藏
    map3dUtil.showOrHideDevices(value)
  }
}

// 初始化相机视角
function initCamera() {
  if (mapInstance) {
    mapInstance.setCameraView({
      "lat":39.706477,
      "lng":111.228054,
      "alt":11521.4,
      "heading":24,
      "pitch":-54.7
    })
  }
}

// 传感器点击回调
function onSensorClick(e) {
  const sensor = e.graphic.options.attr
  // 可以在这里显示传感器详情，或者更新右侧面板
  ElMessage.info(`${sensor.sensorName}`)
}

// 初始化边坡角变化图表
function initSlopeChart() {
  if (!slopeChartRef.value) return

  // 销毁旧实例
  if (slopeChartInstance) {
    slopeChartInstance.dispose()
  }
  calculateSlopeSummaryFromSeries(slopeMonitoringSeries.value)

  const seriesData = Object.values(slopeMonitoringSeries.value)

  if (
    seriesData.length === 0 ||
    seriesData.every((item) => item.data?.length === 0)
  ) {
    console.warn('暂无边坡角图表数据')
    return
  }

  // 1. 提取所有唯一时间点并排序（用于 X 轴）
  const allDates = new Set()
  seriesData.forEach((item) => {
    item.data.forEach((d) => {
      allDates.add(d.measureDate)
    })
  })

  const periods = Array.from(allDates).sort()

  // 2. 构建 series 数据
  const series = seriesData.map((item) => {
    const data = item.data.map((d) => {
      const value = d.measureValue
      return {
        value: value,
        label: {
          show: true,
          position: 'top',
          formatter: `{c}°`,
          color: '#fff',
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          borderRadius: 3,
          padding: [2, 4],
          textStyle: { fontSize: 10 },
        },
        itemStyle: {
          color: item.color || '#00d6ff', // 可选不同颜色
        },
        emphasis: {
          focus: 'series',
          itemStyle: {
            color: '#fff',
            borderColor: item.color || '#00d6ff',
            borderWidth: 2,
          },
        },
      }
    })

    return {
      name: item.name,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 3 },
      connectNulls: false,
      data: data,
    }
  })

  // 3. 创建 ECharts 实例
  slopeChartInstance = echarts.init(slopeChartRef.value)

  // 4. 配置 option
  const option = {
    title: {
      text: '边坡角变化趋势',
      textStyle: { color: '#00d6ff', fontSize: 16, fontFamily: 'PangMen' },
      left: 'center',
      top: 10,
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        const date = params[0].axisValueLabel
        let tip = `<strong>${date}</strong><br/>`
        params.forEach((p) => {
          tip += `${p.seriesName}: ${p.value}°<br/>`
        })
        return tip
      },
    },
    legend: {
      data: series.map((s) => s.name),
      top: 40,
      textStyle: { color: '#9fc8ff' },
    },
    grid: {
      left: '12%',
      right: '12%',
      top: '28%',
      bottom: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: periods,
      axisLabel: {
        color: '#9fc8ff',
        formatter: function (value) {
          const date = new Date(value)
          const year = date.getFullYear()
          const month = [
            '1月',
            '2月',
            '3月',
            '4月',
            '5月',
            '6月',
            '7月',
            '8月',
            '9月',
            '10月',
            '11月',
            '12月',
          ][date.getMonth()]
          return `${year}年${month}`
        },
        rotate: 45, // 略微倾斜，避免重叠
        interval: 0, // 强制显示所有标签
      },
      splitLine: { show: false }, // 不显示网格线
    },
    yAxis: {
      type: 'value',
      name: '边坡角度(°)',
      min: function (value) {
        return Math.floor(value.min - 5)
      },
      axisLabel: { color: '#9fc8ff' },
      splitLine: { lineStyle: { color: 'rgba(0, 255, 255, 0.15)' } },
    },
    series: series,
  }

  slopeChartInstance.setOption(option)
}

// 计算指标统计
const summary = reactive({
  title: '',
  currentAverage: 0,
  baselineAverage: 0,
  increaseAngle: 0,
  increaseRate: 0,
})

function calculateSlopeSummaryFromSeries(slopeMonitoringSeries) {
  const seriesList = Object.values(slopeMonitoringSeries)

  if (
    seriesList.length === 0 ||
    seriesList.some((item) => item.data.length === 0)
  ) {
    return null
  }

  // 提取每个点的最新值（当前）
  const currentValues = seriesList.map((item) => {
    return item.data[item.data.length - 1].measureValue
  })

  // 提取每个点的最早值（作为建设前基准）
  const baselineValues = seriesList.map((item) => {
    return item.data[0].measureValue
  })

  const avgCurrent = parseFloat(
    (currentValues.reduce((a, b) => a + b, 0) / currentValues.length).toFixed(
      1,
    ),
  )
  const avgBaseline = parseFloat(
    (baselineValues.reduce((a, b) => a + b, 0) / baselineValues.length).toFixed(
      1,
    ),
  )

  const increase = parseFloat((avgCurrent - avgBaseline).toFixed(1))
  const rate = parseFloat(((increase / avgBaseline) * 100).toFixed(1))

  console.log(
    'currentValues',
    currentValues,
    'baselineValues',
    baselineValues,
    'avgCurrent',
    avgCurrent,
    'avgBaseline',
    avgBaseline,
    'increase',
    increase,
    'rate',
    rate,
    `当前平均边坡角 ${avgCurrent}°，较建设前提高 +${increase}°，提高幅度 ${rate}%`,
  )
  summary.title = `当前平均边坡角 ${avgCurrent}°，较建设前提高 +${increase}°，提高幅度 ${rate}%`
  summary.currentAverage = avgCurrent
  summary.baselineAverage = avgBaseline
  summary.increaseAngle = increase
  summary.increaseRate = rate
  return {
    currentAverage: avgCurrent,
    baselineAverage: avgBaseline,
    increaseAngle: increase,
    increaseRate: rate,
  }
}

// 初始化可编辑的测线坐标
function initEditableLines(dataList) {
  // 如果没有传参，就尝试用全局变量
  const sourceData = dataList || slopeChartData.value
  console.log(dataList)

  if (!sourceData || sourceData.length === 0) {
    console.warn('没有监测点数据可用于初始化编辑列表')
    editableLines.value = []
    return
  }

  // 映射后端字段 -> 前端编辑组件需要的格式
  editableLines.value = sourceData.map((item) => ({
    id: item.slopeId, // 后端字段: slopeId
    name: item.slopeName, // 后端字段: slopeName

    // 构造坐标数组: [[起点经, 起点纬], [终点经, 终点纬]]
    coordinates: [
      [item.startLongitude, item.startLatitude],
      [item.endLongitude, item.endLatitude],
    ],

    // 绑定原始对象，方便保存时提取其他信息
    raw: item,
  }))

  console.log('✅ 编辑列表已更新 (来自API):', editableLines.value)
}

// 应用测线坐标更改
async function applyLineChanges(lineIndex) {
  const line = editableLines.value[lineIndex]
  console.log('准备保存:', line)
  let startHeight, endHeight
  try {
    startHeight = await map3dUtil.getElevation(
      line.coordinates[0][1],
      line.coordinates[0][0],
    )
    endHeight = await map3dUtil.getElevation(
      line.coordinates[1][1],
      line.coordinates[1][0],
    )
  } catch (err) {
    ElMessage.warning('无法获取地形高程，请手动输入')
    // 或者 fallback 到用户输入字段
    startHeight = line.startHeight || 0
    endHeight = line.endHeight || 0
  }

  // 1. 构造后端需要的参数
  const params = {
    slopeName: line.name,
    // 从 coordinates 数组提取经纬度
    startLongitude: line.coordinates[0][0],
    startLatitude: line.coordinates[0][1],
    endLongitude: line.coordinates[1][0],
    endLatitude: line.coordinates[1][1],
    // 关联 ID
    monitorIndexId: currentIndicator.value.indexId,
    subTopicId: childTopicNow.value.id,
    startHeight: startHeight.toFixed(2),
    endHeight: endHeight.toFixed(2),
  }

  console.log(params)
  try {
    let res
    // 2. 判断是新增还是更新
    // 逻辑：如果 id 是字符串且以 'slope-line-' 开头（这是 addNewLine 生成的临时ID），说明是新增
    if (
      typeof line.id === 'string' &&
      line.id.toString().startsWith('slope-line-')
    ) {
      // --- 新增接口 ---
      res = await addSlopeAngleMonitoringData(params)
    } else {
      // --- 更新接口 ---
      // 更新需要传真实的 slopeId
      params.slopeId = line.id
      res = await updateSlopeAngleMonitoringData(params)
    }

    // 3. 处理响应
    if (res.code === 200) {
      ElMessage.success('保存成功')

      // 如果处于地图编辑模式，保存后自动退出编辑模式
      if (isMapEditMode.value && currentEditingLineIndex.value === lineIndex) {
        if (map3dUtil) map3dUtil.disableEditMode()
        isMapEditMode.value = false
        currentEditingLineIndex.value = null
      }

      // 4. 刷新所有数据
      await refreshSlopeData()
    } else {
      ElMessage.error(res.msg || '保存失败')
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('保存请求发生错误')
  }
}

// 辅助函数：重新获取数据并刷新界面（地图、图表、列表）
async function refreshSlopeData() {
  // 校验必要参数
  if (!currentIndicator.value || !childTopicNow.value) return

  try {
    const res = await getSlopeAngleMonitoringPoints(
      currentIndicator.value.indexId,
      childTopicNow.value.id,
    )

    if (res.code === 200 && res.data) {
      // 1. 更新图表数据源
      slopeChartData.value = res.data

      // 2. 更新编辑列表
      initEditableLines(res.data)

      // 3. 刷新图表
      nextTick(() => {
        initSlopeChart()
      })

      // 4. 刷新地图上的线
      if (map3dUtil) {
        map3dUtil.clearSlopeMeasurementLines()
        const mapLines = res.data.map((item) => ({
          id: item.slopeId,
          name: item.slopeName,
          coordinates: [
            [item.startLongitude, item.startLatitude],
            [item.endLongitude, item.endLatitude],
          ],
          ...item,
        }))
        // 重新绘制
        map3dUtil.addSlopeMeasurementLines({ slopeMeasurementLines: mapLines })
      }
    }
  } catch (e) {
    console.error('刷新数据失败:', e)
  }
}

// 切换单条测线的地图编辑模式
function toggleLineMapEdit(lineIndex) {
  // 如果当前正在编辑这条线，则退出编辑
  if (isMapEditMode.value && currentEditingLineIndex.value === lineIndex) {
    if (map3dUtil) {
      map3dUtil.disableEditMode()
    }
    isMapEditMode.value = false
    currentEditingLineIndex.value = null
    ElMessage.info('已退出地图编辑模式')
    return
  }

  // 如果正在编辑其他线，先退出
  if (isMapEditMode.value && map3dUtil) {
    map3dUtil.disableEditMode()
  }

  // 启用当前测线的地图编辑
  isMapEditMode.value = true
  currentEditingLineIndex.value = lineIndex

  const line = editableLines.value[lineIndex]

  // 构造临时topic对象，只包含当前编辑的测线
  const tempTopic = {
    id: 101,
    topicName: '精准靠帮开采',
    slopeMeasurementLines: [line],
  }

  if (map3dUtil) {
    map3dUtil.enableEditMode(tempTopic, (editData) => {
      console.log('📥 地图编辑回调接收到数据:', editData)

      // 更新可编辑坐标数据（editData.lineIndex 在临时topic中永远是0）
      if (editableLines.value[lineIndex]) {
        const newCoords = editData.newCoordinates.map((coord) => {
          if (Array.isArray(coord) && coord.length === 2) {
            return [coord[0], coord[1]]
          }
          console.error('❌ 坐标格式错误:', coord)
          return [0, 0]
        })

        editableLines.value[lineIndex].coordinates = newCoords
        console.log('✅ 已更新 editableLines:', editableLines.value[lineIndex])
      }

      ElMessage.success('坐标已更新')
    })

    ElMessage.info(
      `正在编辑 ${line.name}，拖动地图上的红色(起点)和蓝色(终点)标记调整位置`,
    )
  }
}

// 新增测线
function addNewLine() {
  // 获取地图中心点作为默认位置
  let defaultCoords = [
    [111.293, 39.755], // 起点
    [111.293, 39.754], // 终点
  ]

  const newLine = {
    id: `slope-line-${lineIdCounter}`,
    name: `测线${lineIdCounter}`,
    coordinates: defaultCoords,
    slopeAngles: [
      { period: '建设前', angle: 35.0 },
      { period: '建设中', angle: 40.0 },
      { period: '建设后', angle: 45.0 },
    ],
  }

  editableLines.value.push(newLine)
  lineIdCounter++

  ElMessage.success(`已添加 ${newLine.name}，请编辑坐标和边坡角数据`)
}

// 删除测线
function deleteLine(lineIndex) {
  const line = editableLines.value[lineIndex]

  // 情况 A: 删除还没保存的“新增行” (临时数据)
  // 直接从数组移除，不需要调接口
  if (
    typeof line.id === 'string' &&
    line.id.toString().startsWith('slope-line-')
  ) {
    editableLines.value.splice(lineIndex, 1)

    // 如果正在编辑这一行，退出编辑模式并移除地图上的临时图形
    if (isMapEditMode.value && currentEditingLineIndex.value === lineIndex) {
      if (map3dUtil) {
        map3dUtil.disableEditMode()
        // 注意：如果是新增时的临时图形，disableEditMode 通常会处理。
        // 如果有残留，可能需要 map3dUtil.removeGraphic(line.id)
      }
      isMapEditMode.value = false
      currentEditingLineIndex.value = null
    }
    return
  }

  // 情况 B: 删除已存在的真实数据
  ElMessageBox.confirm(`确定要删除 ${line.name} 吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      try {
        // 调用删除接口 (传入 slopeId)
        const res = await deleteSlopeAngleMonitoringData(line.id)

        if (res.code === 200) {
          ElMessage.success('删除成功')
          // 刷新数据
          await refreshSlopeData()
        } else {
          ElMessage.error(res.msg || '删除失败')
        }
      } catch (e) {
        console.error(e)
        ElMessage.error('删除请求出错')
      }
    })
    .catch(() => {
      // 取消删除，不做操作
    })
}

// ========== 粉尘传感器数据显示功能 ==========

// 初始化粉尘实时数据图表
function initDustRealtimeChart() {
  if (!dustRealtimeChartRef.value) return

  // 销毁旧实例
  if (dustRealtimeChartInstance) {
    dustRealtimeChartInstance.dispose()
  }

  // 生成24小时模拟数据
  const hours = []
  const data = []
  for (let i = 0; i < 24; i++) {
    hours.push(`${i}:00`)
    // 根据选择的数据类型生成不同范围的数据
    let baseValue = 80
    if (selectedDustDataType.value === 'pm10') {
      baseValue = 100
    } else if (selectedDustDataType.value === 'tsp') {
      baseValue = 130
    }
    data.push(baseValue + Math.floor(Math.random() * 40) - 20)
  }

  // 创建图表实例
  dustRealtimeChartInstance = echarts.init(dustRealtimeChartRef.value)

  // 配置图表选项（参考主页面样式）
  const option = {
    color: ['#FF4683'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#00d6ff',
      textStyle: {
        color: '#fff',
      },
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985',
        },
      },
    },
    legend: {
      data: [selectedDustDataType.value.toUpperCase()],
      icon: 'circle',
      textStyle: {
        color: '#9fc8ff',
        fontSize: 13,
      },
      top: 5,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: hours,
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 1,
        },
      },
      axisLabel: {
        color: '#d5dbdb',
        fontSize: 10,
      },
    },
    yAxis: {
      type: 'value',
      name: 'μg/m³',
      nameTextStyle: {
        color: '#9fc8ff',
        fontSize: 13,
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 1,
        },
      },
      axisLabel: {
        color: '#d5dbdb',
        fontSize: 10,
      },
      splitLine: {
        lineStyle: {
          color: '#72767B',
          type: 'dashed',
          opacity: 0.3,
        },
      },
    },
    series: [
      {
        name: selectedDustDataType.value.toUpperCase(),
        type: 'line',
        symbol: 'none',
        sampling: 'lttb',
        smooth: true,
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
        data: data,
      },
    ],
  }

  dustRealtimeChartInstance.setOption(option)
}

// 初始化粉尘时期对比图表
function initDustPeriodChart() {
  if (!dustPeriodChartRef.value) return

  // 销毁旧实例
  if (dustPeriodChartInstance) {
    dustPeriodChartInstance.dispose()
  }

  // 生成三个时期的12个月模拟数据
  const months = []
  const data2025 = []
  const data2026 = []
  const data2027 = []

  // 根据选择的数据类型设置基准值
  let baseValue2025 = 90
  let baseValue2026 = 110
  let baseValue2027 = 75

  if (selectedDustDataType.value === 'pm10') {
    baseValue2025 = 110
    baseValue2026 = 135
    baseValue2027 = 95
  } else if (selectedDustDataType.value === 'tsp') {
    baseValue2025 = 140
    baseValue2026 = 170
    baseValue2027 = 120
  }

  // 生成12个月的数据
  for (let i = 1; i <= 12; i++) {
    months.push(`${i}月`)
    data2025.push(baseValue2025 + Math.floor(Math.random() * 30) - 15)
    data2026.push(baseValue2026 + Math.floor(Math.random() * 30) - 15)
    data2027.push(baseValue2027 + Math.floor(Math.random() * 30) - 15)
  }

  // 创建图表实例
  dustPeriodChartInstance = echarts.init(dustPeriodChartRef.value)

  // 配置图表选项
  const option = {
    color: ['#FF6B6B', '#FFA500', '#00d361'],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#00d6ff',
      textStyle: {
        color: '#fff',
      },
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985',
        },
      },
    },
    legend: {
      data: ['2025年', '2026年', '2027年'],
      icon: 'circle',
      textStyle: {
        color: '#9fc8ff',
        fontSize: 12,
      },
      top: 5,
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: months,
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 1,
        },
      },
      axisLabel: {
        color: '#d5dbdb',
        fontSize: 10,
      },
    },
    yAxis: {
      type: 'value',
      name: 'μg/m³',
      nameTextStyle: {
        color: '#9fc8ff',
        fontSize: 13,
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 1,
        },
      },
      axisLabel: {
        color: '#d5dbdb',
        fontSize: 10,
      },
      splitLine: {
        lineStyle: {
          color: '#72767B',
          type: 'dashed',
          opacity: 0.3,
        },
      },
    },
    series: [
      {
        name: '2025年',
        type: 'line',
        symbol: 'none',
        sampling: 'lttb',
        smooth: true,
        lineStyle: {
          width: 2,
        },
        itemStyle: {
          color: '#FF6B6B',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(255, 107, 107, 0.3)',
            },
            {
              offset: 1,
              color: 'rgba(255, 107, 107, 0.05)',
            },
          ]),
        },
        data: data2025,
      },
      {
        name: '2026年',
        type: 'line',
        symbol: 'none',
        sampling: 'lttb',
        smooth: true,
        lineStyle: {
          width: 2,
        },
        itemStyle: {
          color: '#FFA500',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(255, 165, 0, 0.3)',
            },
            {
              offset: 1,
              color: 'rgba(255, 165, 0, 0.05)',
            },
          ]),
        },
        data: data2026,
      },
      {
        name: '2027年',
        type: 'line',
        symbol: 'none',
        sampling: 'lttb',
        smooth: true,
        lineStyle: {
          width: 2,
        },
        itemStyle: {
          color: '#00d361',
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            {
              offset: 0,
              color: 'rgba(0, 211, 97, 0.3)',
            },
            {
              offset: 1,
              color: 'rgba(0, 211, 97, 0.05)',
            },
          ]),
        },
        data: data2027,
      },
    ],
  }

  dustPeriodChartInstance.setOption(option)
}

// 更新粉尘图表
function updateDustChart() {
  nextTick(() => {
    initDustRealtimeChart()
    initDustPeriodChart()
  })
}

// 初始化植物生物量图表
function initBiomassChart() {
  if (!biomassChartRef.value) return

  // 销毁旧实例
  if (biomassChartInstance) {
    biomassChartInstance.dispose()
  }

  // 获取生物量数据
  const topic = childTopicNow.value
  if (!topic || !topic.biomassData) {
    console.error('❌ 没有植物生物量数据')
    return
  }

  // 准备图表数据
  const periods = topic.biomassData.map((item) => item.period)
  const values = topic.biomassData.map((item) => item.value)
  const unit = topic.biomassData[0].unit

  // 创建图表实例
  biomassChartInstance = echarts.init(biomassChartRef.value)

  // 配置图表选项
  const option = {
    title: {
      text: '植物生物量变化趋势',
      textStyle: {
        color: '#00d6ff',
        fontSize: 16,
        fontFamily: 'PangMen',
      },
      left: 'center',
      top: 10,
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderColor: '#00d6ff',
      textStyle: {
        color: '#fff',
      },
      formatter: function (params) {
        const item = params[0]
        return `${item.axisValue}<br/>${item.marker}生物量: ${item.value} ${unit}`
      },
    },
    grid: {
      left: '12%',
      right: '12%',
      top: '25%',
      bottom: '18%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: periods,
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 2,
        },
      },
      axisLabel: {
        color: '#9fc8ff',
        fontSize: 13,
        fontWeight: 'bold',
      },
    },
    yAxis: {
      type: 'value',
      name: `生物量(${unit})`,
      nameTextStyle: {
        color: '#9fc8ff',
        fontSize: 13,
      },
      axisLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.4)',
          width: 2,
        },
      },
      axisLabel: {
        color: '#9fc8ff',
        fontSize: 12,
      },
      splitLine: {
        lineStyle: {
          color: 'rgba(0, 255, 255, 0.15)',
        },
      },
    },
    series: [
      {
        name: '植物生物量',
        type: 'bar',
        data: values,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#00d361' },
            { offset: 1, color: '#00d6ff' },
          ]),
          borderRadius: [5, 5, 0, 0],
        },
        label: {
          show: true,
          position: 'top',
          formatter: '{c} ' + unit,
          fontSize: 12,
          color: '#fff',
          fontWeight: 'bold',
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          padding: [4, 8],
          borderRadius: 3,
        },
        emphasis: {
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#00ff88' },
              { offset: 1, color: '#00ffff' },
            ]),
          },
        },
      },
      {
        name: '生物量趋势',
        type: 'line',
        data: values,
        smooth: true,
        lineStyle: {
          width: 3,
          color: '#ffa500',
        },
        symbolSize: 10,
        symbol: 'circle',
        itemStyle: {
          color: '#ffa500',
          borderWidth: 2,
          borderColor: '#fff',
        },
      },
    ],
  }

  biomassChartInstance.setOption(option)
  console.log('✅ 植物生物量图表已初始化')
}

// 显示时期对比分析弹窗
function showPeriodAnalysis() {
  periodAnalysisDialogRef.value?.show()
}

// 显示或隐藏历史影像
function showOrHideHistory() {
  showHistoryData.value = !showHistoryData.value
}

// 切换加载图
function bottomChangeBtn(id) {
  if (
    compareStore.compareName == 'roller' ||
    compareStore.compareName == 'sideBySide'
  ) {
    ElMessage.warning('请先关闭对比功能，再切换模块！')
    return
  }
  if (btnId.value == id) {
    btnId.value = null
  } else {
    btnId.value = id
  }
  // btnId.value = id
  btnList.value[id - 1].show = !btnList.value[id - 1].show
  if (btnList.value[id - 1].show) {
    btnList.value.forEach((item) => {
      if (item.id != id) {
        item.show = false
      }
    })
  }
  // 如果卫星图层关闭，请清除正射影像
  if (btnId.value == null && id === 1) {
    map3dUtil.clearWms()
  }
  // 如果倾斜模型图层关闭，请清除倾斜模型
  if (btnId.value == null && id === 2) {
    map3dUtil.clear3Dtiles()
  }
  // 重置选中索引
  colorIndex.value = null
  activeSatelliteId.value = null

  switch (id) {
    // 卫星数据
    case 1:
      if (btnList.value[id - 1].show) {
        // selectSatelliteData('');
        filterSatellite()
      }
      break
    // 倾斜模型
    case 2:
      if (btnList.value[id - 1].show) {
        selectUav3DtilesData()
      }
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

function selectUav3DtilesData() {
  const params = {
    mineId: localStorage.getItem('mineId'),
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
      if (!type) {
        satelliteDataOptions.value = res.data
      }
    }
  })
}

// 卫星种类筛选
function filterSatellite() {
  const productType = findProductTypeByPath(
    satelliteTypes.value,
    cascaderOptions.value,
  )
  selectSatelliteData(productType)
}

// 对比按钮
function showCompareDialog(type) {
  useCompareStore().setCompareName(type)
  // 如果已经在对比模式且类型相同，则结束对比
  if (showDialog.value && compareType.value === type) {
    showDialog.value = false
    compareType.value = null
    compareStart.value = false
    useCompareStore().setCompareName(null)
    compareDialogRef.value?.reset()
    map3dUtil.clearCompare()
    switch (oldBtnId.value) {
      case 1: // 减损开采
        mapInstance.setCameraView({"lat":39.718074,"lng":111.261037,"alt":13746.6,"heading":360,"pitch":-75})
        break
      case 2: // 立体保水
        mapInstance.setCameraView({"lat":39.785119,"lng":111.173568,"alt":7892.2,"heading":99.9,"pitch":-45.2})
        break
      case 3: // 造土活土
        mapInstance.setCameraView({"lat":39.778468,"lng":111.226085,"alt":10117.9,"heading":93.5,"pitch":-80.4})
        break
      case 4: // 联合修复
        mapInstance.setCameraView({"lat":39.76314,"lng":111.254096,"alt":11467.2,"heading":307.8,"pitch":-83.3})
        break
      default:
        break
    }
    return
  }
  // 如果已经在其他对比模式，先结束之前的对比
  if (showDialog.value) {
    map3dUtil.clearCompare()
  }

  // 开始新的对比
  compareType.value = type
  showDialog.value = true
  compareDialogRef.value.show()
}

const compareStart = ref(false) // 是否开启对比，若为true，则隐藏左侧栏
const compareModelName = ref({
  leftModelName: '',
  rightModelName: ''
})
// 开始对比功能
function startCompare(leftData, rightData, dataNameObj) {
  topicsParentShow.value = false
  compareModelName.value = dataNameObj
  compareStart.value = true
  if (compareType.value === 'roller') {
    map3dUtil.rollerBlindCompare(leftData, rightData,)
  } else if (compareType.value === 'sideBySide') {
    map3dUtil.sideBySideCompare(leftData, rightData, callbackMeasureEnd, indicatorName.value)
  }
}

function cancelCompare() {
  useCompareStore().setCompareName(null)
  showDialog.value = false
  compareStart.value = false
  topicsParentShow.value = true
}

const dialogVisible = ref(false) // 边坡角保存弹框
const slopeInfoForm = ref({
  id: null,
  leftData: 0,
  rightData: 0,
  time: null
}) // 边坡角保存弹框
// 对比测量中结束的回调
function callbackMeasureEnd(e, oldData) {
  if (e.mtype == "heightTriangleMeasure") { // 边坡角测量
    slopeInfoForm.value.leftData = parseFloat(oldData)
    const rangeNow = e.graphic._measureLable._text.substring(e.graphic._measureLable._text.indexOf('角度:')+3,e.graphic._measureLable._text.indexOf('°'))
    slopeInfoForm.value.rightData = parseFloat(rangeNow)
    slopeInfoForm.value.time = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
    slopeInfoForm.value.id = slopeInfoForm.value.time.substring(12,18)
    dialogVisible.value = true
    childTopicNow.value = childTopicInfo.value.detail.subTopicList[0]
  } else if (e.mtype == "areaMeasure") { // 水平面积测量
    slopeInfoForm.value.leftData = parseFloat(oldData)
    const rangeNow = e.graphic._measured.area.toFixed(2)
    slopeInfoForm.value.rightData = parseFloat(rangeNow)
    slopeInfoForm.value.time = dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss')
    slopeInfoForm.value.id = slopeInfoForm.value.time.substring(12,18)
    dialogVisible.value = true
    childTopicNow.value = childTopicInfo.value.detail.subTopicList[2]
  }
}

// 边坡角取消
function slopeDataCancel() {
  ElMessageBox.confirm(
    '未保存的数据会清除掉，确定要取消保存吗？',
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    dialogVisible.value = false
    map3dUtil.measureCommand('清除结果')
    slopeInfoForm.value = {
      id: null,
      leftData: 0,
      rightData: 0,
      time: null
    }
  }).catch(() => {
  })
}
const jskcMetricRef = ref(null)
// 边坡角保存
function slopeDataSubmit() {
  jskcMetricRef.value.pushData(JSON.parse(JSON.stringify(slopeInfoForm.value)))
  dialogVisible.value = false
}


// 切换顶部按钮
const topBtnList = ref([
  { id: 1, name: '减损开采技术', value: 0, show: false },
  { id: 2, name: '立体保水技术', value: 0, show: false },
  { id: 3, name: '造土活土技术', value: 0, show: false },
  { id: 4, name: '联合修复技术', value: 0, show: false },
])

// 更新顶部按钮
const subTopicList = ref([])
const colors = ['#00ffff', '#00ff00', '#ffff00', '#ff0000', '#ffa500']

function updateSubTopic(newSubTopicList) {
  subTopicList.value = newSubTopicList
  
  // 1. 准备数据数组
  const allMapData = []
  // 2. 遍历处理数据（如果有的话）
  if (newSubTopicList && newSubTopicList.length > 0) {
    for (let index = 0; index < newSubTopicList.length; index++) {
      const item = newSubTopicList[index]
      // let coordinates = []
      const geoData = JSON.parse(item.subTopicCoverage)
      // try {
      //   if (item.subTopicCoverage) {
      //     const geoData = JSON.parse(item.subTopicCoverage)
      //     if (geoData.type == "Polygon") {
      //       if ( geoData && geoData.coordinates && geoData.coordinates.length > 0 ) {
      //         coordinates = geoData.coordinates[0]
      //       }
      //     } else if (geoData.type == "MultiPolygon") {
      //       if ( geoData && geoData.coordinates && geoData.coordinates.length > 0 ) {
      //         coordinates = geoData.coordinates
      //       }
      //     }
      //   }
      // } catch (e) {
      //   console.error('坐标解析失败:', item.subTopicDescription, e)
      // }

      if (geoData) {
        allMapData.push({
          id: item.subTopicId,
          topicName: item.subTopicName,
          // position: coordinates,
          position: geoData,
          color: colors[index % colors.length],
          rawStart: item.subTopicBegin,
          rawEnd: item.subTopicEnd,
          parentTopic: {
            topicName: item.topicName || '',
          },
        })
      }
    }
  }

  // 从而确保地图被清空。
  if (map3dUtil) {
    map3dUtil.clearTopicsRange()
    allMapData.forEach((item) => {
      // 传递两个不同的回调函数：第一个是标题点回调，第二个是多边形区域回调
      map3dUtil.addTopicsRange(item, 'z', click)
    })
  }
}

// 更新顶部指标
const monitoringIndicators = ref([])

function updateIndicator(newIndicators) {
  monitoringIndicators.value = newIndicators
  console.log('更新后的指标:', monitoringIndicators.value)
  // fly到指标位置
  if (monitoringIndicators.value.length > 0 && map3dUtil) {
    const firstIndicator = monitoringIndicators.value[0]
    // flyToFirstSubTopic(firstIndicator)
  }
}

// flyto 指定位置
function flyToFirstSubTopic(indicator) {
  const firstSubTopic = indicator.subTopics?.[0]
  if (!firstSubTopic) return

  try {
    const geoJson = JSON.parse(firstSubTopic.subTopicCoverage)
    const coordinates = geoJson.coordinates?.[0] || []
    if (coordinates.length === 0) return

    // 计算中心点（忽略高度）
    let sumLng = 0,
      sumLat = 0
    for (const [lng, lat] of coordinates) {
      sumLng += lng
      sumLat += lat
    }
    const centerLng = sumLng / coordinates.length
    const centerLat = sumLat / coordinates.length

    const height = 150 // 👈 直接设为 150~250 米之间

    if (mapInstance && map3dUtil) {
      mapInstance.flyToPoint(
        new mars3d.LngLatPoint(centerLng, centerLat, height),
        {
          pitch: -75, // 更陡的俯视角（-90 是垂直向下）
          heading: 0, // 正北朝上
          duration: 1.2,
          complete: () => {
            console.log('已贴近目标区域，高度:', height, '米')
          },
        },
      )
    }
  } catch (e) {
    console.error('飞行失败:', e)
  }
}

// 获取wms链接并加载
async function addWms(data, index, callBackStatus) {
  if (callBackStatus !== 1) return
  proxy.$modal.loading('请稍后...')
  try {
    const params = {
      minioObjectName: data.minioFileName.split('.')[0],
    }
    const res = await getRgbTilesMetadata(params)
    const { proj, maxzoom, minzoom, tilesize, tiletrans, bounds, contentType } =
      res.data
    // 构建正确的 TMS URL
    const metaUrl = `https://www.cumthuance.top:444/rgb-fusion-slices/${data.minioFileName.replace('.tif', '')}`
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
        // colorIndex.value = index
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
}

// 获取三维模型链接并加载
function add3Dtiles(data, index) {
  proxy.$modal.loading('请稍后...')
  get3DtilesUrl({ minioFileName: data.minioFileName })
    .then((res) => {
      if (res.code == 200) {
        colorIndex.value = index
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
  colorIndex.value = null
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

// 清除测线
function clearAllSlopeLines() {
  // 1. 清空编辑列表
  editableLines.value = []

  // 2. 清除地图上的测线（关键！）
  if (map3dUtil && typeof map3dUtil.clearSlopeMeasurementLines === 'function') {
    map3dUtil.clearSlopeMeasurementLines()
  }

  // 3. 清空图表数据
  slopeChartData.value = []

  // 4. 退出地图编辑模式（如果正在编辑）
  if (isMapEditMode.value && map3dUtil) {
    map3dUtil.disableEditMode()
    isMapEditMode.value = false
    currentEditingLineIndex.value = null
  }
}
const oldBtnId = ref(null)

function topChangeBtn(val) {
  topicsParentShow.value = true
  //关闭已经打开的图表
  closeDust()
  soilbulk.value = 0;//重置土壤添加按钮状态
  switch (val) {
    case 1: // 减损开采
      mapInstance.setCameraView({"lat":39.718074,"lng":111.261037,"alt":13746.6,"heading":360,"pitch":-75})
      break
    case 2: // 立体保水
      mapInstance.setCameraView({"lat":39.785119,"lng":111.173568,"alt":7892.2,"heading":99.9,"pitch":-45.2})
      break
    case 3: // 造土活土
      mapInstance.setCameraView({"lat":39.778468,"lng":111.226085,"alt":10117.9,"heading":93.5,"pitch":-80.4})
      break
    case 4: // 联合修复
      mapInstance.setCameraView({"lat":39.76314,"lng":111.254096,"alt":11467.2,"heading":307.8,"pitch":-83.3})
      break
    default:
      break
  }
  plantShow.value = false
  if (oldBtnId.value !== val) {
    // 关闭工程总览模式
    showAllTopicsMode.value = false
    // 更新顶部按钮显示状态
    topBtnList.value.forEach((btn) => {
      btn.show = btn.id === val
      if (btn.show) {
        oldBtnId.value = btn.id
      }
    })
    childTopicNow.value = { topicName: '', id: null }
    // 切换对应的二级菜单
    switchMenuByTopButton(val)
  }
}


const plantDiversityRef = ref(null)
const plantIndex = ref(null)
const imageLayerData = ref(null)
const positionData = ref([])
const tifDataList = ref([])
// 添加地图点击事件
function addClick() {
  mapInstance.on(mars3d.EventType.click, (event) => {
    // 先检查是否点击了图形对象
    const graphic = event.graphic
    // 如果不是点击任务图层或没有taskId，继续执行原有的Z值获取逻辑
    if (plantIndex.value == null) {
      return
    } else if (currentIndicator.value.indexId == 8) {
      if (tifDataList.value && imageLayerData.value) {
        const cartesian = event.cartesian
        if (cartesian) {
          const point = mars3d.LngLatPoint.fromCartesian(cartesian)
          if (comparePosition(point)) {
            getZValue(point, event.cartesian)
          }
        }
      }
    }
  })
}

// 比较位置
const comparePosition = (clickPosition) => {
  if (clickPosition) {
    const { lng, lat } = clickPosition
    // 和记录的位置比较是否在范围内
    const { xmax, xmin, ymax, ymin } = positionData.value
    if (lng >= xmin && lng <= xmax && lat >= ymin && lat <= ymax) {
      return true
    }
    return false
  }
}

// 生态参量的回调
function callbackSuccess(layer) {
  imageLayerData.value = layer
  // if (isPlay.value) {
  //   playState = 2
  // }
}

// 加载生态参量-植物生物量
function addEcologicalData(data, value, list, dataList) {
  plantIndex.value = value
  positionData.value = list
  tifDataList.value = dataList
  map3dUtil.addEcologicalData(data, callbackSuccess)
}

// 获取z值曲线图
async function getZValue(point, position) {
  proxy.$modal.loading('请稍后...')
  try {
    // 创建所有请求的Promise数组
    const dateList = [] // 日期数据
    const zList = [] // z值数据
    const promises = tifDataList.value.map((item) => {
      const dateTime = item.imageDate
      dateList.unshift(dateTime)
      let params = {
        minioBucket: item.minioBucket,
        minioObject: item.minioObject,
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
    // 统一处理结果
    // chartShow.value = true
    nextTick(() => {
      proxy.$refs['plantDiversityRef'].pushEchartData(dateList, zList)
    })
    const html = `<div class='map-modal'>当前z值：${zList[plantIndex.value]}</div>`
    mapInstance.openPopup(position, html)
  } catch (error) {
    console.error('请求出错:', error)
    proxy.$modal.closeLoading()
  } finally {
    proxy.$modal.closeLoading()
  }
}

//清除生物量
function clearEcological() {
  plantIndex.value = null
  imageLayerData.value = null
  tifDataList.value = []
  map3dUtil.clearEcological()
}

// 监听植物生物量如果为false，则清除加载的图层
watch(() => plantShow.value, () => {
    if (!plantShow.value) {
      clearEcological()
    }
  },
  { deep: true }
)
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px 8px 8px 0px;
  position: relative;
  .projectIns {
    top: 8px !important;
    left: 410px !important;
    padding-left: 0px !important;
    z-index: 999;
  }

  .projectInsCopyMap {
    top: 8px !important;
    left: 0px !important;
    padding-left: 0px !important;
    z-index: 999;
  }

  .sidebar-left {
    width: 400px;
    height: 100%;
    display: flex;
    align-items: center;

    .menu {
      width: 50px;
      height: 100%;

      .menu-child {
        width: 40px;
        height: 150px;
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
      }

      .menu-child:hover {
        scale: 1.05;
      }

      .menu-child:active {
        scale: 0.9;
        color: orange;
      }

      // 工程总览按钮(第一个)
      > div:nth-child(1) {
        height: 160px;
        background: linear-gradient(
          135deg,
          rgba(0, 214, 255, 0.35),
          rgba(0, 100, 255, 0.35)
        );
        border: 1px solid rgba(0, 214, 255, 0.3);
        border-radius: 4px;

        &:hover {
          background: linear-gradient(
            135deg,
            rgba(0, 214, 255, 0.45),
            rgba(0, 100, 255, 0.45)
          );
          border-color: rgba(0, 214, 255, 0.5);
        }
      }

      // 第二个按钮 - 减损开采技术
      > div:nth-child(2) {
        background-image: url('@/assets/images/ecology/dqc.png');
      }

      // 第三个按钮 - 立体保水技术
      > div:nth-child(3) {
        background-image: url('@/assets/images/ecology/swc.png');
      }

      // 第四个按钮 - 造土活土技术
      > div:nth-child(4) {
        background-image: url('@/assets/images/ecology/stc.png');
      }

      // 第五个按钮 - 联合修复技术
      > div:nth-child(5) {
        background-image: url('@/assets/images/ecology/trc.png');
      }
    }

    // 左侧父课题详情浮动面板
    .parent-topic-float-panel {
      // position: absolute;
      // top: 8px;
      // left: 55px;
      width: 350px;
      // max-height: calc(100vh - 80px);
      height: 100%;
      // overflow-y: auto;
      // scrollbar-width: none;
      pointer-events: auto;
      z-index: 100;

      &::-webkit-scrollbar {
        display: none;
      }

      // 移除 ChartCardLayout 的背景图
      :deep(.card) {
        height: 100%;
        background-image: none !important;
        background: rgba(15, 35, 45, 0.5);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(0, 255, 255, 0.3);
        // border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      }
    }
  }

  // 右侧课题详情面板（工程总览模式下显示）
  .overview-topic-detail-panel {
    position: absolute;
    top: 20%; // 距离顶部50%
    left: 415px; // 定位在左侧面板右边 (55px 侧边栏 + 350px 左侧面板 + 10px 间隔)
    width: 350px;
    max-height: calc(100vh - 160px); // 留出上下边距
    overflow-y: auto;
    scrollbar-width: none;
    pointer-events: auto;
    z-index: 100;
    animation: appear 0.3s ease-out;

    &::-webkit-scrollbar {
      display: none;
    }

    @keyframes appear {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    // 课题信息卡片
    .topic-info-card {
      background: rgba(15, 35, 45, 0.85);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(0, 255, 255, 0.3);
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      overflow: hidden;

      .topic-card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px;
        background: linear-gradient(
          135deg,
          rgba(0, 214, 255, 0.1),
          rgba(0, 100, 255, 0.1)
        );
        border-bottom: 1px solid rgba(0, 214, 255, 0.3);

        .topic-card-title {
          font-family: PangMen;
          font-size: 18px;
          color: #00d6ff;
          text-shadow: 0 0 10px rgba(0, 214, 255, 0.5);
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;

          .color-indicator {
            width: 20px;
            height: 20px;
            border-radius: 4px;
            border: 2px solid rgba(255, 255, 255, 0.6);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            flex-shrink: 0;
          }
        }

        .close-icon {
          font-size: 20px;
          color: #9fc8ff;
          cursor: pointer;
          transition: all 0.3s ease;
          flex-shrink: 0;

          &:hover {
            color: #00d6ff;
            transform: rotate(90deg);
          }
        }
      }

      .topic-card-body {
        padding: 15px;

        .info-item {
          margin-bottom: 12px;
          display: flex;
          align-items: flex-start;
          gap: 5px;

          &:last-child {
            margin-bottom: 0;
          }

          .info-label {
            color: #9fc8ff;
            font-size: 14px;
            white-space: nowrap;
            flex-shrink: 0;
          }

          .info-value {
            color: #00d361;
            font-size: 16px;
            font-weight: bold;
          }

          .info-text {
            color: #ccd6f6;
            font-size: 14px;
            line-height: 1.6;
          }
        }

        .indicators-section {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid rgba(0, 214, 255, 0.2);

          .section-title {
            font-size: 15px;
            color: #00d6ff;
            font-family: PangMen;
            margin-bottom: 10px;
          }

          .indicator-list {
            .indicator-item {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 6px 10px;
              margin-bottom: 6px;
              background: rgba(0, 0, 0, 0.2);
              border: 1px solid rgba(0, 214, 255, 0.2);
              border-radius: 4px;
              font-size: 13px;
              color: #ccd6f6;
              transition: all 0.3s ease;

              &:hover {
                background: rgba(0, 214, 255, 0.1);
                border-color: rgba(0, 214, 255, 0.4);
              }

              &:last-child {
                margin-bottom: 0;
              }

              .el-icon {
                flex-shrink: 0;
              }

              span {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }

              .indicator-name {
                color: #00d361;
                font-weight: 500;
              }
            }
          }
        }
      }
    }
  }

  // 右侧课题详情面板（工程总览模式下显示）
  .right-topic-detail-panel {
    position: absolute;
    top: 10px; // 距离顶部50%
    right: 10px; // 定位在左侧面板右边 (55px 侧边栏 + 350px 左侧面板 + 10px 间隔)
    width: 350px;
    max-height: calc(100vh - 160px); // 留出上下边距
    overflow-y: auto;
    scrollbar-width: none;
    pointer-events: auto;
    z-index: 100;
    animation: appear 0.3s ease-out;

    &::-webkit-scrollbar {
      display: none;
    }

    @keyframes appear {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    // 课题信息卡片
    .topic-info-card {
      background: rgba(15, 35, 45, 0.85);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(0, 255, 255, 0.3);
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
      overflow: hidden;

      .topic-card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px;
        background: linear-gradient(
          135deg,
          rgba(0, 214, 255, 0.1),
          rgba(0, 100, 255, 0.1)
        );
        border-bottom: 1px solid rgba(0, 214, 255, 0.3);

        .topic-card-title {
          font-family: PangMen;
          font-size: 18px;
          color: #00d6ff;
          text-shadow: 0 0 10px rgba(0, 214, 255, 0.5);
          display: flex;
          align-items: center;
          gap: 10px;
          flex: 1;

          .color-indicator {
            width: 20px;
            height: 20px;
            border-radius: 4px;
            border: 2px solid rgba(255, 255, 255, 0.6);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            flex-shrink: 0;
          }
        }

        .close-icon {
          font-size: 20px;
          color: #9fc8ff;
          cursor: pointer;
          transition: all 0.3s ease;
          flex-shrink: 0;

          &:hover {
            color: #00d6ff;
            transform: rotate(90deg);
          }
        }
      }

      .topic-card-body {
        padding: 15px;

        .info-item {
          margin-bottom: 12px;
          display: flex;
          align-items: flex-start;
          gap: 5px;

          &:last-child {
            margin-bottom: 0;
          }

          .info-label {
            color: #9fc8ff;
            font-size: 14px;
            white-space: nowrap;
            flex-shrink: 0;
          }

          .info-value {
            color: #00d361;
            font-size: 16px;
            font-weight: bold;
          }

          .info-text {
            color: #ccd6f6;
            font-size: 14px;
            line-height: 1.6;
          }
        }

        .indicators-section {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid rgba(0, 214, 255, 0.2);

          .section-title {
            font-size: 15px;
            color: #00d6ff;
            font-family: PangMen;
            margin-bottom: 10px;
          }

          .indicator-list {
            .indicator-item {
              display: flex;
              align-items: center;
              gap: 8px;
              padding: 6px 10px;
              margin-bottom: 6px;
              background: rgba(0, 0, 0, 0.2);
              border: 1px solid rgba(0, 214, 255, 0.2);
              border-radius: 4px;
              font-size: 13px;
              color: #ccd6f6;
              transition: all 0.3s ease;

              &:hover {
                background: rgba(0, 214, 255, 0.1);
                border-color: rgba(0, 214, 255, 0.4);
              }

              &:last-child {
                margin-bottom: 0;
              }

              .el-icon {
                flex-shrink: 0;
              }

              span {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
              }

              .indicator-name {
                color: #00d361;
                font-weight: 500;
              }
            }
          }
        }
      }
    }
  }

  .homepage-middle {
    flex: 1;
    position: relative;

    .top-children-div {
      width: 100%;
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 15px;
      pointer-events: auto;
      z-index: 10;

      .child-topic-btn {
        min-width: 120px;
        height: 40px;
        padding: 0 20px;
        background-image: url('@/assets/images/bi/bg-btn.png');
        background-size: 100% 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: PangMen;
        font-size: 16px;
        color: #fff;
        cursor: pointer;
        transition: all 0.3s ease;
        white-space: nowrap;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        }

        &:active {
          transform: translateY(0);
        }
      }

      .child-topic-active {
        background-image: url('@/assets/images/bi/bg-btn1.png');
        color: #04c47d;
      }
    }

    .bottom-content {
      width: 900px;
      height: 160px;
      background-image: url('@/assets/images/bi/historyBg.png');
      background-size: 100% 100%;
      position: absolute;
      left: 50%;
      bottom: 50px;
      transform: translate(-50%, -20%);
      pointer-events: all;

      .filter-div {
        position: absolute;
        height: 40px;
        width: 200px;
        top: -5px;
        right: 50px;
      }

      .bottom-content-title {
        height: 28px;
        width: 300px;
        line-height: 38px;
        font-size: 18px;
        font-family: PangMen;
        color: #eef1fa;
        margin-left: 60px;
        margin-bottom: 6px;
      }

      .bottom-content-div {
        width: 880px;
        margin: 1px 10px;
        height: 120px;
        display: flex;
        align-items: center;
        overflow-x: auto;
        pointer-events: auto;

        .bottom-content-div-child {
          width: 200px;
          height: 100px;
          margin: 5px 10px 5px 0px;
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

      // 新增：遥感影像时期选择区域
      .period-selection {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20px;
        padding: 10px 60px;
        margin-top: 10px;

        .period-item {
          flex: 1;
          max-width: 200px;
          padding: 12px 16px;
          background: linear-gradient(
            135deg,
            rgba(0, 100, 255, 0.15),
            rgba(0, 214, 255, 0.1)
          );
          border: 2px solid rgba(0, 214, 255, 0.3);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: center;

          &:hover {
            border-color: rgba(0, 214, 255, 0.6);
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 214, 255, 0.3);
            background: linear-gradient(
              135deg,
              rgba(0, 100, 255, 0.25),
              rgba(0, 214, 255, 0.15)
            );
          }

          &.active {
            border-color: #00d6ff;
            background: linear-gradient(
              135deg,
              rgba(0, 214, 255, 0.35),
              rgba(0, 100, 255, 0.25)
            );
            box-shadow: 0 0 20px rgba(0, 214, 255, 0.5);

            .period-label {
              color: #00d6ff;
              text-shadow: 0 0 10px rgba(0, 214, 255, 0.8);
            }
          }

          .period-label {
            font-size: 15px;
            font-family: PangMen;
            color: #9fc8ff;
            margin-bottom: 4px;
          }

          .period-date {
            font-size: 12px;
            color: #7a9bc8;
          }
        }
      }
    }

    .bottom-btn-div {
      position: absolute;
      bottom: 20px;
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
  }

  .sidebar-right {
    width: 380px;
    height: 100%;
    display: flex;
    align-items: center;
  }

  // 传感器数据浮动面板
  .sensor-float-panel {
    position: absolute;
    top: 8px;
    right: 20px;
    width: 350px;
    max-height: calc(100vh - 140px);
    overflow-y: auto;
    scrollbar-width: none;
    background: rgba(15, 35, 45, 0.85);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(0, 255, 255, 0.3);
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
    pointer-events: auto;
    z-index: 100;
    animation: slideInRight 0.3s ease-out;

    &::-webkit-scrollbar {
      display: none;
    }

    @keyframes slideInRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .sensor-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 15px;
      border-bottom: 1px solid rgba(0, 255, 255, 0.2);

      .sensor-title {
        font-family: PangMen;
        font-size: 17px;
        color: #00d6ff;
        text-shadow: 0 0 10px rgba(0, 214, 255, 0.5);
        flex: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .close-icon {
        font-size: 20px;
        color: #9fc8ff;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          color: #00d6ff;
          transform: rotate(90deg);
        }
      }
    }
  }

  .sidebar-top {
    width: 100%;
    height: 60px;
    position: absolute;
    top: 0px;
    left: 0px;
    display: flex;
    align-items: center;
    >div:nth-child(1) {
      width: 50%;
      text-align: right;
      padding-right: 200px;
      box-sizing: border-box;
      color: #fff;
      font-size: 22px;
      // font-family: PangMen;
    }
    >div:nth-child(2) {
      width: 50%;
      text-align:left;
      padding-left: 200px;
      box-sizing: border-box;
      text-align: center;
      color: #fff;
      font-size: 22px;
      // font-family: PangMen;
    }
  }
}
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