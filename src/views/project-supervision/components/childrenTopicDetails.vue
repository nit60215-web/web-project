<template>
  <chart-card-layout class="chart" :title="''">
    <template #extra>
      <el-select
        v-model="selectedIndicator"
        placeholder="选择监管指标"
        size="default"
        style="width: 200px; margin-right: 10px;"
        @change="handleIndicatorChange">
        <el-option
          v-for="indicator in availableIndicators"
          :key="indicator.value"
          :label="indicator.label"
          :value="indicator.value">
        </el-option>
      </el-select>
      <el-button type="primary" size="small" @click="$emit('closeViewTopic', 5)"
        ><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button
      >
    </template>
    <div class="topic-div">
      <!-- 造土活土改土区根据选择的监管指标显示对应图表 -->
      <template v-if="props.topic.id === 301">
        <div class="topic-content" style="height: 220px">
          <div style="text-align: center; color: #d5dbdb">{{ currentIndicatorName }}</div>
          <div id="monitorChart"></div>
        </div>
      </template>
      <!-- 粉尘沙尘控制 - 显示两个图表区域 -->
      <template v-if="props.topic.id === 102">
        <div class="topic-content" style="height: 240px">
          <div style="text-align: center; color: #d5dbdb; margin-bottom: 5px;">传感器数据实时显示</div>
          <div id="monitorChart"></div>
        </div>
        <div class="topic-content" style="height: 280px; margin-top: 10px">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
            <div style="color: #d5dbdb;">传感器数据不同时期对比</div>
            <div style="display: flex; gap: 10px;">
              <el-checkbox v-model="dustPeriods.before" @change="updateDustComparisonChart" label="建设前" />
              <el-checkbox v-model="dustPeriods.during" @change="updateDustComparisonChart" label="建设中" />
              <el-checkbox v-model="dustPeriods.after" @change="updateDustComparisonChart" label="建设后" />
            </div>
          </div>
          <div id="dustComparisonChart"></div>
        </div>
      </template>
      <!-- 其他课题显示单个监管指标 -->
      <div v-else class="topic-content" style="height: 220px">
        <!-- 精准靠帮开采 - 边坡角度（带量测按钮） -->
        <template v-if="props.topic.id === 101">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
            <div style="text-align: center; color: #d5dbdb">{{ monitorTitle }}</div>
            <el-button type="primary" size="small" @click="handleMeasureSlope">
              <el-icon><Plus /></el-icon>&nbsp;量测边坡角
            </el-button>
          </div>
        </template>
        <!-- 其他课题标题 -->
        <div v-else style="text-align: center; color: #d5dbdb">{{ monitorTitle }}</div>
        <div id="monitorChart"></div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
import * as echarts from 'echarts'

const props = defineProps({
  // 课题信息
  topic: {
    required: true,
    type: Object,
  },
})

// 当前选中的监管指标
const selectedIndicator = ref('')

// 根据父课题ID配置可用的监管指标列表（基于父课题的所有子课题指标）
const availableIndicators = computed(() => {
  const topicId = props.topic.id

  // 判断当前课题属于哪个父课题
  let parentIndicators = []

  // 减损开采技术 (101-104)
  if (topicId >= 101 && topicId <= 104) {
    parentIndicators = [
      { label: '边坡角度', value: 'slopeAngle', topicId: 101 },
      { label: '粉尘浓度', value: 'dustConcentration', topicId: 102 },
      { label: '土地占压面积', value: 'landOccupation', topicId: 103 },
      { label: '排土场占地面积', value: 'dumpArea', topicId: 104 }
    ]
  }
  // 造土活土技术 (301)
  else if (topicId === 301) {
    parentIndicators = [
      { label: '土壤有机质含量', value: 'soilOrganic', topicId: 301 },
      { label: '土壤容重', value: 'soilDensity', topicId: 301 }
    ]
  }
  // 联合修复技术 (401-408)
  else if (topicId >= 401 && topicId <= 408) {
    parentIndicators = [
      { label: '植被覆盖率(水土植)', value: 'vegetationCoverage_401', topicId: 401 },
      { label: '草本覆盖率', value: 'grassCoverage', topicId: 402 },
      { label: '中药材产量', value: 'herbYield', topicId: 403 },
      { label: '菌根化苗木成活率', value: 'mycorrhizalRate', topicId: 404 },
      { label: '林菇复合产值', value: 'forestMushroomOutput', topicId: 405 },
      { label: '抗侵蚀强度', value: 'erosionResistance', topicId: 406 },
      { label: '地貌多样性指数', value: 'topographyIndex', topicId: 407 },
      { label: '植被覆盖率(乔灌草)', value: 'vegetationCoverage_408', topicId: 408 }
    ]
  }
  else {
    parentIndicators = [{ label: '土地占压面积', value: 'landOccupation', topicId: topicId }]
  }

  // 默认选中当前课题对应的指标
  if (!selectedIndicator.value && parentIndicators.length > 0) {
    const currentTopicIndicator = parentIndicators.find(ind => ind.topicId === topicId)
    selectedIndicator.value = currentTopicIndicator ? currentTopicIndicator.value : parentIndicators[0].value
  }

  return parentIndicators
})

