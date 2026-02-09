<template>
  <chart-card-layout class="chart" :title="props.currentIndicator.indexName" >
    <template #extra>
      <el-button type="primary" size="small" @click="$emit('closeSensorPanel')"><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <div class="jskc-div">
      <!-- ========== 任务指标要求说明区域 ========== -->
      <div v-if="props.currentIndicator && props.currentIndicator.indexNotes">
        <div class="task-indicator-title">
          <el-icon size="14"><Document /></el-icon>
          <span>任务指标要求</span>
        </div>
        <div class="task-indicator-content">
          <span v-html="formatIndicatorText(props.currentIndicator.indexNotes)"></span>
        </div>
      </div>
      <!-- ========== 指标统计结果区域 ========== -->
      <div class="indicator-stats-section" v-if="props.currentIndicatorStats">
        <div class="stats-title">
          <el-icon size="14" style="margin-right: 3px;"><DataAnalysis /></el-icon>
          <span>测量数据列表</span>
        </div>
      </div>
      <!-- ========== 传感器数据内容区域（动态内容） ========== -->
      <div class="sensor-content">
        <!-- ========== 精准靠帮开采 - childId: 101 ========== -->
        <!-- 功能：边坡角监测数据展示和监测点管理 -->
        <!-- 两种模式：
             1. 图表视图：显示所有监测点的边坡角变化趋势（折线图）
             2. 监测点编辑：管理测线坐标，支持地图拖拽编辑、新增、删除
        -->
        <div v-show="props.currentIndicator && props.currentIndicator.indexName == '边坡角'">
          <div class="bar" v-for="(item,index) in celist" :key="index" >
            <div class="title">
              <div style="font-weight: bold">提高 {{(item.rightData - item.leftData).toFixed(2)}}°</div>
              <div class="close" @click="closeCom(index)">删除</div>
            </div>
            <div class="item" :id="'chart'+item.id"></div>
            <div class="time">{{ item.time }}</div>
          </div>
        </div>
        <!-- <template v-show="props.currentIndicator && props.currentIndicator.indexName == '边坡角'">
          
          
        </template> -->

        <!-- ========== 土地压占面积 - childId: 102 ========== -->
        <div v-show="props.currentIndicator.indexName === '土地压占面积'">
          <div class="bar" v-for="(item,index) in areaList" :key="index">
            <div class="title">
              <div style="font-weight: bold">减少 {{(item.leftData - item.rightData).toFixed(2)}}㎡</div>
              <div class="close" @click="closeCom(index)">删除</div>
            </div>
            <div class="item" :id="'chart'+item.id"></div>
            <div class="time">{{ item.time }}</div>
          </div>
        </div>
      </div>
      <div class="indicator-stats-section" v-if="props.currentIndicatorStats">
        <div class="stats-title">
          <el-icon size="14" style="margin-right: 3px;"><DataAnalysis /></el-icon>
          <span>测量统计结果</span>
        </div>
      </div>
      <div v-if="props.currentIndicator && props.currentIndicator.indexName == '边坡角'">
        <div class="average">
          <span>建设前平均边坡角度：</span><span class="average-span" style="color:rgb(255, 70, 131)">{{ averageOld=='NaN'? 0 : averageOld }}°</span>
        </div>
        <div class="average">
          <span>建设后平均边坡角度：</span><span class="average-span" style="color:#80FFA5">{{ averageNow=='NaN'? 0 : averageNow }}°</span>
        </div>
        <div class="average">
          <span>边坡角度平均提升：</span><span class="average-span" style="color:#00d6ff">{{ (averageNow-averageOld).toFixed(2) }}°</span>
        </div>
        <div class="bar" style="height: 200px;">
          <div class="item" id="chartAll"></div>
        </div>
      </div>
      <div v-if="props.currentIndicator && props.currentIndicator.indexName == '土地压占面积'">
        <div class="average">
          <span>建设前平均面积：</span><span class="average-span" style="color:rgb(255, 70, 131)">{{ averageOld?averageOld:0 }}㎡</span>
        </div>
        <div class="average">
          <span>建设后平均面积：</span><span class="average-span" style="color:#80FFA5">{{ averageNow?averageNow:0 }}㎡</span>
        </div>
        <div class="average">
          <span>占压面积平均减少：</span><span class="average-span" style="color:#00d6ff">{{ (averageOld - averageNow).toFixed(2) }}㎡</span>
        </div>
        <div class="bar" style="height: 200px;">
          <div class="item" id="chartAll"></div>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { onMounted, ref, computed, onActivated, nextTick, getCurrentInstance } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutBg.vue'
