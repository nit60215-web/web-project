<template>
  <div class="box">
    <div class="tab">
      <div class="btn">
        <template v-for="item in types">
          <div class="item" :class="{current:current===item.id}" @click="changeType(item)">{{item.name}}</div>
        </template>
      </div>
     <div class="btn">
       <div class="item" @click="compare()">对比分析</div>
       <div class="current item" @click="closeWin">关闭</div>
     </div>
    </div>
    <div class="chart" id="chart1">
    </div>
    <div class="bar" v-if="showCompare">
      <div class="title">
        <div style="font-weight: bold;margin-bottom: 5px">{{num<0?'增加':'降低'}}  <span>{{num<0?-num:num}}</span> {{sensorInfo.unit}}</div>
        <div class="close" @click="closeCom">关闭</div>
      </div>
      <div class="item" id="chart2"></div>
    </div>
  </div>
</template>

<script setup>
import * as echarts from "echarts";
import {
  ElMessage
} from "element-plus";
import {
  nextTick,
  onActivated,
  onMounted, // 组件挂载生命周期钩子
  ref, // 响应式引用
} from 'vue'
import {
  getDustDay,
  getDustMonth,
  getDustYear,
  getWindDay,
  getWindMonth,
  getWindYear,
  getSoilDay,
  getSoilMonth,
  getSoilYear
} from "@/api/project-supervision.js";
const props = defineProps({
  // 物联网信息
  sensorInfo: {
    required: true,
    type: Object,
  },
  //指标信息
  currentIndicator: {
    type: Object,
    required: false,
    default:null
  },
})
const emit = defineEmits(["close"]);

const date = ref('')
const num = ref(0)
const current = ref(1)
const splitPercentage = ref(0)
const showCompare = ref(false)
const compareList = ref([
  {
    name:'建设前',
    value:null
  },
  {
    name:'建设后',
    value:null
  }
])
const types = ref([{
  id:0,
  name:'年'
},{
  id:1,
  name:'月'
},{
  id:2,
  name:'日'
}])
let dustChart = null;
let comPareChart = null;

