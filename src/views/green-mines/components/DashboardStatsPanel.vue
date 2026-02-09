<template>
 	<div class="dash-out flex-1 flex-scl">
		<div class="dash-d">
			<span>复垦率</span>
		</div>
		<div class="dash-d1 flex-sc">
			<div><span class="dash-d2">xx</span><span class="dash-d3">%</span></div>
			<div class="dash-d4">健康值</div>
		</div>
		<div class="flex-hl flex-1 dash-d7">
			<div class="dash-d6 flex-scl">
				<div class="chnew-t5 flex-hlc">
				    <div class="chnew-t6"></div>
				    <span class="chnew-t7">复垦率(%)</span>
				</div>
				<div class="flex-1 dash-d5" id="trendChart" ></div>
			</div>
			<div class="dash-d6 flex-scl">
				<div class="chnew-t5 flex-hlc">
				    <div class="chnew-t6"></div>
				    <span class="chnew-t7">面积(hm²)</span>
				</div>
				<div class="flex-1 dash-d5" id="barChart" ></div>
			</div>
		</div>
	</div>
<!--  <chart-card-layout class="chart" title="复垦率">
    <div class="chart-container">
      <div class="dashboard">
        <Ring :value="75" title="复垦率" color="#00A8FF" :size="140"></Ring>
      </div>
      <div id="trendChart"></div>
      <div id="barChart"></div>
    </div>
  </chart-card-layout> -->
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayout.vue'
import Ring from './Ring.vue'

import * as echarts from 'echarts'

// 进度条
const percentage = ref(75)
const colors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]
let trendChart, barChart
// 折线图配置
const trendOption = {
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow',
    },
    formatter: function (params) {
      // params 是一个数组，包含当前坐标轴上的所有数据项
      let tooltipText = `<div style="font-size:14px; color:#a8b2d1;">
                           <strong>${params[0].name}</strong><br/>`
      params.forEach((item) => {
        tooltipText += `<span style="color:${item.color};">${item.seriesName}:</span> ${item.value}%<br/>`
      })
      tooltipText += '</div>'
      return tooltipText
    },
  },
  grid: {
    top: '10%',
    left: '5%',
    right: '5%',
    bottom: '10%',
    containLabel: true,
  },
  xAxis: {
    type: 'category',
	   // 1. 取消刻度线
	    axisTick: {
	      show: false  // 隐藏刻度线
	    },
    data: [
      '2021年01月',
      '2022年01月',
      '2023年01月',
      '2024年01月',
      '2025年01月',
    ],
    axisLabel: {
      color: '#a8b2d1',
      fontSize: 12,
	      // 文字倾斜（重要！）
	        rotate: 10,  // 倾斜45度
	        // rotate: -45, // 或者负45度
	        // 倾斜时的其他设置
	        margin: 10,  // 标签与轴线的距离
    },
    axisLine: {
      lineStyle: {
        color: '#409eff',
      },
    },
  },
  yAxis: {
    type: 'value',
    // name: '复垦率 (%)',
    axisLabel: {
      color: '#a8b2d1',
      fontSize: 14,
    },
    nameTextStyle: {
      fontSize: 12,
      color: '#a8b2d1',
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
      name: '复垦率',
      type: 'line',
      smooth: true,
      data: [40, 55, 60, 78, 85],
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0, 168, 255, 0.3)' },
          { offset: 1, color: 'rgba(0, 168, 255, 0.1)' },
        ]),
      },
      lineStyle: {
        color: '#00a8ff',
        width: 3,
      },
      itemStyle: {
        color: '#00a8ff',
        borderColor: '#fff',
        borderWidth: 2,
      },
    },
  ],
}

// 柱状图配置
const barOption = {
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow',
    },
    formatter: function (params) {
      let tooltipText = `<div style="font-size:14px; color:#a8b2d1;">
                           <strong>${params[0].name}</strong><br/>`
      params.forEach((item) => {
        tooltipText += `<span style="color:${item.color};">${item.seriesName}:</span> ${item.value} km²<br/>`
      })
      tooltipText += '</div>'
      return tooltipText
    },
  },
  grid: {
    top: '10%',
    left: '5%',
    right: '5%',
    bottom: '10%',
    containLabel: true,
  },
  xAxis: {
    type: 'category',
	   // 1. 取消刻度线
	    axisTick: {
	      show: false  // 隐藏刻度线
	    },
    data: [
      '2021年01月',
      '2022年01月',
      '2023年01月',
      '2024年01月',
      '2025年01月',
    ],
    axisLabel: {
      color: '#a8b2d1',
      fontSize: 12,
	  // 文字倾斜（重要！）
	    rotate: 10,  // 倾斜45度
	    // rotate: -45, // 或者负45度
	    // 倾斜时的其他设置
	    margin: 10,  // 标签与轴线的距离
    },
    axisLine: {
      lineStyle: {
        color: '#409eff',
      },
    },
  },
  yAxis: {
    type: 'value',
    // name: '面积 (km²)',
    axisLabel: {
      color: '#a8b2d1',
      fontSize: 14,
    },
    nameTextStyle: {
      fontSize: 12,
      color: '#a8b2d1',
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
      name: '应修复',
      type: 'bar',
      data: [100, 150, 180, 190, 180],
      itemStyle: {
        color: '#ffd700', // 黄色
		borderRadius: [10,10,0,0] 
      },
    },
    {
      name: '已修复',
      type: 'bar',
      data: [100, 150, 120, 180, 130],
      itemStyle: {
        color: 'skyblue', // 浅蓝色
		borderRadius: [10,10,0,0]
      },
    },
  ],
  // legend: {
  //   data: ['已修复', '应修复'],
  //   textStyle: {
  //     color: '#a8b2d1',
  //     fontSize: 14,
  //   },
  //   // 将图例放置在右上角
  //   right: '10%',
  //   top: '5%',
  //   itemWidth: 12,
  //   itemHeight: 8,
  //   itemGap: 10,
  // },
}