import * as echarts from 'echarts'
const { proxy } = getCurrentInstance()
const props = defineProps({
  childTopicNow: {
    type: Object,
    required: true,
    default: {}
  },
  currentIndicator: {
    type: Object,
    required: true,
    default: {}
  },
  currentIndicatorStats: {
    type: Array,
    required: true,
    default: []
  },
});
const averageOld = ref(0)
const averageNow = ref(0)
const celist = ref([])
const areaList = ref([])
const option = {
  color: ['rgb(255, 70, 131)', '#80FFA5'],
  legend: {
    data: ['建设前','建设后'],
  },
  grid: {
    top: '30px',
    left: '10px',
    right: '10px',
    bottom: '5px',
    containLabel: true
  },
  tooltip: {},
  xAxis: [
    {
      type: 'category',
      axisTick: { show: true },
      boundaryGap: false,
      data: [],
      axisLabel: {
        show: true,
        fontSize: 10,
        color: "#fff",
        // margin: 12,
        formatter: function (value) {
          // 使用正则表达式来判断是否需要换行
          return value.replace(/ /g, '\n');
        }
      }
    }
  ],
  yAxis: [
    {
      type: 'value',
      name: (props.currentIndicator && props.currentIndicator.indexName=='边坡角')?'单位：°':'单位：㎡',
      nameTextStyle: {
        color: "#fff",
      },
      axisLabel: {
        show: true,
        fontSize: 12,
        color: "#fff",
      },
      splitLine: {
        show: false
      }
    }
  ],
  series: [
    {
      type: 'bar' ,
      barMaxWidth: '40',
      label: {
        show: true,
        position: 'top',
        color:'#fff'
      },
      data:[]
    },
    {
      type: 'bar',
      barMaxWidth: '40',
      label: {
        show: true,
        position: 'top',
        color:'#fff'
      },
      data:[]
    }
  ]
}

const optionAll = {
  legend: {
    top:'top',
    left:'center',
    textStyle: {
      color: '#fff' // 设置图例文字颜色为红色
    },
    data: ['建设前', '建设后']
  },
  grid: {
    top: '30px',
    left: '10px',
    right: '10px',
    bottom: '5px',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '建设前',
      type: 'line',
      stack: 'Total',
      data: [120, 132, 101, 134, 90, 230, 210]
    },
    {
      name: '建设后',
      type: 'line',
      stack: 'Total',
      data: [220, 182, 191, 234, 290, 330, 310]
    }
  ]
};
// 定义 emit 用于向父组件传递事件
const emit = defineEmits([
  'closeSensorPanel'
])

const showChart = ref(true) // 默认显示图表
const isMapEditMode = ref(false) // 是否在地图编辑模式
let chartViewAll
onMounted(() => {
  nextTick(()=>{
    celist.value = []
    areaList.value = []
    const timeList = []
    const oldList = []
    const newList = []
    // let list = []
    // if (props.currentIndicator && props.currentIndicator.indexName == '边坡角') {
    //   list = celist.value
    // } else if (props.currentIndicator && props.currentIndicator.indexName == '土地压占面积') {
    //   list = areaList.value
    // }
    // list.forEach((item,index)=>{
    //   timeList.push(item.time)
    //   oldList.push(item.leftData)
    //   newList.push(item.rightData)
    //   const chartView = echarts.init(document.getElementById('chart'+index), null, { locale: 'ZH' });
    //   option.series[0].data = [item.leftData]
    //   option.series[1].data = [item.rightData]
    //   chartView.setOption(option, true)
    // })
    // averageOld.value = calculateAverage(oldList)
    // averageNow.value = calculateAverage(newList)
    chartViewAll = echarts.init(document.getElementById("chartAll"), null, { locale: 'ZH' });
    optionAll.xAxis.data = timeList
    optionAll.series[0].data = oldList
    optionAll.series[1].data = newList
    chartViewAll.setOption(optionAll, true)
  })
})