// 当前监管指标名称(用于显示在标题)
const currentIndicatorName = computed(() => {
  const indicator = availableIndicators.value.find(item => item.value === selectedIndicator.value)
  return indicator ? indicator.label : '监管指标'
})

// 监管指标切换事件
const handleIndicatorChange = (value) => {
  console.log('切换监管指标:', value)

  // 根据选择的指标更新图表
  nextTick(() => {
    if (myChart) {
      // 获取选中指标对应的课题ID
      const indicator = availableIndicators.value.find(ind => ind.value === value)
      const targetTopicId = indicator ? indicator.topicId : props.topic.id

      // 根据指标值显示对应的图表
      if (value === 'soilOrganic') {
        myChart.setOption(getChartOptionByIndicator(value, targetTopicId), true)
      } else if (value === 'soilDensity') {
        myChart.setOption(getChartOption2(), true)
      } else {
        myChart.setOption(getChartOptionByIndicator(value, targetTopicId), true)
      }
    }

    // 如果有粉尘对比图表，也需要更新
    if (dustComparisonChart && value === 'dustConcentration') {
      dustComparisonChart.setOption(getDustComparisonOption(), true)
    }
  })
}


// 粉尘传感器时期选择
const dustPeriods = reactive({
  before: true,
  during: true,
  after: true
})

// 量测边坡角按钮点击事件
const handleMeasureSlope = () => {
  ElMessage.success('边坡角量测功能已触发，等待量测数据...')
  // 这里可以添加实际的量测逻辑，比如打开量测工具、调用地图量测API等
}

// 根据课题ID配置技术指标
const technicalIndicators = computed(() => {
  const topicId = props.topic.id
  const indicators = {
    // 减损开采技术的子课题
    101: ['边坡角优化至45°以下', '年减少土地占压面积15%以上'], // 精准靠帮开采
    102: ['生态影响减少50%', '粉尘浓度降低40%以上'], // 粉尘沙尘控制
    103: ['年减少土地占压面积12%以上', '保护表土资源95%以上'], // 节地保土减损开采
    104: ['年减少排土占地面积10%以上', '土地利用效率提升20%'], // 相邻采区间协调排土

    // 造土活土技术的子课题
    301: ['土壤有机质含量提升至2.0%以上', '土壤容重降至1.3g/cm³以下'], // 造土活土改土区

    // 联合修复技术的子课题
    401: ['植被覆盖率提升至85%以上', '土壤侵蚀模数降低60%'], // 水土植联合修复区
    402: ['草本覆盖率达到90%以上', '生物多样性指数提升50%'], // 草本植被恢复区
    403: ['中药材产量达到800kg/亩', '经济效益提升3倍以上'], // 药草经济区
    404: ['菌根化苗木成活率达95%以上', '育苗周期缩短30%'], // 菌根化育苗区
    405: ['林菇复合产值达5万元/亩', '生态经济效益提升4倍'], // 林菇共育区
    406: ['抗侵蚀能力提升70%', '边坡稳定性增强80%'], // 抗侵蚀生物材料区
    407: ['微地貌多样性指数提升60%', '水土保持能力增强75%'], // 微地貌重塑区
    408: ['乔灌草覆盖率达到92%以上', '生态系统稳定性提升65%'], // 乔灌草植被恢复区
  }

  return indicators[topicId] || ['年减少土地占压面积10%以上']
})

