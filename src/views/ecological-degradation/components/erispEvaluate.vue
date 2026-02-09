<template>
  <chart-card-layout class="chart" :title="props.menuItme.name" >
    <div class="mt">
      <el-row :gutter="20" :align="'middle'" class="row">
        <el-col :span="8">
          <div class="task-name">评价指标</div>
        </el-col>
        <el-col :span="16">
          <div class="mb5" v-show="props.menuItme.name == '总体评价'">
            <el-select v-model="dataForm.triggerWay" placeholder="请选择评价指标">
              <el-option
                v-for="item in triggerWayList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
          <div class="mb5" v-show="props.menuItme.name != '总体评价'">
            <div class="task-name" >{{ props.menuItme.name }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="task-name">评价时间</div>
        </el-col>
        <el-col :span="16">
          <div class="mb5">
            <el-date-picker
              v-model="dataForm.evaluateTime"
              type="date"
              placeholder="请选择评价时间"
              style="width: 100%;"
            />
          </div>
        </el-col>
      </el-row>
      <div id="evaluateChart"></div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import { VideoPlay, DeleteFilled } from "@element-plus/icons-vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
import * as echarts from 'echarts';
import { ElMessage } from 'element-plus';

const props = defineProps({
  // 菜单信息
  menuItme: {
    required: true,
    type: Object
  },
});
const triggerWayList = ref([
  {label: '总体评价', value: 0},
  {label: '生态系统评价', value: 1},
  {label: '水土保持评价', value: 2},
  {label: '土地资源评价', value: 3},
  {label: '地质环境评价', value: 4}
])
const dataForm = ref({
  // 评价指标
  triggerWay: 0,
  // 评价时间
  evaluateTime: ''
})
const offsetX = 15
const offsetY = 8
// 绘制左侧面
const CubeLeft = echarts.graphic.extendShape({
  shape: {
    x: 0,
    y: 0
  },
  buildPath: function (ctx, shape) {
    // 会canvas的应该都能看得懂，shape是从custom传入的
    const xAxisPoint = shape.xAxisPoint
    // console.log(shape);
    const c0 = [shape.x, shape.y]
    const c1 = [shape.x - offsetX, shape.y - offsetY]
    const c2 = [xAxisPoint[0] - offsetX, xAxisPoint[1] - offsetY]
    const c3 = [xAxisPoint[0], xAxisPoint[1]]
    ctx.moveTo(c0[0], c0[1])?.lineTo(c1[0], c1[1]).lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).closePath()
  }
})
// 绘制右侧面
const CubeRight = echarts.graphic.extendShape({
  shape: {
    x: 0,
    y: 0
  },
  buildPath: function (ctx, shape) {
    const xAxisPoint = shape.xAxisPoint
    const c1 = [shape.x, shape.y]
    const c2 = [xAxisPoint[0], xAxisPoint[1]]
    const c3 = [xAxisPoint[0] + offsetX, xAxisPoint[1] - offsetY]
    const c4 = [shape.x + offsetX, shape.y - offsetY]
    ctx.moveTo(c1[0], c1[1])?.lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).lineTo(c4[0], c4[1]).closePath()
  }
})
// 绘制顶面
const CubeTop = echarts.graphic.extendShape({
  shape: {
    x: 0,
    y: 0
  },
  buildPath: function (ctx, shape) {
    const c1 = [shape.x, shape.y]
    const c2 = [shape.x + offsetX, shape.y - offsetY] // 右点
    const c3 = [shape.x, shape.y - offsetX]
    const c4 = [shape.x - offsetX, shape.y - offsetY]
    ctx.moveTo(c1[0], c1[1])?.lineTo(c2[0], c2[1]).lineTo(c3[0], c3[1]).lineTo(c4[0], c4[1]).closePath()
  }
})
// 注册三个面图形
echarts.graphic.registerShape('CubeLeft', CubeLeft)
echarts.graphic.registerShape('CubeRight', CubeRight)
echarts.graphic.registerShape('CubeTop', CubeTop)
let myChart
let option = {
  backgroundColor: 'transparent',
  legend: {
    data:['失调型', '过渡型', '协调型'],
    icon: "circle",
    itemHeight: 10,
    itemGap: 20,
    textStyle: {
      color: "#fff",
      fontSize: "16px",
      padding: [0, 0, 0, -10],
    },
  },
  grid: {
    left: '1%',
    right: '2%',
    bottom: '3%',
    containLabel: true
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    },
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderColor: 'rgba(0, 255, 255, 0.3)',
    borderWidth: 1,
    textStyle: {
      color: '#fff'
    },
    formatter: function(params) {
      let result = '';
      params.forEach(item => {
        result += `<div style="display:flex;align-items:center;margin:5px 0;">
          <div style="width:10px;height:10px;background:${item.color};margin-right:5px;"></div>
          ${item.seriesName}: ${item.value}%
        </div>`;
      });
      return result;
    }
  },
  xAxis: { 
    type: 'category',
    data:['周边影响区', '复垦区'],
    axisLabel: {
      show: true,
      fontSize: 16,
      color: "#fff",
      margin: 10
    },
    axisLine: {
      lineStyle: {
        color: 'rgba(0, 255, 255, 0.3)'
      }
    },
    axisTick: {
      show: false
    }
  },
  yAxis: [{
    type: "value",
    axisLabel: {
      show: true,
      fontSize: 16,
      color: "#fff",
      marginLeft: 10
    },
    axisLine: {
      lineStyle: {
        color: 'rgba(0, 255, 255, 0.3)'
      }
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: 'rgba(0, 255, 255, 0.1)',
        type: 'dashed'
      }
    }
  }],
  series: [
    {
      name: '失调型',
      type: 'bar',
      barWidth: 20,
      barGap: '30%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 150, 255, 0.9)' },
          { offset: 1, color: 'rgba(0, 150, 255, 0.2)' }
        ]),
        borderRadius: [4, 4, 0, 0]
      },
      data: [13, 35]
    },
    {
      name: '过渡型',
      type: 'bar',
      barWidth: 20,
      barGap: '30%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(147, 112, 219, 0.9)' },
          { offset: 1, color: 'rgba(147, 112, 219, 0.2)' }
        ]),
        borderRadius: [4, 4, 0, 0]
      },
      data: [16, 15]
    },
    {
      name: '协调型',
      type: 'bar',
      barWidth: 20,
      barGap: '30%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 255, 255, 0.9)' },
          { offset: 1, color: 'rgba(0, 255, 255, 0.2)' }
        ]),
        borderRadius: [4, 4, 0, 0]
      },
      data: [88, 88]
    }
  ]
};

