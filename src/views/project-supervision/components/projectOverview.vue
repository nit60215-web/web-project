<template>
  <chart-card-layout class="chart" title="示范工程总览">
    <div class="overview-div">
      <!-- 工程基本信息 -->
      <!-- <div class="title-div">
        <el-icon size="14"><Document /></el-icon> 工程基本信息
      </div>
      <div class="overview-content overview-content-info">
        <div class="indicator">
          <el-icon size="16"><Location /></el-icon>工程位置：
          <span>内蒙古自治区准格尔旗黒岱沟露天矿</span>
        </div>
        <div class="indicator">
          <el-icon size="16"><Histogram /></el-icon>总面积：
          <span>{{ totalIntegratedArea }}公顷</span>
        </div>
      </div> -->

      <!-- 示范工程总体面板 - 包含四个子课题 -->
      <div class="title-div">
        <el-icon size="14"><DataLine /></el-icon> 课题信息
      </div>
      <div class="overview-content overview-content-info">
        <div class="demonstration-project">
          <!-- 示范工程标题 - 一行显示 -->
          <div class="project-header">
            <div class="project-title">减损开采与生态修复示范工程</div>
            <div class="area-value">{{ totalIntegratedArea }}公顷</div>
            <!-- <span class="project-title"></span>
            <span class="project-divider">|</span>
            <span class="project-area">
              <span class="area-value">{{ totalIntegratedArea }}公顷</span>
            </span> -->
          </div>

          <!-- 子课题 - 两两并列显示 -->
          <div class="project-topics" v-if="topicList.length > 0">
            <!-- 第一组：减损开采技术 + 立体保水技术 -->
            <div class="topic-row">
              <div
                v-for="item in topicList"
                :key="item.topicId"
                class="topic-card-small"
                @click="handleTopicClick(item)"
                @mouseenter="handleTopicHover(item)"
                @mouseleave="handleTopicLeave">
                <div class="topic-header">
                  <div class="topic-name">
                    {{ item.topicName }}
                    <span
                      class="color-indicator"
                      :style="{ backgroundColor: item.color }"></span>
                  </div>
                </div>
                <div class="topic-body">
                  <div class="topic-info-item">
                    <span class="info-label">面积：</span>
                    <span class="info-value">{{ item.topicArea }} <span>公顷</span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 集成监管技术 - 独立显示，无标题 -->
      <div class="overview-content overview-content-info">
        <div
          class="topic-card integrated-supervision"
          @click="handleIntegratedSupervisionClick"
          @mouseenter="handleIntegratedSupervisionHover"
          @mouseleave="handleTopicLeave"
          :style="{borderColor: isShowBoundary?'rgba(0, 214, 255, 0.6)':''}"
          >
          <!-- :style="{boxShadow: isShowBoundary?'0 0 20px rgba(0, 214, 255, 0.3)':''}" -->
          <div class="topic-header">
            <div class="topic-name" :style="{color: isShowBoundary?'#00d6ff':''}">
              集成监管
              <span
                class="color-indicator"
                :style="{backgroundColor: isShowBoundary?'#00d6ff':'#909399'}"></span>
            </div>
          </div>
          <div class="topic-body">
            <div class="topic-info-item">
              <span class="info-label">示范面积：</span>
              <span class="info-value">588 公顷</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 监测设备统计 -->
      <div class="title-div">
        <el-icon size="14"><Monitor /></el-icon> 监测设备统计
      </div>
      <div class="overview-content overview-content-info">
        <div class="device-grid">
          <div
            class="device-item"
            v-for="(device, index) in deviceStats"
            :key="index">
            <div class="device-icon">
              <el-icon :size="28" :color="device.color"> 
                <Component :is="device.icon"/>
              </el-icon>
            </div>
            <div class="device-info">
              <div class="device-count">{{ device.online+device.offline }}</div>
              <div class="device-name">{{ device.name }}</div>
              <div class="device-status">
                <span class="online">{{ device.online }}在线</span>
                <span class="offline">{{ device.offline }}离线</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { onMounted, ref, computed, onActivated } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import { integratedSupervisionRange } from '../utils/data.js'
import {
  Document,
  Location,
  Histogram,
  Calendar,
  SuccessFilled,
  Monitor,
  VideoCamera,
  Position,
  WarnTriangleFilled,
  DataLine,
  CircleCheck,
  InfoFilled,
} from '@element-plus/icons-vue'
import {
  getAllDemonstrationProjects,
  getAllSensorStatus,
  getProjectDetailById,
  getSubProjects,
} from '@/api/project-supervision'

// 定义 emit 用于向父组件传递事件
const emit = defineEmits([
  'showTopicDetail',
  'hideTopicDetail',
  'showTopicDetailTemporary',
  'updateTopicList',
])

