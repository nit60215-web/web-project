<template>
  <chart-card-layout class="chart" :title="props.topic.topicName">
    <div class="topic-div">
      <!-- 基本信息 -->
      <div class="title-div">
        <el-icon size="14"><Document /></el-icon> 基本信息
      </div>
      <div class="topic-content topic-content-info">
        <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>示范工程面积：
          <span>{{ props.topic.topicArea }}</span>
        </div>
        <!-- <div class="indicator">
          <el-icon size="16"><StarFilled /></el-icon>建设时间：
          <span>{{ props.topic.detail.topicBegin }}</span>
        </div> -->
        <div class="indicator" v-if="props.topic.detail.subProjectNumber">
          <el-icon size="16"><StarFilled /></el-icon>子课题数量：
          <span>{{ props.topic.detail.subProjectNumber }}个</span>
        </div>
      </div>
      <!-- 任务指标列表 -->
      <div
        class="title-div"
        v-if="
          props.topic.detail.indexNotes &&
          props.topic.detail.indexNotes.length > 0
        ">
        <el-icon size="14"><Document /></el-icon> 任务指标
      </div>
      <div
        class="topic-content topic-content-info"
        v-if="
          props.topic.detail.indexNotes &&
          props.topic.detail.indexNotes.length > 0
        ">
        <div class="topic-indicators">
          <div
            class="indicator-item"
            v-for="(indicator, index) in props.topic.detail.indexNotes"
            :key="index">
            <el-icon size="12"><CircleCheck /></el-icon>
            <span
              class="indicator-text"
              v-html="formatIndicatorText(indicator)"></span>
          </div>
        </div>
      </div>

      <!-- 现场照片轮播 -->
      <div class="title-div">
        <el-icon size="14"><Document /></el-icon> 现场照片
      </div>
      <div class="topic-content" style="height: 200px; padding: 0">
        <el-carousel
          :interval="3000"
          height="200px"
          arrow="hover"
          v-if="sitePhotos.length > 0">
          <el-carousel-item v-for="(photo, index) in sitePhotos" :key="index">
            <div class="carousel-img-wrapper">
              <img :src="photo.url" :alt="photo.title" class="carousel-img" />
              <div class="carousel-caption">{{ photo.title }}</div>
            </div>
          </el-carousel-item>
        </el-carousel>
        <el-empty v-else class="empty-div"></el-empty>
      </div>

      <!-- 传感器实时数据 -->
      <div class="title-div">
        <el-icon size="14"><Document /></el-icon> 传感器实时数据
      </div>
      <div class="topic-content topic-content-info">
        <div class="sensor-grid">
          <div
            class="sensor-item"
            v-for="(sensor, index) in sensorData"
            :key="index">
            <div class="sensor-name">{{ sensor.name }}</div>
            <div class="sensor-value">
              <span class="value">{{ sensor.value }}</span>
              <span class="unit">{{ sensor.unit }}</span>
            </div>
            <div class="sensor-time">{{ sensor.updateTime }}</div>
          </div>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import {
  watch,
  reactive,
  ref,
  onMounted,
  onUnmounted,
  computed,
  onActivated,
} from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import {
  Document,
  StarFilled,
  Operation,
  CircleCheck,
} from '@element-plus/icons-vue'
import {
  getProjectDetailById,
  getProjectPhotos,
  getProjectMonitoringIndicators,
  getLatestSensorData,
  getSubProjects,
  getSubProjectPhotos,
} from '@/api/project-supervision'

const props = defineProps({
  // 课题信息
  topic: {
    required: true,
    type: Object,
  }
})

const emits = defineEmits(['updateSubTopic', 'updateIndicator'])

// 格式化指标文本，突出显示数值要求（与 projectOverview.vue 保持一致）
function formatIndicatorText(text) {
  if (!text) return ''

  // 匹配数值模式：百分比、度数、小数、单位等
  // 例如: 4°、50%、1.0%、2.5m/s、1.35g/cm³、30%、10%
  const pattern = /(\d+\.?\d*[°%]|[\d\.]+\s?[a-zA-Z\/³]+)/g

  return text.replace(pattern, '<span class="highlight-value">$1</span>')
}

// 现场照片数据（示例）
const sitePhotos = ref([])