// 根据课题ID配置监管指标标题
const monitorTitle = computed(() => {
  const topicId = props.topic.id
  const titles = {
    // 减损开采技术的子课题
    101: '边坡角度', // 精准靠帮开采
    102: '粉尘浓度', // 粉尘沙尘控制
    103: '土地占压面积', // 节地保土减损开采
    104: '排土场占地面积', // 相邻采区间协调排土

    // 造土活土技术的子课题
    301: '土壤有机质含量', // 造土活土改土区

    // 联合修复技术的子课题
    401: '植被覆盖率', // 水土植联合修复区
    402: '草本覆盖率', // 草本植被恢复区
    403: '中药材产量', // 药草经济区
    404: '菌根化苗木成活率', // 菌根化育苗区
    405: '林菇复合产值', // 林菇共育区
    406: '抗侵蚀强度', // 抗侵蚀生物材料区
    407: '地貌多样性指数', // 微地貌重塑区
    408: '植被覆盖率', // 乔灌草植被恢复区
  }

  return titles[topicId] || '土地占压面积'
})

// 根据指标值和目标课题ID获取图表配置
const getChartOptionByIndicator = (indicatorValue, targetTopicId) => {
  // 粉尘浓度
  if (indicatorValue === 'dustConcentration') {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      grid: {
        top: '20px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#fff',
            margin: 10,
            interval: 0,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '粉尘浓度(μg/m³)',
          axisLabel: {
            show: true,
            fontSize: 12,
            color: '#fff',
            marginLeft: 10,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#2d3a4b',
              type: 'dashed',
              opacity: 0.3,
            },
          },
        },
      ],
      series: [
        {
          name: '粉尘浓度',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#FF6B6B'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255, 107, 107, 0.3)' },
              { offset: 1, color: 'rgba(255, 107, 107, 0.1)' },
            ]),
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + ' μg/m³'
            },
          },
          data: [180, 165, 145, 130, 115, 100, 95],
        },
      ],
    }
  }

  // 边坡角度
  if (indicatorValue === 'slopeAngle') {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        data: ['建设前', '建设中', '建设后'],
        textStyle: { color: '#9fc8ff' },
        top: '5px'
      },
      grid: {
        top: '40px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: ['监测点1', '监测点2', '监测点3'],
        axisLabel: {
          color: '#9fc8ff',
          fontSize: 12,
          rotate: 45,
          interval: 0,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        name: '边坡角(°)',
        axisLabel: {
          color: '#9fc8ff',
          fontSize: 12
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)'
          }
        },
      },
      series: [
        {
          name: '建设前',
          type: 'bar',
          data: [65, 68, 62],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#f56c6c' },
              { offset: 1, color: '#d43a3a' },
            ]),
          },
          barWidth: 16,
        },
        {
          name: '建设中',
          type: 'bar',
          data: [55, 58, 53],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#2196f3' },
              { offset: 1, color: '#1565c0' },
            ]),
          },
          barWidth: 16,
        },
        {
          name: '建设后',
          type: 'bar',
          data: [45, 48, 43],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#4caf50' },
              { offset: 1, color: '#388e3c' },
            ]),
          },
          barWidth: 16,
        },
      ],
    }
  }

  // 土壤有机质含量
  if (indicatorValue === 'soilOrganic') {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      grid: {
        top: '20px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#fff',
            margin: 10,
            interval: 0,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '有机质含量(%)',
          axisLabel: {
            show: true,
            fontSize: 12,
            color: '#fff',
            marginLeft: 10,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#2d3a4b',
              type: 'dashed',
              opacity: 0.3,
            },
          },
        },
      ],
      series: [
        {
          name: '有机质含量',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#67C23A'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
              { offset: 1, color: 'rgba(103, 194, 58, 0.1)' },
            ]),
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + '%'
            },
          },
          data: [0.8, 1.1, 1.4, 1.6, 1.8, 2.0, 2.2],
        },
      ],
    }
  }

  // 植被覆盖率
  if (indicatorValue === 'vegetationCoverage_401' || indicatorValue === 'vegetationCoverage_408') {
    const targetValue = indicatorValue === 'vegetationCoverage_408' ? 90 : 85
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      grid: {
        top: '20px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#fff',
            margin: 10,
            interval: 0,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '植被覆盖率(%)',
          axisLabel: {
            show: true,
            fontSize: 12,
            color: '#fff',
            marginLeft: 10,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#2d3a4b',
              type: 'dashed',
              opacity: 0.3,
            },
          },
        },
      ],
      series: [
        {
          name: '植被覆盖率',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#06D6A0'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(6, 214, 160, 0.3)' },
              { offset: 1, color: 'rgba(6, 214, 160, 0.1)' },
            ]),
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + '%'
            },
          },
          data: [45, 55, 65, 72, 78, 83, targetValue],
        },
      ],
    }
  }

  // 默认配置 - 土地占压面积等柱状图
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999',
        },
      },
    },
    grid: {
      top: '20px',
      left: '5%',
      right: '5%',
      bottom: '5%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
        axisLabel: {
          show: true,
          fontSize: 14,
          color: '#fff',
          margin: 10,
          interval: 0,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        axisTick: {
          show: false,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        name: '面积(公顷)',
        axisLabel: {
          show: true,
          fontSize: 12,
          color: '#fff',
          marginLeft: 10,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#2d3a4b',
            type: 'dashed',
            opacity: 0.3,
          },
        },
      },
    ],
    series: [
      {
        name: '占压面积',
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#1565C0' },
          ]),
        },
        tooltip: {
          valueFormatter: function (value) {
            return value + ' 公顷'
          },
        },
        data: [135, 120, 105, 92, 85, 76, 68],
      },
    ],
  }
}

