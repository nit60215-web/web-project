<template>
  <div class="module">
    <div class="homepage-left">
      <div class="menu-child-ren">
        <!-- 生态评价 -->
        <ErispEvaluate :menuItme="choiceMenuItme"></ErispEvaluate>
        <!-- 生态质量评价报告 -->
        <ErispEvaluateReport v-if="choiceIndex === 0"></ErispEvaluateReport>
        <!-- 时序分析 -->
        <timingAnalysis v-if="choiceIndex !== 0"></timingAnalysis>
      </div>
    </div>
    <div class="homepage-middle">
    </div>
    <div class="homepage-right">
      <Diagnosis></Diagnosis>
      <AreaAndLevel></AreaAndLevel>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { onMounted, computed, ref, defineEmits, onBeforeUnmount, onActivated, onDeactivated, watch } from "vue";
import { emitter } from "@/utils/events";
// 生态评价
import ErispEvaluate from "./components/erispEvaluate.vue";
// 生态质量评价报告
import ErispEvaluateReport from "./components/erispEvaluateReport.vue";
// 时序分析
import timingAnalysis from "./components/timingAnalysis.vue";
// 生态退化诊断
import Diagnosis from "./components/diagnosis.vue";
// 分区分级
import AreaAndLevel from "./components/areaAndLevel.vue";

const route = useRoute()
const choiceIndex = ref(0)
const choiceMenuItme = ref({name: '总体评价'})
const menuData = ref([
  {name: '总体评价'},
  {name: '生态系统评价'},
  {name: '水土保持评价'},
  {name: '土地资源评价'},
  {name: '地质环境评价'}
])
// 地图对象获取 proxy.$map3d.mapInstance
let mapInstance, map3dUtil;
// 监听地图是否加载完毕 mapOnload-当前页面路由name
emitter.once("mapOnload", (map) => {
  console.log("DataCube地球加载了")
  mapInstance = map;
  mapInstance.setCameraView({
    "lat":39.633711,
    "lng":111.19269,
    "alt":24360.5,
    "heading":25,
    "pitch":-63
  })
  // map3dUtil = new mapUtil(mapInstance);
  // 在这里初始化地球中的内容
})
 // 地图对象获取 proxy.$map3d.mapInstance
onActivated(() => {
  console.log("组件被激活");
  if (mapInstance) {
    mapInstance.setCameraView({
      "lat":39.633711,
      "lng":111.19269,
      "alt":24360.5,
      "heading":25,
      "pitch":-63
    })
  }
});

onDeactivated(() => {
   // 在这里清除本页面地图中的的加载内容
  console.log('组件被停用')
})

watch(route, (newRoute) => {
  console.log(newRoute.query)
})

onMounted(()=>{
  // console.log(route.query)

})

// 左侧菜单切换
function choiceMenu(menu, index) {
  choiceIndex.value = index
  choiceMenuItme.value = menu
}
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px 0px;
  .homepage-left {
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
        writing-mode: vertical-lr; /* 或者使用 vertical-lr */
        text-orientation: upright; /* 保持文本竖直方向 */
        font-family: PangMen;
        color: #C8C9CC;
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
      >div:nth-child(1) {
        background-image: url("@/assets/images/ecology/dqc.png");
      }
      >div:nth-child(2) {
        background-image: url("@/assets/images/ecology/swc.png");
      }
      >div:nth-child(3) {
        background-image: url("@/assets/images/ecology/stc.png");
      }
      >div:nth-child(4) {
        background-image: url("@/assets/images/ecology/trc.png");
      }
      >div:nth-child(5) {
        background-image: url("@/assets/images/ecology/mtc.png");
      }
      >div:nth-child(6) {
        background-image: url("@/assets/images/ecology/swdzc.png");
      }
      >div:nth-child(7) {
        background-image: url("@/assets/images/ecology/qtc.png");
      }

    }
    .menu-child-ren {
      height: 100%;
      width: 350px;
      // border: 1px solid orange;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      pointer-events: auto;
      .mtb10 {
        margin: 20px 0px;
      }
      .mtb5 {
        margin: 5px 0px;
      }
      .choice-child {
        color: #00d361;
        background-image: url("@/assets/images/bi/bg-btn1.png");
        background-size: 100% 100%;
      }
      .child {
        color: #C8C9CC;
      }
    }
  }
  .homepage-middle {
    flex: 1;
    position: relative;
    .bottom-change-div {
      position: absolute;
      bottom: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 120px;
      .photo-div {
        width: 86%;
        height: 120px;
        background-image: url("@/assets/images/ecology/bottomBg.png");
        background-size: 100% 100%;
        box-sizing: border-box;
        border-radius: 4px;
        border: 1px dashed #00d361;
        display: flex;
        align-items: center;
        overflow-x: auto;
        pointer-events: auto;
        .satellite-time {
          width: 200px;
          height: 100px;
          margin: 5px 10px;
          border: 2px solid #409eff;
          background-image: url('@/assets/images/bi/tif.png');
          background-size: 100% 100%;
          flex-shrink:0;
          cursor: pointer;
          >div {
            width: 100%;
            height: 30px;
            line-height: 30px;
          }
          >div:nth-child(1) {
            padding-left: 10px;
            box-sizing: border-box;
            font-weight: 600;
          }
          >div:nth-child(2) {
            text-align: center;
            font-weight: 600;
          }
          >div:nth-child(3) {
            text-align: center;
            white-space: nowrap; /* 不换行 */
            overflow: hidden; /* 隐藏超出的内容 */
            text-overflow: ellipsis; /* 用省略号表示被隐藏的部分 */
            padding: 0px 5px;
            box-sizing: border-box;
          }
        }
      }
    }
  }
  .homepage-right {
    width: 400px;
    height: 100%;
    display: flex;
    flex-direction: column;
  }
}
</style>