const option = {
  color: ['rgb(255, 70, 131)', '#80FFA5'],
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
      label: {
        backgroundColor: '#6a7985'
      }
    },
    formatter: function (params) {
      let  info = ''
      const num = params.findIndex(item=>item.value!==undefined)
      if(num>-1){
        info = params[num].name+'<br>'+params[num].seriesName+'：'+params[num].value+props.sensorInfo.unit
      }
      return info
    }
  },
  legend: {
    data: ['建设前','建设后'],
    icon: "circle",
    itemHeight: 8,
    itemGap: 20,
    textStyle: {
      color: "#fff",
      fontSize: "12px",
      padding: [0, 0, 0, -10],
    }
  },
  grid: {
    top: 35,
    left: 60,
    right: 30,
    bottom: 25,
    // containLabel: true
  },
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
      name: '单位：'+props.sensorInfo.unit,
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
      name: '建设前',
      type: 'line',
      // symbol: 'none',
      itemStyle: {
        color: 'rgb(255, 70, 131)'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: 'rgb(255, 158, 68)'
          },
          {
            offset: 1,
            color: 'rgb(255, 70, 131)'
          }
        ])
      },
      markPoint: {
        animation: false ,
        label:{
          color:'#fff'
        },
        data: []
      },
      data: []
    },
    {
      name: '建设后',
      type: 'line',
      // symbol: 'none',
      itemStyle: {
        color: '#80FFA5'
      },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          {
            offset: 0,
            color: '#00DDFF'
          },
          {
            offset: 1,
            color: '#80FFA5'
          }
        ])
      },
      markPoint: {
        animation: false ,
        label:{
          color:'#fff'
        },
        data: []
      },
      data: []
    },
    // 添加分界线标记
    {
      type: 'line',
      markLine: {
        animation: false ,
        silent: true,
        symbol: 'none',
        lineStyle: {
          color: '#fff200',
          width: 2,
          type: 'dashed'
        },
        label: {
          color: "#fff",
          formatter: '',
          position: 'insideEndTop'
        },
        data: [
          {
            xAxis: '' // 分界位置
          }
        ]
      },
      data: []
    }
  ]
}
const option2 = {
  color: ['rgb(255, 70, 131)', '#80FFA5'],

  grid: {
    top: '20%',
    left: '7%',
    right: '5%',
    bottom: '5%',
    containLabel: true
  },
  tooltip: {},
  xAxis: [
    {
      type: 'category',
      axisTick: { show: true },
      data: ['建设前','建设后'],
      axisLabel: {
        show: true,
        fontSize: 12,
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
      name: '单位：'+props.sensorInfo.unit,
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
      barMaxWidth: '30',
      label: {
        show: true,
        position: 'top',
        color:'#fff'
      },
      data:[]
    }
  ]
}
onMounted(() => {
  if(props.currentIndicator&&props.currentIndicator.subTopics.length>0){
    date.value = props.currentIndicator.subTopics[0].subTopicBegin
  }
  dustChart = echarts.init(document.getElementById("chart1"), null, { locale: 'ZH' });
  dustChart.on('click', 'series', seriesClick)
  window.addEventListener("resize", () => {
    dustChart.resize();
  });
  getData()
})
onActivated(()=>{
  current.value = 1
  getData()
})
function seriesClick(e){
  const num = compareList.value.findIndex(item=>item.name===e.seriesName)
  compareList.value[num].value = e.value
  option.series[e.seriesIndex].markPoint.data = [{
    name:e.seriesName,
    value:e.value,
    xAxis:e.dataIndex,
    yAxis:e.value
  }]
  dustChart.setOption(option, true)
  if(showCompare.value){
    initBar()
  }
}

function closeWin(){
  window.removeEventListener('resize', () => { });
  emit('close')
}
function changeType(item){
  current.value = item.id
  getData()

}
function closeCom(){
  comPareChart = null
  showCompare.value = false
}
function compare(){
  if(compareList.value.filter(item=>item.value===null).length>0){
    ElMessage({ message: '建设前和建设后各需要选择一个点', type: "warning" });
    return
  }
  showCompare.value = true
  initBar()

}
function initBar(){
  nextTick(()=>{
    num.value = (compareList.value[0].value-compareList.value[1].value).toFixed(2)*1
    if(!comPareChart){
      comPareChart = echarts.init(document.getElementById("chart2"), null, { locale: 'ZH' });
    }
    option2.series[0].data = [compareList.value[0].value,{
      value: compareList.value[1].value,
      itemStyle: {
        color: '#80FFA5'
      }
    }]
    comPareChart.setOption(option2, true)

  })
}
function getData() {

  if(current.value===0){
    if(props.sensorInfo.sensorType==='03'){
      getDustYear({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorYear,
            value:item.pm25Avg
          }
        })
        initChart(data)

      })
    }else if(props.sensorInfo.sensorType==='04'){
      getWindYear({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorYear,
            value:item.avgSpeed
          }
        })
        initChart(data)

      })
    }else if(props.sensorInfo.sensorType==='05'){
      getSoilYear({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorYear,
            value:item.avgErosionValue
          }
        })
        initChart(data)

      })
    }
  }else if(current.value===1){
    if(props.sensorInfo.sensorType==='03'){
      getDustMonth({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorMonth,
            value:item.pm25Avg
          }
        })
        initChart(data)

      })
    }else if(props.sensorInfo.sensorType==='04'){
      getWindMonth({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorMonth,
            value:item.avgSpeed
          }
        })
        initChart(data)

      })
    }else if(props.sensorInfo.sensorType==='05'){
      getSoilMonth({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorMonth,
            value:item.avgErosionValue
          }
        })
        initChart(data)

      })
    }
  }else if(current.value===2){
    if(props.sensorInfo.sensorType==='03'){
      getDustDay({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorDay,
            value:item.pm25Avg
          }
        })
        initChart(data)

      })
    }else if(props.sensorInfo.sensorType==='04'){
      getWindDay({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorDay,
            value:item.avgSpeed
          }
        })
        initChart(data)

      })
    }else if(props.sensorInfo.sensorType==='05'){
      getSoilDay({sensorInterfaceId: props.sensorInfo.sensorInterfaceId}).then((res) => {
        const data = res.data.map(item=>{
          return{
            name:item.monitorDay,
            value:item.avgErosionValue
          }
        })
        initChart(data)

      })
    }
  }
}
async function getDay() {
  const data = []
  initChart(data)
  // const times = (new Date()).toISOString()
  // getDustDay({sensorId: props.sensorInfo.sensorInterfaceId,localTime:times}).then((res) => {
  //   initChart(res.data)
  //
  // })
}
async function getYear() {
  const data = [{
    name:'2024',
    value:9.8
  },{
    name:'2025',
    value:7.8
  },{
    name:'2026',
    value:3.7
  }]
  initChart(data)

  // const times = (new Date()).toISOString()
  // getDustWeek({sensorId: props.sensorInfo.sensorInterfaceId,localTime:times}).then((res) => {
  //   initChart(res.data)
  //
  // })
}
async function getMonth() {
  const data = [{
    name:'2025-01',
    value:12.8
  },{
    name:'2025-02',
    value:8.7
  },{
    name:'2025-03',
    value:13.7
  },{
    name:'2025-04',
    value:9.7
  },{
    name:'2025-06',
    value:6.7
  },{
    name:'2025-07',
    value:5.9
  },{
    name:'2025-08',
    value:6.9
  },{
    name:'2025-09',
    value:4.7
  },{
    name:'2025-10',
    value:4.2
  },{
    name:'2025-11',
    value:5.2
  },{
    name:'2025-12',
    value:4.4
  },{
    name:'2026-01',
    value:3.7
  }]

  initChart(data)
  // const times = (new Date()).toISOString()
  // getDustMonth({sensorId:props.sensorInfo.sensorInterfaceId,localTime:times}).then((res) => {
  //   initChart(res.data)
  //
  // })
}
function initChart(data){
  let xData = data.map(item=>item.name)
  let valueData = data.map(item=>item.value)
  option.xAxis[0].data = xData
  const data1 = []
  const data2 = []
  for(let i=0;i<valueData.length;i++){
    let val1 = calculateTime(date.value,current.value===0?(xData[i]+'-01-01'):xData[i])

    if(val1<=0){
      data1.push(valueData[i])
      data2.push(null)

    }else{
      let val2 = calculateTime(date.value,current.value===0?(xData[i-1]+'-01-01'):xData[i-1])

      if(val2<=0){
        data1.push(valueData[i])
        data2.push(valueData[i])
        option.series[2].markLine.label.formatter = date.value
        option.series[2].markLine.data[0].xAxis = xData[i].toString()

      }
      data2.push(valueData[i])
      data1.push(null)

    }
  }

  option.series[0].data = data1
  option.series[1].data = data2

  dustChart.setOption(option, true)
  // if(xData.length>0){
  //   let num1 = calculateTime(date.value,current.value===0?(xData[0]+'-01-01'):xData[0])
  //   let num2 = calculateTime(date.value,current.value===0?(xData[xData.length-1]+'-01-01'):xData[xData.length-1])
  //   if(num1<=0&&num2>=0){
  //     splitPercentage.value = (Math.abs(num1)/(Math.abs(num1)+Math.abs(num2)))*100
  //
  //     setTimeout(drawSplitLine, 100)
  //   }
  //
  // }

}
const calculateTime =(date1, date2) =>{
  let time = (new Date(date2).getTime()-new Date(date1).getTime())/1000;
  return time
}
// 获取网格区域信息（正确的方法）
const getGridRect = () => {
  if (!dustChart) return null

  try {
    // 方法1：从坐标系统中获取
    const coordSys = dustChart._componentsMap?.cartesian2d?.[0]?.coordinateSystem
    if (coordSys && coordSys.grid) {
      return coordSys.grid.getRect()
    }

    // 方法2：通过 getModel() 的替代方法
    const option = dustChart.getOption()
    const gridOption = option.grid || option.grids?.[0] || {}

    // 计算实际的像素位置
    const chartWidth = dustChart.getWidth()
    const chartHeight = dustChart.getHeight()

    // 默认网格区域（如果没有特别设置）
    const left = parsePercentage(gridOption.left, chartWidth, 50)
    const right = parsePercentage(gridOption.right, chartWidth, 50)
    const top = parsePercentage(gridOption.top, chartHeight, 50)
    const bottom = parsePercentage(gridOption.bottom, chartHeight, 50)

    return {
      x: left,
      y: top,
      width: chartWidth - left - right,
      height: chartHeight - top - bottom
    }
  } catch (error) {
    console.log('获取网格信息失败，使用默认值:', error)
    return null
  }
}