// 根据课题ID获取图表配置
const getChartOption = () => {
  const topicId = props.topic.id

  // 粉尘沙尘控制 - 粉尘浓度
  if (topicId === 102) {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      grid: {
        top: '20px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#fff',
            margin: 10,
            interval: 0,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '粉尘浓度(μg/m³)',
          axisLabel: {
            show: true,
            fontSize: 12,
            color: '#fff',
            marginLeft: 10,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#2d3a4b',
              type: 'dashed',
              opacity: 0.3,
            },
          },
        },
      ],
      series: [
        {
          name: '粉尘浓度',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#FF6B6B'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255, 107, 107, 0.3)' },
              { offset: 1, color: 'rgba(255, 107, 107, 0.1)' },
            ]),
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + ' μg/m³'
            },
          },
          data: [180, 165, 145, 130, 115, 100, 95],
        },
      ],
    }
  }

  // 精准靠帮开采 - 边坡角度（使用左侧的分组柱状图配置）
  if (topicId === 101) {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow',
        },
      },
      legend: {
        data: ['建设前', '建设中', '建设后'],
        textStyle: { color: '#9fc8ff' },
        top: '5px'
      },
      grid: {
        top: '40px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: ['监测点1', '监测点2', '监测点3'],
        axisLabel: {
          color: '#9fc8ff',
          fontSize: 12,
          rotate: 45,
          interval: 0,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        axisTick: {
          show: false,
        },
      },
      yAxis: {
        type: 'value',
        name: '边坡角(°)',
        axisLabel: {
          color: '#9fc8ff',
          fontSize: 12
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255,255,255,0.1)'
          }
        },
      },
      series: [
        {
          name: '建设前',
          type: 'bar',
          data: [65, 68, 62],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#f56c6c' },
              { offset: 1, color: '#d43a3a' },
            ]),
          },
          barWidth: 16,
        },
        {
          name: '建设中',
          type: 'bar',
          data: [55, 58, 53],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#2196f3' },
              { offset: 1, color: '#1565c0' },
            ]),
          },
          barWidth: 16,
        },
        {
          name: '建设后',
          type: 'bar',
          data: [45, 48, 43],
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#4caf50' },
              { offset: 1, color: '#388e3c' },
            ]),
          },
          barWidth: 16,
        },
      ],
    }
  }

  // 造土活土改土区 - 土壤有机质含量
  if (topicId === 301) {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      grid: {
        top: '20px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#fff',
            margin: 10,
            interval: 0,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '有机质含量(%)',
          axisLabel: {
            show: true,
            fontSize: 12,
            color: '#fff',
            marginLeft: 10,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#2d3a4b',
              type: 'dashed',
              opacity: 0.3,
            },
          },
        },
      ],
      series: [
        {
          name: '有机质含量',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#67C23A'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
              { offset: 1, color: 'rgba(103, 194, 58, 0.1)' },
            ]),
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + '%'
            },
          },
          data: [0.8, 1.1, 1.4, 1.6, 1.8, 2.0, 2.2],
        },
      ],
    }
  }

  // 水土植联合修复区、乔灌草植被恢复区 - 植被覆盖率
  if (topicId === 401 || topicId === 408) {
    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          crossStyle: {
            color: '#999',
          },
        },
      },
      grid: {
        top: '20px',
        left: '5%',
        right: '5%',
        bottom: '5%',
        containLabel: true,
      },
      xAxis: [
        {
          type: 'category',
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
          axisLabel: {
            show: true,
            fontSize: 14,
            color: '#fff',
            margin: 10,
            interval: 0,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          axisTick: {
            show: false,
          },
        },
      ],
      yAxis: [
        {
          type: 'value',
          name: '植被覆盖率(%)',
          axisLabel: {
            show: true,
            fontSize: 12,
            color: '#fff',
            marginLeft: 10,
          },
          axisLine: {
            lineStyle: {
              color: '#2d3a4b',
            },
          },
          splitLine: {
            show: true,
            lineStyle: {
              color: '#2d3a4b',
              type: 'dashed',
              opacity: 0.3,
            },
          },
        },
      ],
      series: [
        {
          name: '植被覆盖率',
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#06D6A0'
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(6, 214, 160, 0.3)' },
              { offset: 1, color: 'rgba(6, 214, 160, 0.1)' },
            ]),
          },
          tooltip: {
            valueFormatter: function (value) {
              return value + '%'
            },
          },
          data: [45, 55, 65, 72, 78, 83, topicId === 408 ? 90 : 85],
        },
      ],
    }
  }

  // 默认配置 - 土地占压面积
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999',
        },
      },
    },
    grid: {
      top: '20px',
      left: '5%',
      right: '5%',
      bottom: '5%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
        axisLabel: {
          show: true,
          fontSize: 14,
          color: '#fff',
          margin: 10,
          interval: 0,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        axisTick: {
          show: false,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        name: '面积(公顷)',
        axisLabel: {
          show: true,
          fontSize: 12,
          color: '#fff',
          marginLeft: 10,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#2d3a4b',
            type: 'dashed',
            opacity: 0.3,
          },
        },
      },
    ],
    series: [
      {
        name: '占压面积',
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409EFF' },
            { offset: 1, color: '#1565C0' },
          ]),
        },
        tooltip: {
          valueFormatter: function (value) {
            return value + ' 公顷'
          },
        },
        data: [135, 120, 105, 92, 85, 76, 68],
      },
    ],
  }
}