// 格式化指标文本,突出显示数值要求
function formatIndicatorText(text) {
  if (!text) return ''
  // 匹配数值模式:百分比、度数、小数、单位等
  const pattern = /(\d+\.?\d*[°%]|[\d\.]+\s?[a-zA-Z\/³]+)/g
  return text.replace(pattern, '<span class="highlight-value">$1</span>')
}
// 切换视图
function switchView(view) {
  if (view === 'chart') {
    showChart.value = true
    // 退出地图编辑模式
    if (isMapEditMode.value && map3dUtil) {
      map3dUtil.disableEditMode()
      isMapEditMode.value = false
      currentEditingLineIndex.value = null
    }
  } else if (view === 'edit') {
    showChart.value = false
  }
}

// 更新数据
function updateCharts(list) {
  const timeList = []
  const oldList = []
  const newList = []
  console.log('sdjflkdjs',list)
  list.forEach((item,index)=>{
    timeList.push(item.time)
    oldList.push(item.leftData)
    newList.push(item.rightData)
  })
  optionAll.xAxis.data = timeList
  optionAll.series[0].data = oldList
  optionAll.series[1].data = newList
  if (oldList.length > 1) {
    averageOld.value = calculateAverage(oldList)
    averageNow.value = calculateAverage(newList)
  } else {
    averageOld.value = oldList[0]
    averageNow.value = newList[0]
  }
  
  if (!chartViewAll) {
    chartViewAll = echarts.init(document.getElementById("chartAll"), null, { locale: 'ZH' });
  }
  chartViewAll.setOption(optionAll, true)
}

// 计算均值
function calculateAverage(arr) {
  const sum = [...arr].reduce((acc, val) => acc + val, 0);
  return (sum / arr.length).toFixed(2);
}

// 删除
function closeCom(index) {
  if (props.currentIndicator && props.currentIndicator.indexName == '边坡角') {
    celist.value.splice(index,1)
    updateCharts(celist.value)
  } else if (props.currentIndicator && props.currentIndicator.indexName == '土地压占面积') {
    areaList.value.splice(index,1)
    updateCharts(areaList.value)
  }
}

function pushData(data) {
  if (props.currentIndicator && props.currentIndicator.indexName == '边坡角') {
    celist.value.push(data)
    updateCharts(celist.value)
    setTimeout(()=>{
      nextTick(()=>{
        const chartView = echarts.init(document.getElementById('chart'+data.id), null, { locale: 'ZH' });
        option.series[0].data = [data.leftData]
        option.series[1].data = [data.rightData]
        chartView.setOption(option, true)
      })
    },1000)
  } else if (props.currentIndicator && props.currentIndicator.indexName == '土地压占面积') {
    areaList.value.push(data)
    setTimeout(()=>{
      nextTick(()=>{
        const chartView = echarts.init(document.getElementById('chart'+data.id), null, { locale: 'ZH' });
        option.series[0].data = [data.leftData]
        option.series[1].data = [data.rightData]
        chartView.setOption(option, true)
        updateCharts(areaList.value)
      })
    },2000)
  }
  
}

defineExpose({
  pushData,
})