// 传感器类型配置映射
const sensorConfig = {
  粉尘传感器: { icon: Position, color: '#00d6ff' },
  物候相机: { icon: VideoCamera, color: '#00d361' },
  风蚀起沙观测系统: { icon: WarnTriangleFilled, color: '#ffa500' },
}

// 监测设备统计
const deviceStats = ref([
  { name: '土壤侵蚀监测站',
    count: 2,
    online: 2,
    offline: 0,
    icon: WarnTriangleFilled,
    color: '#ffa500',
  },
  { name: '粉尘监测仪',
    count: 4,
    online: 4,
    offline: 0,
    icon: Position,
    color: '#00d6ff',
  },
  { name: '起沙风速监测仪',
    count: 2,
    online: 2,
    offline: 0,
    icon: WarnTriangleFilled,
    color: '#ffa500',
  },
])

// 颜色定义
const topicColors = [
  '#F56C6C', // 减损开采技术课题颜色
  '#FF6B6B', // 精准靠帮开采子课题颜色
  '#FF8C8C', // 粉尘沙尘控制子课题颜色
  '#FFADAD', // 节地保土减损开采子课题颜色
  '#FF5252', // 相邻采区间协调排土子课题颜色
  '#409EFF', // 立体保水技术课题颜色
  '#FFB84D', // 造土活土技术课题及子课题颜色
  '#67C23A', // 联合修复技术课题及多个子课题颜色
]

// 格式化指标文本，突出显示数值要求
function formatIndicatorText(text) {
  if (!text) return ''

  // 匹配数值模式：百分比、度数、小数、单位等
  // 例如: 4°、50%、1.0%、2.5m/s、1.35g/cm³、30%、10%
  const pattern = /(\d+\.?\d*[°%]|[\d\.]+\s?[a-zA-Z\/³]+)/g

  return text.replace(pattern, '<span class="highlight-value">$1</span>')
}

// 处理课题卡片点击事件
function handleTopicClick(topic) {
  console.log("topic===",topic)
  emit('showTopicDetail', { ...topic, isPinned: true }) // 添加 isPinned 标记表示点击固定
}

// 处理课题卡片鼠标悬停事件
function handleTopicHover(topic) {
  emit('showTopicDetailTemporary', topic) // 传递完整的课题对象
}

// 处理课题卡片鼠标离开事件
function handleTopicLeave() {
  emit('hideTopicDetail') // 通知父组件处理隐藏逻辑
}

// 计算所有示范工程面积总和
const totalIntegratedArea = computed(() => {
  return topicList.value.reduce((sum, topic) => {
    // 从 topicArea 中提取数字部分，例如 "100公顷" 提取为 100
    const areaStr = topic.topicArea
    if (areaStr) {
      // 确保 areaStr 是字符串类型
      const str = typeof areaStr === 'string' ? areaStr : String(areaStr)
      const areaNum = parseFloat(str.replace(/[^\d.]/g, ''))
      return sum + (isNaN(areaNum) ? 0 : areaNum)
    }
    return sum
  }, 0)
})
const isShowBoundary = ref(false)
// 处理集成监管技术卡片点击事件
function handleIntegratedSupervisionClick() {
  isShowBoundary.value = !isShowBoundary.value
  emit('showTopicDetail', {
    id: 'integrated-supervision',
    isShow: isShowBoundary.value
  })
}

// 处理集成监管技术卡片鼠标悬停事件
function handleIntegratedSupervisionHover() {
  emit('showTopicDetailTemporary', {
    id: 'integrated-supervision',
    topicName: '集成监管技术',
    area: `${totalIntegratedArea.value}公顷`,
    description: '示范工程总体监管区域',
    color: '#00d6ff',
    isIntegratedSupervision: true,
  })
}

// 处理传感器数据赋值
function updateDeviceStats(sensorData) {
  // 定义默认的三个传感器类型
  // const defaultSensors = [
  //   { sensorTypeName: '粉尘传感器', total: 0, online: 0, offline: 0 },
  //   { sensorTypeName: '物候相机', total: 0, online: 0, offline: 0 },
  //   { sensorTypeName: '风蚀起沙观测系统', total: 0, online: 0, offline: 0 },
  // ]

  // // 如果有后台数据，用后台数据更新默认值
  // if (sensorData && Array.isArray(sensorData)) {
  //   // 创建一个映射，方便查找对应的数据
  //   const sensorMap = {}
  //   sensorData.forEach((item) => {
  //     sensorMap[item.sensorTypeName] = item
  //   })

  //   // 更新默认传感器的数据
  //   deviceStats.value = defaultSensors.map((defaultItem) => {
  //     const actualData = sensorMap[defaultItem.sensorTypeName]
  //     const config = sensorConfig[defaultItem.sensorTypeName]
  //     return {
  //       name: defaultItem.sensorTypeName,
  //       count: actualData ? actualData.total : 0,
  //       online: actualData ? actualData.online : 0,
  //       offline: actualData ? actualData.offline : 0,
  //       icon: config.icon,
  //       color: config.color,
  //     }
  //   })
  // } else {
  //   // 如果没有后台数据，显示默认的三个传感器，所有值为0
  //   deviceStats.value = defaultSensors.map((defaultItem) => {
  //     const config = sensorConfig[defaultItem.sensorTypeName]
  //     return {
  //       name: defaultItem.sensorTypeName,
  //       count: 0,
  //       online: 0,
  //       offline: 0,
  //       icon: config.icon,
  //       color: config.color,
  //     }
  //   })
  // }
}