// 造土活土改土区 - 土壤容重（第二个图表）
const getChartOption2 = () => {
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999',
        },
      },
    },
    grid: {
      top: '20px',
      left: '5%',
      right: '5%',
      bottom: '5%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
        axisLabel: {
          show: true,
          fontSize: 14,
          color: '#fff',
          margin: 10,
          interval: 0,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        axisTick: {
          show: false,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        name: '容重(g/cm³)',
        axisLabel: {
          show: true,
          fontSize: 12,
          color: '#fff',
          marginLeft: 10,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#2d3a4b',
            type: 'dashed',
            opacity: 0.3,
          },
        },
      },
    ],
    series: [
      {
        name: '土壤容重',
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#E6A23C' },
            { offset: 1, color: '#CF9236' },
          ]),
        },
        tooltip: {
          valueFormatter: function (value) {
            return value + ' g/cm³'
          },
        },
        data: [1.55, 1.48, 1.42, 1.38, 1.33, 1.30, 1.26],
      },
    ],
  }
}

// 粉尘传感器数据不同时期对比图表配置
const getDustComparisonOption = () => {
  const series = []

  // 建设前数据
  if (dustPeriods.before) {
    series.push({
      name: '建设前',
      type: 'line',
      smooth: true,
      itemStyle: {
        color: '#FF6B6B'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(255, 107, 107, 0.3)' },
          { offset: 1, color: 'rgba(255, 107, 107, 0.1)' },
        ]),
      },
      data: [180, 160, 145, 165, 150, 140, 155]
    })
  }

  // 建设中数据
  if (dustPeriods.during) {
    series.push({
      name: '建设中',
      type: 'line',
      smooth: true,
      itemStyle: {
        color: '#409EFF'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
          { offset: 1, color: 'rgba(64, 158, 255, 0.1)' },
        ]),
      },
      data: [130, 125, 120, 135, 125, 115, 120]
    })
  }

  // 建设后数据
  if (dustPeriods.after) {
    series.push({
      name: '建设后',
      type: 'line',
      smooth: true,
      itemStyle: {
        color: '#67C23A'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(103, 194, 58, 0.3)' },
          { offset: 1, color: 'rgba(103, 194, 58, 0.1)' },
        ]),
      },
      data: [95, 90, 85, 100, 88, 92, 87]
    })
  }

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        crossStyle: {
          color: '#999',
        },
      },
    },
    legend: {
      data: ['建设前', '建设中', '建设后'],
      textStyle: {
        color: '#9fc8ff'
      },
      top: '5px'
    },
    grid: {
      top: '40px',
      left: '5%',
      right: '5%',
      bottom: '5%',
      containLabel: true,
    },
    xAxis: [
      {
        type: 'category',
        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
        axisLabel: {
          show: true,
          fontSize: 12,
          color: '#fff',
          margin: 10,
          interval: 0,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        axisTick: {
          show: false,
        },
      },
    ],
    yAxis: [
      {
        type: 'value',
        name: '粉尘浓度(μg/m³)',
        axisLabel: {
          show: true,
          fontSize: 12,
          color: '#fff',
          marginLeft: 10,
        },
        axisLine: {
          lineStyle: {
            color: '#2d3a4b',
          },
        },
        splitLine: {
          show: true,
          lineStyle: {
            color: '#2d3a4b',
            type: 'dashed',
            opacity: 0.3,
          },
        },
      },
    ],
    series: series,
  }
}