const loading = ref(false);

onMounted(() => {
  initChart();
  window.addEventListener("resize", handleResize);
  // 初始化时获取数据
  getEvaluateData();
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  if (myChart) {
    myChart.dispose();
  }
});

function initChart() {
  const chartDom = document.getElementById("evaluateChart");
  if (!chartDom) return;
  
  myChart = echarts.init(chartDom, null, {locale: 'ZH'});
  myChart.setOption(option);
}

function handleResize() {
  if (myChart) {
    myChart.resize();
  }
}

// 监听数据变化
watch(() => dataForm.value, (newVal) => {
  if (newVal.evaluateTime || newVal.triggerWay !== undefined) {
    // 获取评价数据
    getEvaluateData();
  }
}, { deep: true });

// 获取评价数据
async function getEvaluateData() {
  loading.value = true;
  try {
    // 模拟API调用
    const mockData = {
      disturbance: [13, 35],  // 失调型数据
      transition: [16, 15],   // 过渡型数据
      coordination: [88, 88]  // 协调型数据
    };
    
    // 更新图表数据
    updateChartData(mockData);
  } catch (error) {
    console.error('获取评价数据失败:', error);
    ElMessage.error('获取评价数据失败');
  } finally {
    loading.value = false;
  }
}

// 更新图表数据
function updateChartData(data) {
  if (!myChart) return;
  
  // 检查数据是否为空
  if (!data || Object.keys(data).length === 0) {
    myChart.clear();
    myChart.setOption({
      ...option,
      series: [
        { ...option.series[0], data: [0, 0] },
        { ...option.series[1], data: [0, 0] },
        { ...option.series[2], data: [0, 0] }
      ]
    });
    return;
  }
  
  const newOption = {
    ...option,
    series: [
      {
        ...option.series[0],
        data: data.disturbance || [0, 0]
      },
      {
        ...option.series[1],
        data: data.transition || [0, 0]
      },
      {
        ...option.series[2],
        data: data.coordination || [0, 0]
      }
    ]
  };
  
  myChart.setOption(newOption);
}
</script>

<style lang="less" scoped>
.chart {
  .mt {
    margin-top: 10px;
  }
  .mb5 {
    margin: 5px 0px; 
    width: 220px;
  }
  .task-name {
    padding-left: 10px;
    box-sizing: border-box;
    font-size: 18px;
    color: #fff;
    font-family: 'PangMen';
  }
  #evaluateChart {
    width: 100%;
    height: 300px;
    min-height: 300px;
    background: transparent;
  }
}
</style>
