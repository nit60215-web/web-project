<template>
  <chart-card-layout class="chart" title="生态修复工程统计" >
    <div id="countChart"></div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
import * as echarts from 'echarts';
const offsetX = 0
const offsetY = 0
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
  legend: {
    data:[
      {
        name: '单元面积',
        itemStyle: {
          color: '#00d8ff'
        }
      },
      {
        name: '子项目个数',
        itemStyle: {
          color: '#00d361'
        }
      }
    ],
    icon: "circle",
    itemHeight: 8,
    itemGap: 20,
    textStyle: {
      color: "#fff",
      fontSize: "16px",
      padding: [0, 0, 0, -10],
    },
  },
  grid: {
    top: '40px',
    left: '5%',
    right: '5%',
    bottom: '5%',
    containLabel: true
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow',
      label: {
        backgroundColor: '#6a7985'
      }
    },
    formatter: function(params) {
      let result = '';
      params.forEach(item => {
        result += `<div style="display:flex;align-items:center;margin:5px 0;">
          <div style="width:10px;height:10px;background:${item.color};margin-right:5px;"></div>
          ${item.seriesName}: ${item.value}
        </div>`;
      });
      return result;
    }
  },
  xAxis: { 
    type: 'category',
    data:['外排土场', '内排土场', '采场', '道路'],
    axisLabel: {
      show: true,
      fontSize: 16,
      color: "#fff",
      margin: 10,
      interval: 0
    },
    axisLine: {
      lineStyle: {
        color: '#2d3a4b'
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
      fontSize: 12,
      color: "#fff",
      marginLeft: 10
    },
    axisLine: {
      lineStyle: {
        color: '#2d3a4b'
      }
    },
    splitLine: {
      show: true,
      lineStyle: {
        color: '#2d3a4b',
        type: 'dashed',
        opacity: 0.3
      }
    }
  }],
  series: [
    { 
      name: '单元面积',
      type: 'bar',
      barWidth: 12,
      barGap: '20%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 216, 255, 0.8)' },
          { offset: 1, color: 'rgba(0, 216, 255, 0.2)' }
        ]),
        borderRadius: [4, 4, 0, 0],
        shadowColor: 'rgba(0, 216, 255, 0.5)',
        shadowBlur: 10
      },
      emphasis: {
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 216, 255, 1)' },
            { offset: 1, color: 'rgba(0, 216, 255, 0.4)' }
          ]),
          shadowColor: 'rgba(0, 216, 255, 0.8)',
          shadowBlur: 15
        }
      },
      data: [13, 35, 80, 85],
    }, 
    { 
      name: '子项目个数',
      type: 'bar',
      barWidth: 12,
      barGap: '20%',
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 211, 97, 0.8)' },
          { offset: 1, color: 'rgba(0, 211, 97, 0.2)' }
        ]),
        borderRadius: [4, 4, 0, 0],
        shadowColor: 'rgba(0, 211, 97, 0.5)',
        shadowBlur: 10
      },
      emphasis: {
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(0, 211, 97, 1)' },
            { offset: 1, color: 'rgba(0, 211, 97, 0.4)' }
          ]),
          shadowColor: 'rgba(0, 211, 97, 0.8)',
          shadowBlur: 15
        }
      },
      data: [36, 35, 60, 10],
    }
  ]
};
onMounted(() => {
  myChart = echarts.init(document.getElementById("countChart"), null, {locale: 'ZH'});
  window.addEventListener("resize", () => {
    myChart.resize();
  });
  myChart.setOption(option);
});

onUnmounted(() => {
  window.removeEventListener('resize', ()=>{});
})
</script>

<style lang="less" scoped>
.chart {
  flex: 2;
  #countChart {
    padding: 10px;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
  }
}
</style>
  