// 传感器实时数据（示例）
const sensorData = ref([
  {
    name: '温度传感器',
    value: '23.5',
    unit: '°C',
    updateTime: '10:30:25',
  },
  {
    name: '湿度传感器',
    value: '65',
    unit: '%',
    updateTime: '10:30:25',
  },
  {
    name: '粉尘传感器',
    value: '95',
    unit: 'μg/m³',
    updateTime: '10:30:24',
  },
  {
    name: '风速传感器',
    value: '5.2',
    unit: 'm/s',
    updateTime: '10:30:23',
  },
])

// 监听topic变化，可根据需要更新数据
watch(
  () => props.topic,
  () => {
    console.log('Topic changed:', props.topic.topicName)
    // 这里可以根据不同课题加载不同的照片和传感器数据
  },
  { deep: true }
)

// 获取示范工程信息
const monitoringIndicators = ref([])
const topics = ref([])
async function getProjectDetail() {
  try {
    // 获取示范工程照片
    console.log(props.topic.topicId)
    const photoResponse = await getProjectPhotos(props.topic.topicId)
    if (
      photoResponse.code === 200 &&
      photoResponse.data &&
      photoResponse.data.length > 0
    ) {
      sitePhotos.value = photoResponse.data.map((photo) => ({
        url:
          'http://localhost:9000/' +
          photo.minioBucket +
          '/' +
          photo.minioObject,
        title: photo.title,
      }))
      console.log('示范工程照片:', photoResponse.data)
    }

    // 获取示范工程传感器实时数据
    const sensorResponse = await getLatestSensorData(props.topic.topicId)
    if (
      sensorResponse.code === 200 &&
      sensorResponse.data &&
      sensorResponse.data.length > 0
    ) {
      sensorData.value = sensorResponse.data.map((sensor) => ({
        name: sensor.name,
        value: sensor.value,
        unit: sensor.unit,
        updateTime: sensor.updateTime,
      }))
      console.log('示范工程传感器实时数据:', sensorResponse.data)
    } else {
      // 使用默认传感器数据
      sensorData.value = [
        {
          name: '温度传感器',
          value: '23.5',
          unit: '°C',
          updateTime: '10:30:25',
        },
        { name: '湿度传感器', value: '65', unit: '%', updateTime: '10:30:25' },
        {
          name: '粉尘传感器',
          value: '95',
          unit: 'μg/m³',
          updateTime: '10:30:24',
        },
        {
          name: '风速传感器',
          value: '5.2',
          unit: 'm/s',
          updateTime: '10:30:23',
        },
      ]
    }

    // 获取示范工程监测指标
    const indicatorResponse = await getProjectMonitoringIndicators(
      props.topic.topicId
    )
    if (
      indicatorResponse.code === 200 &&
      indicatorResponse.data &&
      indicatorResponse.data.length > 0
    ) {
      monitoringIndicators.value = indicatorResponse.data
      console.log('示范工程监测指标:', indicatorResponse.data)
    } else {
      monitoringIndicators.value = []
    }
    emits('updateIndicator', monitoringIndicators.value)
  } catch (error) {
    // 确保在发生异常时也有默认数据
    sitePhotos.value = []
    sensorData.value = [
      { name: '温度传感器', value: '23.5', unit: '°C', updateTime: '10:30:25' },
      { name: '湿度传感器', value: '65', unit: '%', updateTime: '10:30:25' },
      {
        name: '粉尘传感器',
        value: '95',
        unit: 'μg/m³',
        updateTime: '10:30:24',
      },
      { name: '风速传感器', value: '5.2', unit: 'm/s', updateTime: '10:30:23' },
    ]
  }
}