onMounted(() => {
  trendChart = echarts.init(document.getElementById('trendChart'), null, {
    locale: 'ZH',
  })
  trendChart.setOption(trendOption)

  barChart = echarts.init(document.getElementById('barChart'), null, {
    locale: 'ZH',
  })
  barChart.setOption(barOption)

  window.addEventListener('resize', () => {
    trendChart.resize()
    barChart.resize()
  })
})

onUnmounted(() => {
  window.removeEventListener('resize', () => {})
})
</script>

<style lang="less" scoped>
	.dash-d7{
		width: 100%;
		box-sizing: border-box;
		padding: 0 10px;
		.dash-d6{
			width: 49%;
			margin-right: 2%;
			&:nth-last-child(1){
				margin-right: 0;
			}
		}
	}

	.chnew-t5 {
	  height: 30px;
	  line-height: 30px;
	  font-size: 16px;
	  background: rgba(216, 228, 229, 0.3);
	  border-radius: 4px;
	  box-sizing: border-box;
	  color: white;
	.plan-m1{
	  width: 16px;
	  height: 16px;
	  transition: 0.5s;
	}
	  .chnew-t6 {
	    width: 3px;
	    height: 100%;
	    background: #3CFF00;
	    border-radius: 2px;
	    margin-right: 5px;
	  }
	}
	.dash-out{
	background-image: url('../../../assets/images/kuangimg/you.png');
	background-repeat: no-repeat;
	background-size: 100% 100%;
	 pointer-events: all;
	 .dash-d5{
		 // background-color: pink;
	 }
	 .dash-d1{
		 background-image: url('../../../assets/images/kuangimg/fukenlv.png');
		 background-repeat: no-repeat;
		 background-size: 90% 100%;
		 background-position: center;
		 height: 170px;
		 margin-top: 10px;
		 margin-bottom: 10px;
		 .dash-d2{
			 font-size: 29px;
			 color: #3AF6EB;
		 }
			.dash-d3{
			 font-size: 16px;
			 color: #3AF6EB;
		 }
			.dash-d4{
			 font-size: 16px;
			 color: white;
		 }
	 }
	.dash-d{
		text-align: center;
		line-height: 30px;
		font-size: 25px;
		width: 100%;
		height: 30px;
		margin-top: 7px;
		background-image: url('../../../assets/images/kuangimg/bt.png');
		background-repeat: no-repeat;
		background-position: left bottom 5px; /* CSS3: 右对齐偏移10%，顶部偏移50px */
		span{
			font-family: "PangMen";
			background: linear-gradient(180deg, #fff 30%, #4cdff6 100%);
			-webkit-background-clip: text;
			-webkit-text-fill-color: transparent;
			text-shadow: 0 0 15px rgba(76, 223, 246, 0.3);
			transition: all 0.3s ease;
		}
	}
	}
.chart {
  margin-top: 20px;
  flex: 1;
  .dashboard {
    display: flex;
    justify-content: center;
  }

  .chart-container {
    flex: 1;
    // background: rgba(16, 42, 67, 0.8);
    border: 1px solid rgba(76, 223, 246, 0.2);
    border-radius: 6px;
    padding: 12px;
    color: #fff;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: 0 0 10px rgba(0, 168, 255, 0.1);
  }
  .title-chart {
    width: 100%;
    height: 50px;
    line-height: 50px;
    color: #508b91;
    font-size: 20px;
    // font-family: PangMen;
    font-weight: 600;
    text-align: center;
  }
  #trendChart {
    flex: 1;
    padding: 0 10px;
    box-sizing: border-box;
    width: 100%;
    min-height: 180px; /* 设置一个最小高度保证可读性 */
  }

  #barChart {
    flex: 1;
    padding: 0 10px;
    box-sizing: border-box;
    width: 100%;
    min-height: 180px;
  }

  // .chart-container {
  //   height: 700px; /* 或者给外层容器一个明确的高度 */
  //   display: flex;
  //   flex-direction: column;
  // }
}
</style>