</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  height: 100%;
}
.jskc-div {
  height: calc(100% - 30px);
  overflow: auto;
  padding: 10px;
  box-sizing: border-box;
  .task-indicator-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 18px;
    color: #00d6ff;
    font-family: PangMen;
    margin-bottom: 6px;
    padding-bottom: 5px;
    border-bottom: 1px solid rgba(0, 214, 255, 0.2);
    .el-icon {
      flex-shrink: 0;
    }
  }
  .task-indicator-content {
    font-size: 14px;
    line-height: 1.6;
    color: #ccd6f6;
    padding: 0px 10px;
    margin-bottom: 20px;
    // 突出显示的数值样式
    :deep(.highlight-value) {
      color: #ffa500;
      font-weight: bold;
      font-size: 14px;
      text-shadow: 0 0 8px rgba(255, 165, 0, 0.4);
    }
  }
  .stats-title {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 18px;
    color: #00d361;
    font-family: PangMen;
    margin-bottom: 5px;
    padding-bottom: 4px;
    border-bottom: 1px solid rgba(0, 211, 97, 0.2);

    .el-icon {
      flex-shrink: 0;
    }
  }
  // 一句话形式的统计文本
  .stats-text {
    font-size: 14px;
    line-height: 1.6;
    color: #ccd6f6;
    padding: 2px 0;

    .stat-label {
      color: #9fc8ff;
      margin-right: 4px;
    }

    .stat-value {
      font-weight: bold;
      margin-right: 2px;

      &.success {
        color: #00d361;
        text-shadow: 0 0 8px rgba(0, 211, 97, 0.4);
      }

      &.warning {
        color: #ffa500;
        text-shadow: 0 0 8px rgba(255, 165, 0, 0.4);
      }

      &.normal {
        color: #9fc8ff;
      }

      &.danger {
        color: #ff4d4f;
        text-shadow: 0 0 8px rgba(255, 77, 79, 0.4);
      }
    }

    .stat-separator {
      margin: 0 4px;
      color: #9fc8ff;
    }
  }
  .sensor-content {

    // 当显示图表时改变布局
    &.chart-content {
      display: block;
      padding: 8px;
    }

    .slope-chart {
      width: 100%;
      height: 400px;
    }

    // 植物生物量图表样式
    .biomass-chart {
      width: 100%;
      height: 280px;
    }

    // 物候相机照片轮播区域
    .phenology-camera-section {
      margin-top: 10px;
      padding: 10px 8px;
      background: rgba(20, 45, 60, 0.3);
      border: 1px solid rgba(0, 214, 255, 0.2);
      border-radius: 8px;

      .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 15px;
        color: #00d6ff;
        font-family: PangMen;
        margin-bottom: 10px;
        padding-bottom: 8px;
        border-bottom: 1px solid rgba(0, 214, 255, 0.2);

        .el-icon {
          font-size: 18px;
        }
      }

      .phenology-carousel {
        :deep(.el-carousel__container) {
          height: 180px;
        }

        :deep(.el-carousel__indicators) {
          bottom: -30px;

          .el-carousel__indicator {
            .el-carousel__button {
              background-color: rgba(0, 214, 255, 0.3);
            }

            &.is-active .el-carousel__button {
              background-color: #00d6ff;
            }
          }
        }

        :deep(.el-carousel__arrow) {
          background-color: rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(0, 214, 255, 0.3);

          &:hover {
            background-color: rgba(0, 0, 0, 0.7);
            border-color: #00d6ff;
          }
        }

        .photo-wrapper {
          width: 100%;
          height: 100%;
          position: relative;
          border-radius: 6px;
          overflow: hidden;

          .photo-img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
          }

          .photo-info {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            background: linear-gradient(
              to top,
              rgba(0, 0, 0, 0.8),
              transparent
            );
            padding: 15px 12px 10px;
            color: #fff;

            .photo-title {
              font-size: 14px;
              font-weight: bold;
              color: #00d6ff;
              margin-bottom: 5px;
              text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
            }

            .photo-desc {
              font-size: 12px;
              color: #ccd6f6;
              text-shadow: 0 1px 3px rgba(0, 0, 0, 0.8);
            }
          }
        }
      }
    }

    // 粉尘传感器选择器区域
    .dust-selector-group {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 10px;
      padding: 0 5px;

      .sensor-selector,
      .data-type-selector {
        width: 100%;
      }
    }

    // 粉尘图表样式
    .dust-chart-section {
      margin-bottom: 10px;

      .chart-title {
        font-size: 13px;
        color: #00d6ff;
        font-family: PangMen;
        margin-bottom: 6px;
        text-align: center;
      }

      .dust-realtime-chart {
        width: 100%;
        height: 170px;
      }

      .dust-period-chart {
        width: 100%;
        height: 170px;
      }
    }

    // 时期对比分析按钮区域
    .period-analysis-btn-section {
      padding: 0 5px;
      margin-top: 8px;
    }

    // 视图切换按钮
    .view-toggle {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
      justify-content: center;
    }

    // 坐标编辑器
    .coordinate-editor {
      max-height: 550px;
      overflow-y: auto;

      // 添加测线按钮区域
      .add-line-section {
        margin-bottom: 15px;
        padding: 0 5px;
      }

      // 地图编辑提示
      .map-edit-tip {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px;
        margin-top: 10px;
        background: rgba(0, 150, 255, 0.1);
        border: 1px solid rgba(0, 150, 255, 0.3);
        border-radius: 6px;
        color: #00d6ff;
        font-size: 13px;

        .el-icon {
          font-size: 16px;
        }
      }

      .line-editor {
        margin-bottom: 20px;
        padding: 12px;
        background: rgba(20, 45, 60, 0.4);
        border: 1px solid rgba(100, 150, 180, 0.3);
        border-radius: 8px;
        transition: all 0.3s ease;

        &:hover {
          background: rgba(30, 60, 80, 0.5);
          border-color: rgba(0, 200, 255, 0.4);
        }

        .line-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(0, 255, 255, 0.2);

          .line-name {
            font-size: 16px;
            color: #00d6ff;
            font-weight: bold;
            text-shadow: 0 0 8px rgba(0, 214, 255, 0.3);
          }

          .line-actions {
            display: flex;
            gap: 8px;
          }
        }

        .coordinate-list {
          .coordinate-item {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
            gap: 5px;

            .coord-label {
              font-size: 13px;
              color: #9fc8ff;
              min-width: 45px;
              font-weight: 500;
            }
          }
        }
      }
    }

    .sensor-item {
      background: rgba(20, 45, 60, 0.5);
      border: 1px solid rgba(100, 150, 180, 0.3);
      border-radius: 6px;
      padding: 12px;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(30, 60, 80, 0.6);
        border-color: rgba(0, 200, 255, 0.5);
        box-shadow: 0 0 10px rgba(0, 200, 255, 0.2);
      }

      .sensor-label {
        font-size: 14px;
        color: #9fc8ff;
        margin-bottom: 7px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .sensor-value {
        font-size: 24px;
        font-weight: bold;
        color: #00d361;
        text-shadow: 0 0 10px rgba(0, 211, 97, 0.5);
        margin-bottom: 5px;
        word-break: break-all;

        .unit {
          font-size: 14px;
          color: #9fc8ff;
          margin-left: 3px;
        }
      }

      .sensor-status {
        font-size: 12px;
        padding: 3px 8px;
        border-radius: 10px;
        display: inline-block;

        &.normal {
          background: rgba(0, 211, 97, 0.2);
          color: #00d361;
          border: 1px solid rgba(0, 211, 97, 0.5);
        }

        &.warning {
          background: rgba(255, 165, 0, 0.2);
          color: #ffa500;
          border: 1px solid rgba(255, 165, 0, 0.5);
        }

        &.danger {
          background: rgba(255, 0, 0, 0.2);
          color: #ff0000;
          border: 1px solid rgba(255, 0, 0, 0.5);
        }
      }
    }
  }
  
}
.bar{
  width: 360px;
  height: 140px;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  color: #ccd6f6;
  margin-bottom: 10px;
  .title{
    padding: 5px 10px;
    display: flex;
    justify-content: space-between;
  }
  .close{
    cursor: pointer;
    color: #ff4d4f;
  }
  .item{
    // width: 360px;
    // height: 100px;
    flex: 1;
  }
  .time {
    text-align: center;
  }
}
.average {
  height: 30px;
  line-height: 30px;
  color: #ccd6f6;
  font-size: 14px;
  .average-span {
    font-weight: 600;
    font-size: 16px;
  }
}
</style>