// 解析百分比或数值
const parsePercentage = (value, total, defaultValue) => {
  if (value === undefined || value === null) {
    return defaultValue
  }

  if (typeof value === 'string' && value.includes('%')) {
    return (parseFloat(value) / 100) * total
  }

  return parseFloat(value) || defaultValue
}
// 使用 convertToPixel 方法（推荐）
const getSplitLinePosition = () => {
  if (!dustChart) return null

  try {
    // 方法1：使用 convertToPixel 转换坐标
    const dataLength = option.xAxis[0].data.length // 数据点数量
    const targetIndex = (splitPercentage.value / 100) * (dataLength - 1)

    // 尝试转换坐标
    const point = dustChart.convertToPixel(
        { xAxisIndex: 0 },
        [targetIndex, 0]
    )

    if (point && point.length === 2) {
      return {
        x: point[0],
        y: 0
      }
    }

    // 方法2：如果 convertToPixel 失败，使用网格计算
    const gridRect = getGridRect()
    if (gridRect) {
      return {
        x: gridRect.x + (gridRect.width * splitPercentage.value) / 100,
        y: gridRect.y
      }
    }

    // 方法3：使用简单计算（最可靠的回退方案）
    const chartWidth = dustChart.getWidth()
    return {
      x: (chartWidth * splitPercentage.value) / 100,
      y: 0
    }

  } catch (error) {
    console.log('计算位置失败:', error)
    return null
  }
}
// Y轴位置通常是 grid.left