let myChart
let myChart2 // 第二个图表实例
let dustComparisonChart // 粉尘对比图表实例

// 更新粉尘对比图表
const updateDustComparisonChart = () => {
  if (dustComparisonChart) {
    dustComparisonChart.setOption(getDustComparisonOption(), true)
  }
}

onMounted(() => {
  window.addEventListener('resize', () => {
    if (myChart) {
      myChart.resize()
    }
    if (myChart2) {
      myChart2.resize()
    }
    if (dustComparisonChart) {
      dustComparisonChart.resize()
    }
  })

  // 初始化图表
  const topicId = props.topic.id

  // 如果是粉尘沙尘控制，初始化实时显示图表和对比图表
  if (topicId === 102) {
    myChart = echarts.init(document.getElementById('monitorChart'), null, {
      locale: 'ZH',
    })
    myChart.setOption(getChartOptionByIndicator(selectedIndicator.value, topicId))

    // 粉尘对比图表
    dustComparisonChart = echarts.init(document.getElementById('dustComparisonChart'), null, {
      locale: 'ZH',
    })
    dustComparisonChart.setOption(getDustComparisonOption())
  } else {
    // 其他所有课题（包括造土活土改土区）只初始化一个图表
    myChart = echarts.init(document.getElementById('monitorChart'), null, {
      locale: 'ZH',
    })

    // 使用新的函数根据选中的指标显示图表
    const indicator = availableIndicators.value.find(ind => ind.value === selectedIndicator.value)
    const targetTopicId = indicator ? indicator.topicId : topicId

    if (selectedIndicator.value === 'soilDensity') {
      myChart.setOption(getChartOption2())
    } else {
      myChart.setOption(getChartOptionByIndicator(selectedIndicator.value, targetTopicId))
    }
  }
})

