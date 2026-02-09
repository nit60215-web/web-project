<template>
  <div class="area-dout">
    <div class="flex-hl">
      <div class="area-d1 flex-cc" v-for="(item, i) in statData">
        <img class="area-d2" :src="i == 0?boli:i == 1?caijue:i == 2?paitu:xiufu" alt="">
        <div class="area-d3">
          <div class="area-d4 w100">{{item.label}}</div>
          <div class="area-d5 w100">{{item.value}}hm²</div>
        </div>
      </div>
    </div>
	<div class="flex-hl">
		<div class="area-d6 flex-sc">
			<div class="area-d7">万吨挖损面积</div>
			<div><span class="area-d8">XXX</span><span class="area-d9">hm²</span></div>
		</div>
		<div class="area-d6 flex-sc">
			<div class="area-d7">万吨挖损面积</div>
			<div><span class="area-d8">XXX</span><span class="area-d9">hm²</span></div>
		</div>
	</div>
  </div>
<!--  <chart-card-layout class="chart" title="区域面积统计">-->
<!--    <div class="key-div">-->
<!--      <div class="static-block" v-for="(item, i) in statData" :key="i">-->
<!--        <div class="corner-top-left"></div>-->
<!--        <div class="corner-bottom-right"></div>-->
<!--        <div class="bg-animation"></div>-->
<!--        <div class="info-div">-->
<!--          <div class="top">-->
<!--            <div class="title">{{ item.label }}</div>-->
<!--            &lt;!&ndash; <div class="real-time">实时</div> &ndash;&gt;-->
<!--          </div>-->
<!--          <div class="info">-->
<!--            <div class="value">{{ item.value }}</div>-->
<!--            <div class="unit">{{ item.unit }}</div>-->
<!--          </div>-->
<!--        </div>-->
<!--        &lt;!&ndash; <div class="trend">-->
<!--          <el-icon><Top /></el-icon>-->
<!--          <div>{{ item.trend }}%</div>-->
<!--          <div>较上月</div>-->
<!--        </div> &ndash;&gt;-->
<!--      </div>-->
<!--    </div>-->
<!--    <div class="areas">-->
<!--      <div class="area-block">-->
<!--        <div class="title">万吨挖损面积</div>-->
<!--        <div class="value">-->
<!--          <span class="number">200</span>-->
<!--          <span class="unit">hm²</span>-->
<!--        </div>-->
<!--      </div>-->
<!--      <div class="area-block">-->
<!--        <div class="title">万吨压占面积</div>-->
<!--        <div class="value">-->
<!--          <span class="number">200</span>-->
<!--          <span class="unit">hm²</span>-->
<!--        </div>-->
<!--      </div>-->
<!--    </div>-->
<!--  </chart-card-layout>-->
</template>

<script setup>
import { watch, reactive,computed, ref, onMounted, onUnmounted } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayout.vue'
const boli = computed(() => {
  return new URL('../../../assets/images/kuangimg/boli.png', import.meta.url).href;
});
const caijue = computed(() => {
  return new URL('../../../assets/images/kuangimg/caijue.png', import.meta.url).href;
});
const paitu = computed(() => {
  return new URL('../../../assets/images/kuangimg/paitu.png', import.meta.url).href;
});
const xiufu = computed(() => {
  return new URL('../../../assets/images/kuangimg/xiufu.png', import.meta.url).href;
});
const props = defineProps({
  areaList: {
    required: true,
    type: Object,
  },

})
const statData = ref([
  {
    label: '剥离区',
    value: props.areaList[0].toFixed(2),
    unit: 'hm²',
    trend: 2.3,
  },
  {
    label: '采煤区',
    value: props.areaList[1].toFixed(2),
    unit: 'hm²',
    trend: 1.9,
  },
  {
    label: '排土区',
    value: props.areaList[2].toFixed(2),
    unit: 'hm²',
    trend: 1.1,
  },
  {
    label: '修复区',
    value: props.areaList[3].toFixed(2),
    unit: 'hm²',
    trend: 0.8,
  },
])
// watch(props.areaList, () => {
//   alert(1)
//  statData.value[0].value = props.areaList[0]
//  statData.value[1].value = props.areaList[1]
//  statData.value[2].value = props.areaList[2]
//  statData.value[3].value = props.areaList[3]
// })
</script>