function drawSplitLine(){

  if (!dustChart) return
  // 1. 获取网格配置
  const grid = option.grid
// 2. 获取图表尺寸
  const chartWidth = dustChart.getWidth()
  const chartHeight = dustChart.getHeight()

  // 3. 解析边距（处理百分比和像素值）
  const parseMargin = (value, total) => {
    if (typeof value === 'string' && value.includes('%')) {
      return (parseFloat(value) / 100) * total
    }
    return parseFloat(value) || 0
  }

  const left = parseMargin(grid.left, chartWidth)
  const right = parseMargin(grid.right, chartWidth)
  const top = parseMargin(grid.top, chartHeight)
  const bottom = parseMargin(grid.bottom, chartHeight)

  // 4. 计算网格区域
  const gridWidth = chartWidth - left - right
  const gridHeight = chartHeight - top - bottom

  // 5. 计算分界线位置（关键修复）
  const splitX = left + (gridWidth * splitPercentage.value) / 100
  // 创建分界线
  const splitLine = {
    type: 'line',
    id: 'split-line',
    left: splitX,
    top: top,
    shape: {
      x1: 0,
      y1: 0,
      x2: 0,
      y2: gridHeight
    },
    style: {
      stroke: '#fff200',
      lineWidth: 2,
      lineDash: [5, 5],
      shadowBlur: 5,
      shadowColor: '#fff200'
    }
  }

  // 创建标签
  const label = {
    type: 'text',
    id: 'split-label',
    left: splitX -30,
    top: top-5,
    style: {
      text: date.value,
      fill: '#fff',
      fontSize: 12,
      textVerticalAlign : 'middle',
      // backgroundColor: 'rgba(255, 255, 255, 0.9)',
      padding: [4, 8],
      // borderRadius: 4,
      // borderColor: '#ff6b6b',
      // borderWidth: 1
    }
  }
  // 更新图表
  dustChart.setOption({
    graphic: [splitLine, label]
  })
}
</script>

<style scoped lang="scss">
  .box{
    position: absolute;
    pointer-events: auto;
    z-index: 99;
    width: 90%;
    height: 300px;
    left: 5%;
    bottom: 80px;
    background-image: url(/src/assets/images/kuangimg/car_l.png);
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    color: #fff;
    .tab{
      position: relative;
      display: flex;
      justify-content: space-between;
      padding: 20px 10px 5px;
      .item{
        text-align: center;
        padding: 0 12px;
        height: 24px;
        border-radius: 3px;
        line-height: 24px;
        border: 1px solid #069c8e;
        margin: 0 3px;
        color: #069c8e;
        cursor: pointer;
      }
      .current{
        background: #069c8e;
        color: #fff;
      }
      .btn{
        display: flex;

      }

    }
    .chart{
      flex: 1;
      display: flex;
      .item{
        flex: 1;
      }
    }
    .bar{
      position: absolute;
      padding: 10px;
      right: 0;
      top:-200px;
      width: 240px;
      height: 180px;
      display: flex;
      flex-direction: column;
      background-image: url(/src/assets/images/kuangimg/card_s.png);
      background-size: 100% 100%;
      .title{
        padding: 5px 0;
        display: flex;
        justify-content: space-between;
        span{
          color: #80FFA5;
          font-size: 18px;
        }
        .close{
          background: #069c8e;
          color: #fff;
          text-align: center;
          padding: 0 12px;
          height: 24px;
          border-radius: 3px;
          line-height: 24px;
          cursor: pointer;
        }
      }

      .item{
        flex: 1;
      }
    }
  }
</style>