// 监听topic变化，更新图表
watch(() => props.topic, () => {
  console.log('watch触发, topic.id:', props.topic.id)

  const topicId = props.topic.id

  // 如果切换到粉尘沙尘控制
  if (topicId === 102) {
    // 销毁第二个图表（如果存在）
    if (myChart2) {
      console.log('销毁第二个图表')
      myChart2.dispose()
      myChart2 = null
    }

    // 如果 myChart 绑定的是 monitorChart，需要销毁
    if (myChart) {
      console.log('销毁现有图表实例')
      myChart.dispose()
      myChart = null
    }

    // 在 nextTick 中初始化粉尘图表
    nextTick(() => {
      console.log('nextTick: 初始化粉尘图表')
      if (!myChart) {
        myChart = echarts.init(document.getElementById('monitorChart'), null, {
          locale: 'ZH',
        })
      }
      if (!dustComparisonChart) {
        dustComparisonChart = echarts.init(document.getElementById('dustComparisonChart'), null, {
          locale: 'ZH',
        })
      }
      myChart.setOption(getChartOptionByIndicator(selectedIndicator.value, topicId), true)
      dustComparisonChart.setOption(getDustComparisonOption(), true)
    })
  } else {
    // 切换到其他课题（包括造土活土改土区和其他所有课题）
    console.log('切换到其他课题')

    // 销毁粉尘对比图表（如果存在）
    if (dustComparisonChart) {
      console.log('销毁粉尘对比图表')
      dustComparisonChart.dispose()
      dustComparisonChart = null
    }

    // 销毁第二个图表（如果存在）
    if (myChart2) {
      console.log('销毁第二个图表')
      myChart2.dispose()
      myChart2 = null
    }

    // 如果 myChart 绑定的是 monitorChart，需要销毁
    if (myChart) {
      console.log('销毁现有图表实例')
      myChart.dispose()
      myChart = null
    }

    // 在 nextTick 中初始化或更新单个图表，确保 DOM 已更新
    nextTick(() => {
      console.log('nextTick: 初始化单个图表')
      if (!myChart) {
        myChart = echarts.init(document.getElementById('monitorChart'), null, {
          locale: 'ZH',
        })
      }

      // 使用新的函数根据选中的指标显示图表
      const indicator = availableIndicators.value.find(ind => ind.value === selectedIndicator.value)
      const targetTopicId = indicator ? indicator.topicId : topicId

      if (selectedIndicator.value === 'soilDensity') {
        myChart.setOption(getChartOption2(), true)
      } else {
        myChart.setOption(getChartOptionByIndicator(selectedIndicator.value, targetTopicId), true)
      }
    })
  }
}, { deep: true })

onUnmounted(() => {
  if (myChart) {
    myChart.dispose()
  }
  if (myChart2) {
    myChart2.dispose()
  }
  if (dustComparisonChart) {
    dustComparisonChart.dispose()
  }
  window.removeEventListener('resize', () => {
    myChart.resize()
    if (myChart2) {
      myChart2.resize()
    }
    if (dustComparisonChart) {
      dustComparisonChart.resize()
    }
  })
})
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  height: 100%;
  .topic-div {
    height: 100%;
    margin-top: 10px;
    overflow: auto;
    .title-div {
      font-size: 18px;
      color: #d5dbdb;
      font-family: 'PangMen';
      padding-left: 10px;
      height: 30px;
      line-height: 30px;
    }
    .topic-content {
      width: 360px;
      padding: 10px;
      margin: 0px 10px;
      box-sizing: border-box;
      height: 120px;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      &.topic-content-info {
        height: fit-content;
      }
      // border: 1px solid orange;
      .indicator {
        display: flex;
        align-items: center;
        color: #ccd6f6;
        font-size: 14px;
        line-height: 26px;
        height: 26px;
        padding-left: 10px;
        box-sizing: border-box;
        > .el-icon {
          margin-right: 5px;
          color: orange;
        }
      }
      .history-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 10px;
        border-bottom: 1px solid #909399;
        > div:nth-child(1) {
          color: #ccd6f6;
          font-size: 16px;
        }
      }
    }
  }
  .btn-div {
    width: 100%;
    margin: 40px 0px 20px 0px;
    display: flex;
    align-items: center;
    justify-content: center;
    > div {
      width: 180px;
      height: 40px;
      font-size: 18px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 40px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
      background-size: 100% 100%;
      cursor: pointer;
    }
    > div:active {
      scale: 0.9;
    }
  }
  #monitorChart {
    padding: 10px;
    box-sizing: border-box;
    width: 100%;
    height: 200px;
  }
  #dustComparisonChart {
    padding: 10px;
    box-sizing: border-box;
    width: 100%;
    height: 220px;
  }
}
</style>
<style>
.el-empty {
  padding: 10px;
}
</style>