<style lang="less" scoped>
.area-dout{
  box-sizing: border-box;
  padding: 7px;
    pointer-events: all;
.area-d6{
	width: 49%;
	margin-right: 2%;
	height: 90px;
	background-image: url("../../../assets/images/kuangimg/22.png");
	background-repeat: no-repeat;
	background-size: 100% 100%;
	margin-top: 7px;
	&:nth-of-type(2n){
	  margin-right: 0px;
	}
	.area-d7{
		font-size: 16px;
		color: white;
		margin-bottom: 7px;
	}
	.area-d8{
		font-size: 20px;
		color: #3AF6EB;
	}
	.area-d9{
		font-size: 16px;
		color: #3AF6EB;
	}
}
  .area-d1{
    width: 49%;
    margin-right: 2%;
    height: 90px;
    background-image: url("../../../assets/images/kuangimg/11.png");
    background-repeat: no-repeat;
    background-size: 100% 100%;
	margin-bottom: 7px;
    &:nth-of-type(2n){
      margin-right: 0px;
    }
    .area-d2{
      width: 50px;
      height: 50px;
      border-radius: 50%;
      margin-right: 10px;
    }
    .area-d3{
      width: 50%;
      font-weight: 600;
      font-family: 'DIN';
      background: linear-gradient(180deg, #fff 30%, #4cdff6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      text-shadow: 0 0 15px rgba(76, 223, 246, 0.3);
      transition: all 0.3s ease;
      .area-d4{
        font-size: 18px;
		margin-bottom: 5px;
      }
      .area-d5{
        font-size: 15px;
      }
    }
  }
}
.chart {

  .key-div {
    margin-top: 10px;
    padding: 0px 5px;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 80px 80px;
    gap: 15px;

    .static-block {
      box-sizing: border-box;
      border-radius: 8px;
      color: #fff;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: linear-gradient(
        135deg,
        rgba(16, 42, 67, 0.8) 0%,
        rgba(30, 78, 124, 0.4) 100%
      );
      border: 1px solid rgba(76, 223, 246, 0.15);
      position: relative;
      overflow: hidden;
      transition: all 0.3s ease;

      .info-div {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
      }

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 0 20px rgba(76, 223, 246, 0.2);
        border-color: rgba(76, 223, 246, 0.3);

        .top .title {
          text-shadow: 0 0 15px rgba(76, 223, 246, 0.5);
        }

        .info .value {
          text-shadow: 0 0 20px rgba(76, 223, 246, 0.5);
        }
      }

      .corner-top-left {
        position: absolute;
        top: 0;
        left: 0;
        width: 20px;
        height: 20px;
        border-top: 2px solid rgba(76, 223, 246, 0.5);
        border-left: 2px solid rgba(76, 223, 246, 0.5);
      }

      .corner-bottom-right {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 20px;
        height: 20px;
        border-bottom: 2px solid rgba(76, 223, 246, 0.5);
        border-right: 2px solid rgba(76, 223, 246, 0.5);
      }

      .bg-animation {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: radial-gradient(
          circle at 50% 50%,
          rgba(76, 223, 246, 0.1) 0%,
          transparent 50%
        );
        opacity: 0;
        transition: opacity 0.3s;
      }

      &:hover .bg-animation {
        opacity: 1;
      }

      .top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: relative;
        z-index: 1;
        min-height: 32px;

        .title {
          font-size: 14px;
          font-weight: 500;
          background: linear-gradient(180deg, #fff 30%, #4cdff6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 10px rgba(76, 223, 246, 0.3);
          transition: all 0.3s ease;
        }

        .real-time {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 2px 8px;
          background: rgba(76, 223, 246, 0.1);
          border-radius: 20px;
          border: 1px solid rgba(76, 223, 246, 0.2);
          font-size: 12px;
          color: #4cdff6;

          &::before {
            content: '';
            height: 4px;
            width: 4px;
            border-radius: 50%;
            background: #4cdff6;
            box-shadow: 0 0 8px #4cdff6;
            animation: pulse 1.5s infinite;
          }
        }
      }

      .info {
        margin-top: 8px;
        display: flex;
        align-items: baseline;
        gap: 8px;
        position: relative;
        z-index: 1;
        min-height: 40px;

        .value {
          font-size: 20px;
          font-weight: 600;
          font-family: 'DIN';
          background: linear-gradient(180deg, #fff 30%, #4cdff6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 15px rgba(76, 223, 246, 0.3);
          transition: all 0.3s ease;
        }

        .unit {
          color: rgba(193, 203, 234, 0.8);
          font-size: 14px;
        }
      }

      .trend {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        position: relative;
        z-index: 1;
        padding: 3px 10px;
        background: rgba(112, 194, 72, 0.1);
        border-radius: 20px;
        border: 1px solid rgba(112, 194, 72, 0.2);
        font-size: 12px;
        min-height: 24px;

        .el-icon {
          font-size: 14px;
          color: #70c248;
          text-shadow: 0 0 4px rgba(112, 194, 72, 0.5);
        }

        div {
          color: #70c248;
          &:last-child {
            color: rgba(112, 194, 72, 0.7);
            margin-left: 4px;
          }
        }
      }
    }
  }

  .areas {
    display: grid;
    grid-template-columns: 1fr 1fr; /* 两列等分 */
    gap: 20px;
    margin-top: 10px;
    padding: 10px 8px;
    .area-block {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      width: 100%;
      // height: 60px;
      background: rgba(76, 223, 246, 0.1);
      border-radius: 4px;
      border: 1px solid rgba(76, 223, 246, 0.2);
      gap: 8px;
      .title,
      .value {
        font-size: 14px;
        font-weight: 500;
        background: linear-gradient(180deg, #fff 30%, #4cdff6 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        text-shadow: 0 0 10px rgba(76, 223, 246, 0.3);
        transition: all 0.3s ease;
      }

      .number {
        font-size: 20px;
        color: #4cdff6;
        margin-right: 4px;
      }
      .unit {
        color: rgba(193, 203, 234, 0.8);
        font-size: 14px;
      }
    }
  }

  @keyframes pulse {
    0% {
      transform: scale(0.95);
      box-shadow: 0 0 0 0 rgba(76, 223, 246, 0.7);
    }

    70% {
      transform: scale(1);
      box-shadow: 0 0 0 6px rgba(76, 223, 246, 0);
    }

    100% {
      transform: scale(0.95);
      box-shadow: 0 0 0 0 rgba(76, 223, 246, 0);
    }
  }
}
</style>