// 获取所有示范工程消息
const topicList = ref([])
async function getAllProjects() {
  try {
    const res = await getAllDemonstrationProjects({totalTopicId: 1})
    if (res.code === 200) {
      // 为每个示范工程分配颜色
      const colors = [
        '#F56C6C',
        '#409EFF',
        '#FFB84D',
        '#67C23A',
        '#00d6ff',
        '#FF6B6B',
        '#67C23A',
        '#FF8C8C',
      ]
      // 逐个获取每个课题的详细信息
      const projectsWithDetails = await Promise.all(
        res.data.map(async (project, index) => {
          try {
            const detailRes = await getProjectDetailById(project.topicId)
            let projectDetail = null
            if (detailRes && detailRes.code === 200) {
              projectDetail = detailRes.data
              projectDetail.color = colors[index % colors.length]
            }
            const subTopicList = await getSubProjectsAll(project.topicId)
            if (subTopicList) {
              projectDetail.subTopicList = subTopicList
            }
            return {
              ...project,
              color: colors[index % colors.length], // 循环分配颜色
              detail: projectDetail, // 添加详细信息
            }
          } catch (err) {
            return {
              ...project,
              color: colors[index % colors.length],
              detail: null,
            }
          }
        })
      )
      topicList.value = projectsWithDetails
      console.log("hhkshfkhdksfj",projectsWithDetails)
      emit('updateTopicList', projectsWithDetails) // 向父组件传递完整的课题列表
    }
  } catch (err) {
    console.error('获取所有示范工程消息失败', err)
  }
}

// 获取所有传感器消息
async function getAllSensors() {
  try {
    const res = await getAllSensorStatus()
    if (res.code === 200) {
      updateDeviceStats(res.data)
    } else {
      // 如果请求失败或返回错误代码，显示默认的三个传感器
      updateDeviceStats(null)
    }
  } catch (err) {
    console.error('获取所有传感器消息失败', err)
    // 请求失败时显示默认的三个传感器
    updateDeviceStats(null)
  }
}

// 获取所有子课题
const getSubProjectsAll = async (projectId) => {
  try {
    const res = await getSubProjects(projectId)
    if (res.code === 200) {
      return res.data
    } else {
      console.error('获取所有子课题失败', res.msg)
      return null
    }
  } catch (err) {
    console.error('获取所有子课题失败', err)
    return null
  }
}
onMounted(() => {
  getAllProjects()
  getAllSensors()
})