// 获取子工程信息
const subTopics = ref([])
async function getSubProjectsDetail(topicId) {
  // 获取示范工程子工程信息
  const subTopicResponse = await getSubProjects(props.topic.topicId)
  if (
    subTopicResponse.code === 200 &&
    subTopicResponse.data &&
    subTopicResponse.data.length > 0
  ) {
    console.log(subTopicResponse.data)
    subTopics.value = subTopicResponse.data
    emits('updateSubTopic', subTopicResponse.data)
    console.log('示范工程子工程信息:', subTopicResponse.data)
  }

  // // 获取子工程照片
  // for (const subTopic of subTopics.value) {
  //   const photoResponse = await getSubProjectPhotos(subTopic.subTopicId)
  //   if (
  //     photoResponse.code === 200 &&
  //     photoResponse.data &&
  //     photoResponse.data.length > 0
  //   ) {
  //     subTopic.photos = photoResponse.data.map((photo) => ({
  //       url:
  //         'http://localhost:9000/' +
  //         photo.minioBucket +
  //         '/' +
  //         photo.minioObject,
  //       title: photo.title,
  //     }))
  //     console.log('子工程照片:', photoResponse.data)
  //   } else {
  //     // 使用默认照片数据
  //     subTopic.photos = [
  //       { url: '/img/photos/site1.jpg', title: '建设前现场照片 - 2023年1月' },
  //       { url: '/img/photos/site2.jpg', title: '建设中现场照片 - 2023年6月' },
  //       { url: '/img/photos/site3.jpg', title: '建设后现场照片 - 2023年11月' },
  //     ]
  //   }
  // }
}

onMounted(() => {
  getProjectDetail()
  getSubProjectsDetail(props.topic.topicId)
})

onActivated(() => {
  getProjectDetail()
  getSubProjectsDetail(props.topic.topicId)
})

watch(
  () => props.topic,
  () => {
    sitePhotos.value = []
    getProjectDetail()
    getSubProjectsDetail(props.topic.topicId)
  }
)
onUnmounted(() => {
  console.log('TopicDetails unmounted')
})
</script>

<style lang="less" scoped>
.topic-div {
  height: 100%;
  margin-top: 10px;
  overflow: auto;
  .title-div {
    font-size: 17px;
    color: #d5dbdb;
    font-family: 'PangMen';
    padding-left: 10px;
    height: 32px;
    line-height: 32px;
  }
  .topic-content {
    width: calc(100% - 20px);
    padding: 10px;
    margin: 0px 10px;
    box-sizing: border-box;
    height: 160px;
    background: linear-gradient(
      90deg,
      rgba(218, 240, 225, 0.08) 0%,
      rgba(222, 250, 255, 0.2) 99.75%
    );
    &.topic-content-info {
      height: fit-content;
    }
    .indicator {
      display: flex;
      align-items: center;
      color: #ccd6f6;
      font-size: 14px;
      line-height: 28px;
      height: 28px;
      padding-left: 8px;
      box-sizing: border-box;
      > .el-icon {
        margin-right: 5px;
        color: orange;
        flex-shrink: 0;
      }
      > span {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    // 监管指标样式 - 与 projectOverview 保持一致
    .topic-indicators {
      .indicator-item {
        display: flex;
        align-items: flex-start;
        gap: 6px;
        margin-bottom: 8px;
        font-size: 13px;
        line-height: 1.6;

        &:last-child {
          margin-bottom: 0;
        }

        .el-icon {
          color: #00d361;
          flex-shrink: 0;
          margin-top: 3px;
        }

        .indicator-text {
          flex: 1;
          color: #ccd6f6;
          font-size: 14px;

          // 突出显示的数值样式
          :deep(.highlight-value) {
            color: #ffa500;
            font-weight: bold;
            font-size: 15px;
            text-shadow: 0 0 8px rgba(255, 165, 0, 0.4);
          }
        }
      }
    }
  }

  // 照片轮播样式
  .carousel-img-wrapper {
    width: 100%;
    height: 100%;
    position: relative;
    .carousel-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .carousel-caption {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      padding: 8px;
      text-align: center;
      font-size: 14px;
    }
  }

  // 传感器数据网格布局
  .sensor-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    padding: 10px;

    .sensor-item {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      padding: 10px;

      .sensor-name {
        color: #9fc8ff;
        font-size: 13px;
        margin-bottom: 5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .sensor-value {
        display: flex;
        align-items: baseline;
        margin-bottom: 3px;

        .value {
          color: #00d361;
          font-size: 20px;
          font-weight: bold;
          margin-right: 4px;
        }

        .unit {
          color: #ccd6f6;
          font-size: 13px;
        }
      }

      .sensor-time {
        color: #909399;
        font-size: 12px;
      }
    }
  }
}
</style>
<style>
.empty-div {
  .el-empty__image {
    width: 60px;
  }
}
</style>