onActivated(() => {
  getAllProjects()
  getAllSensors()
})
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
}
.overview-div {
  height: calc(100% - 40px);
  margin-top: 10px;
  overflow: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 214, 255, 0.3);
    border-radius: 2px;
  }

  .title-div {
    font-size: 18px;
    color: #d5dbdb;
    font-family: 'PangMen';
    padding-left: 10px;
    height: 28px;
    line-height: 28px;
    display: flex;
    align-items: center;
    gap: 6px;
    // margin-top: 2px;

    &:first-child {
      margin-top: 0;
    }
  }

  .overview-content {
    width: calc(100% - 20px);
    padding: 10px;
    margin: 0px 10px 8px;
    box-sizing: border-box;
    background: linear-gradient(
      90deg,
      rgba(218, 240, 225, 0.08) 0%,
      rgba(222, 250, 255, 0.2) 99.75%
    );
    border-radius: 4px;

    &.overview-content-info {
      height: fit-content;
    }

    .indicator {
      display: flex;
      align-items: center;
      color: #ccd6f6;
      font-size: 13px;
      line-height: 26px;
      height: 26px;
      padding-left: 8px;
      box-sizing: border-box;

      > .el-icon {
        margin-right: 6px;
        color: #00d6ff;
        flex-shrink: 0;
      }

      > span {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;

        &.status-active {
          color: #00d361;
          font-weight: bold;
        }
      }
    }
  }

  // 示范工程面板样式 - 包含标题和子课题
  .demonstration-project {
    background: linear-gradient(
      135deg,
      rgba(255, 165, 0, 0.15),
      rgba(255, 200, 0, 0.1)
    );
    border: 2px solid rgba(255, 165, 0, 0.5);
    border-radius: 8px;
    padding: 14px;
    box-shadow: 0 0 20px rgba(255, 165, 0, 0.25);

    .project-header {
      text-align: center;
      margin-bottom: 14px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(255, 165, 0, 0.3);

      .project-title {
        font-size: 18px;
        color: #ffd700;
        font-weight: bold;
        font-family: 'PangMen';
      }

      .area-value {
        color: #00d6ff;
        // font-weight: bold;
        font-size: 16px;
        margin-left: 4px;
        font-family: 'PangMen';
      }
    }

    .project-topics {
      // 子课题容器
      .topic-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-bottom: 12px;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
  .topic-card-small * {
    pointer-events: none; /* 让子元素不干扰父元素的鼠标事件 */
  }
  // 小尺寸课题卡片 - 在示范工程面板内（放大版）
  .topic-card-small {
    background: rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(0, 214, 255, 0.25);
    border-radius: 6px;
    padding: 14px 12px;
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      border-color: rgba(0, 214, 255, 0.6);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 214, 255, 0.3);
      background: rgba(0, 0, 0, 0.4);
    }

    .topic-header {
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(0, 214, 255, 0.2);

      .topic-name {
        font-size: 17px;
        color: #00d6ff;
        font-weight: bold;
        font-family: 'PangMen';
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;

        .color-indicator {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 2px solid rgba(255, 255, 255, 0.6);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
          flex-shrink: 0;
        }
      }
    }

    .topic-body {
      .topic-info-item {
        display: flex;
        align-items: center;
        font-size: 14px;

        .info-label {
          color: #9fc8ff;
          margin-right: 6px;
        }

        .info-value {
          color: #00d361;
          font-weight: bold;
          font-size: 15px;
          >span {
            font-size: 12px;
          }
        }
      }
    }
  }
  // 集成监管技术卡片 - 独立显示（不在示范工程面板内）
  .topic-card.integrated-supervision {
    background: linear-gradient(
      135deg,
      rgba(0, 214, 255, 0.2),
      rgba(0, 150, 255, 0.15)
    );
    border: 2px solid #909399;
    border-radius: 6px;
    padding: 14px 12px;
    transition: all 0.3s ease;
    cursor: pointer;
    // box-shadow: 0 0 20px rgba(0, 214, 255, 0.3);

    &:hover {
      border-color: rgba(0, 214, 255, 0.8);
      transform: translateY(-2px);
      box-shadow: 0 0 30px rgba(0, 214, 255, 0.5);
      background: linear-gradient(
        135deg,
        rgba(0, 214, 255, 0.25),
        rgba(0, 150, 255, 0.2)
      );
    }

    .topic-header {
      margin-bottom: 10px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(0, 214, 255, 0.4);

      .topic-name {
        font-size: 17px;
        color: #ccd6f6;
        font-weight: bold;
        font-family: 'PangMen';
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        // text-shadow: 0 0 8px rgba(0, 214, 255, 0.4);

        .color-indicator {
          width: 18px;
          height: 18px;
          border-radius: 4px;
          border: 2px solid rgba(255, 255, 255, 0.8);
          box-shadow: 0 2px 10px rgba(0, 214, 255, 0.6);
          flex-shrink: 0;
        }
      }
    }

    .topic-body {
      .topic-info-item {
        display: flex;
        align-items: center;
        font-size: 14px;

        .info-label {
          color: #9fc8ff;
          margin-right: 6px;
        }

        .info-value {
          color: #00d361;
          font-weight: bold;
          font-size: 15px;
        }
      }
    }
  }

  // 设备统计网格
  .device-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;

    .device-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 8px;
      background: rgba(0, 0, 0, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 6px;
      transition: all 0.3s ease;

      &:hover {
        border-color: rgba(0, 214, 255, 0.4);
        transform: translateY(-2px);
      }

      .device-icon {
        margin-bottom: 8px;
      }

      .device-info {
        text-align: center;
        width: 100%;

        .device-count {
          font-size: 22px;
          color: #00d6ff;
          font-weight: bold;
          margin-bottom: 4px;
        }

        .device-name {
          font-size: 14px;
          color: #ccd6f6;
          margin-bottom: 6px;
          height: 50px;
        }

        .device-status {
          display: flex;
          justify-content: center;
          gap: 8px;
          font-size: 11px;

          .online {
            color: #00d361;
          }

          .offline {
            color: #909399;
          }
        }
      }
    }
  }
}
</style>
