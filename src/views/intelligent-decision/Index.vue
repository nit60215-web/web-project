<template>
  <div class="module">
    <div class="homepage-left" :class="[leftnum==1?'homepage-hot':'homepage-w0']">
      <!-- 生态退化面积 -->
      <DegradedArea v-if="leftnum == 1"></DegradedArea>
      <!-- 典型退化区域 -->
      <DegradedType v-if="leftnum == 1"></DegradedType>
      <img @click.stop="setleftnum(2)" class="set-left" :src="leftImage" alt="">
    </div>
    <div class="homepage-middle">
      <div class="top-btn-div">
        <template v-for="(btn, index) in topBtnList" :key="index">
          <div @click="topChangeBtn(btn.id)" :class="btn.show ? 'choiceBg' : 'bg'" class="btn">
            <div>{{ btn.name }}</div>
          </div>
        </template>

      </div>
      <!-- 退化详情 -->
      <DecisionProposal
        v-if="showModel == 1"
        ref="decisionProposalRef"
        @locationCamera="locationCamera"
        @selectOrEdit="selectOrEdit"
        @updateMore="updateMore"
        class="model-detail"
        @closeModel="closeModel"
      ></DecisionProposal>
      <measureMan v-if="showModel == 2" @closeModel="closeModel" class="model-detail-new"></measureMan>
      <!-- 治理措施 -->
       <Measures v-if="showModel == 7" :title="childTitle" @closeModel="closeModel" class="model-content1"></Measures>
      <!-- 单价管理 -->
      <PriceManagement v-if="showModel == 3" @closeModel="closeModel" class="model-content1"></PriceManagement>
      <!-- 智能决策方案编辑 -->
      <PlanEdit v-if="showModel == 4" @closeModel="closeModel" class="model-detail"></PlanEdit>
      <ConstructionCostModel v-if="showModel == 5" @toxiu="toxiu" @toprice="toprice" @closeModel="closeModel" class="model-detail"></ConstructionCostModel>
<!--      修复方案查看-->
      <PlanReport v-if="showModel == 6" @closeModel="closeModel" class="model-content"></PlanReport>
    </div>
    <div class="homepage-right" :class="[rightnum==1?'homepage-hot':'homepage-w0']">
      <img @click.stop="setrightnum(2)" class="set-right" :src="rightImage" alt="">
      <!-- 工程造价 -->
      <ConstructionCost v-if="rightnum == 1"></ConstructionCost>
      <!-- 历史修复方案 -->
      <HistoryPlan v-if="rightnum == 1" @selectPlan="topChangeBtn"></HistoryPlan>
    </div>
  </div>
</template>

<script setup>
// import * as mars3d from "mars3d";
// import * as Cesium from "mars3d-cesium";
import { ElDropdown, ElDropdownMenu, ElDropdownItem } from "element-plus";
import { onMounted, computed, ref,  onBeforeUnmount, onActivated, onDeactivated, nextTick} from "vue";
import { emitter } from "@/utils/events";
import { getPatchList } from '@/api/decision.js'
import mapUtil from './utils/map';
import repairData2 from '/src/assets/data/repaire2.json'

// 智能决策方案
import DecisionProposal from "./components/decisionProposal.vue";
// 生态退化面积
import DegradedArea from "./components/degradedArea.vue";
// 生态退化类型
import DegradedType from "./components/degradedType.vue";
// 工程造价
import ConstructionCost from "./components/constructionCost.vue";
// 工程造价
import ConstructionCostModel from "./components/constructionCostModel.vue";
// 措施库管理
import measureMan from "./components/measureMan.vue";
// 历史修复方案
import HistoryPlan from "./components/historyPlan.vue";
// 方案详情
import PlanDetails from "./components/planDetails.vue";
// 治理措施
import Measures from "./components/measures.vue";
// 方案编辑
import PlanEdit from "./components/planEdit.vue";
// 多方案编辑
import PlanEditMore from "./components/planEditMore.vue";
// 单价管理
import PriceManagement from "./components/priceManagement.vue";
// 修复方案
import PlanReport from "./components/planReport.vue";

let mapInstance, map3dUtil
// 监听地图是否加载完毕
emitter.once("mapOnload", (map) => {
  console.log("Index地球加载了")
  mapInstance = map;
  map3dUtil = new mapUtil(mapInstance)
  // 在这里初始化地球中的内容
  nextTick(() => {
    // planList.forEach((item) => {
    //   addDegenerationData(item)
    // })
    mapInstance.setCameraView({
      "lat":39.633711,
      "lng":111.19269,
      "alt":24360.5,
      "heading":25,
      "pitch":-63
    })
    loadBasic()

  })
});

onActivated(() => {
  console.log('组件被激活')
  if (mapInstance) {
    mapInstance.setCameraView({
      "lat":39.633711,
      "lng":111.19269,
      "alt":24360.5,
      "heading":25,
      "pitch":-63
    })
    loadBasic()

  }
})

onDeactivated(() => {
   // 在这里清除本页面地图中的的加载内容
  console.log('组件被停用')
  // 清除边界
  if (map3dUtil) {
    map3dUtil.clearBasicBoundaries()

  }
})
const emit = defineEmits(['closelist']);
const decisionProposalRef = ref(null);
const showModel = ref(0)//默认值0
const leftnum = ref(1)//1是展开的状态0是关闭
const rightnum = ref(1)
const isDetails = ref(0);
const currentRow = ref({});
const currentPlanList = ref([]);
const morePlanInfo = ref({
  num: 0,
  area: 0,
  locations: [],
  landUseTypes: [],
  hazardChecked: [],
  soilErosionChecked: [],
  damageChecked: [],
  degenerationChecked: [],
  grasslandData: [],
  woodlandData: []
})
const topBtnList = ref([
  { id: 1, name: '退化详情', value: 0, show: false },
  {
    id: 2,
    name: '措施库管理',
    value: 0,
    show: false,
    children:[
      {id: 6, childName: '边坡治理措施'},
      {id: 7, childName: '草地补种配置'},
      {id: 8, childName: '林地补种配置'}
    ]
  },
  { id: 3, name: '单价管理', value: 0, show: false },
  { id: 4, name: '方案定制', value: 0, show: false },
  { id: 5, name: '工程造价', value: 0, show: false },
])
const childTitle = ref('')
onMounted(()=>{
  // console.log("planList",planList)
  try {
    initPlan()
  } catch(e) {

  }
})
const loadBasic = ()=>{
  const colors = {
    '重度退化':'#ff4d4f',
    '中度退化':'#fa8c16',
    '轻度退化':'yellow'
  }
  for(let i=0;i<repairData2.features.length;i++){
    let item = repairData2.features[i]
    item.properties.color = colors[item.properties['退化等']]
    item.properties.id = i
    map3dUtil.addRepairBoundary(item)
  }
}
// 初始化斑块
function initPlan() {
  getPatchList().then(res=>{
    if (res.code == 200) {
      res.data.forEach(item=>{
        map3dUtil.addPlaque(item,callbackClick)
      })
    }
  })
}

// 加载退化斑块
function addDegenerationData(data) {
  map3dUtil.addPlaque(data,callbackClick)
}

// 回调函数
function callbackClick(data) {
  decisionProposalRef.value.setCurrent(data)
}

// 定位
function locationCamera(row) {
  map3dUtil.flyToTopic(row.fid)
}

// 查看或编辑
function selectOrEdit(value, row) {
  isDetails.value = value;
  currentRow.value = row;
  locationCamera(row)
}

// 多方案编辑
function updateMore(rows) {
  currentPlanList.value = rows;
  morePlanInfo.value.num = rows.length; // 斑块数量
  morePlanInfo.value.area = 0;
  morePlanInfo.value.locations = [];
  morePlanInfo.value.landUseTypes = [];
  morePlanInfo.value.hazardChecked = [1];
  morePlanInfo.value.soilErosionChecked = [];
  morePlanInfo.value.damageChecked = [];
  morePlanInfo.value.degenerationChecked = [];
  rows.forEach(row=>{
    morePlanInfo.value.area += row.area;
    if (!morePlanInfo.value.locations.includes(row.location)) {
      morePlanInfo.value.locations.push(row.location)
    }
    if (!morePlanInfo.value.landUseTypes.includes(row.landUseType)) {
      morePlanInfo.value.landUseTypes.push(row.landUseType)
    }
    if (row.grasslandData) {
      morePlanInfo.value.grasslandData = unionArrays(morePlanInfo.value.grasslandData, row.grasslandData);
    }
    if (row.woodlandData) {
      morePlanInfo.value.woodlandData = unionArrays(morePlanInfo.value.woodlandData, row.woodlandData);
    }
    // morePlanInfo.value.hazardChecked = unionArrays(morePlanInfo.value.hazardChecked, row.hazardChecked);
    morePlanInfo.value.soilErosionChecked = unionArrays(morePlanInfo.value.soilErosionChecked, row.soilErosionChecked);
    morePlanInfo.value.damageChecked = unionArrays(morePlanInfo.value.damageChecked, row.damageChecked);
    morePlanInfo.value.degenerationChecked = unionArrays(morePlanInfo.value.degenerationChecked, row.degenerationChecked);
  })
  console.log("asdasfdsf",morePlanInfo.value)
  isDetails.value = 3;
}

// 取数组并集
function unionArrays(...arrays) {
  return Array.from(new Set(arrays.flat()));
}
// 111

// Vite项目的动态路径
const rightImage = computed(() => {
  return rightnum.value == 1
      ? new URL('../../assets/images/right.png', import.meta.url).href
      : new URL('../../assets/images/left.png', import.meta.url).href;
});
const leftImage = computed(() => {
  return leftnum.value == 1
      ? new URL('../../assets/images/left.png', import.meta.url).href
      : new URL('../../assets/images/right.png', import.meta.url).href;
});
// 控制左侧列表显示
function setleftnum(val) {
  console.log('点击了',val)
    leftnum.value = leftnum.value == 0?1:0;
  emit('closelist',leftnum.value,rightnum.value)
}
// 控制右侧列表显示
function setrightnum(val) {
  console.log('点击了',val)
    rightnum.value = rightnum.value == 0?1:0;
  emit('closelist',leftnum.value,rightnum.value)
}
// 关闭右侧详情或编辑弹框
function closeView() {
  showModel.value = 0
  isDetails.value = 0;
  currentRow.value = {};
  map3dUtil.flyToReturn();
}

function handleSafetyCommand() {

}

function topChangeBtn(val) {
  console.log('val',val)
  showModel.value = val
}
function toprice(val) {
  showModel.value = 3
}
function toxiu(val) {
  showModel.value = 4
}

function topChildBtn(val) {
  console.log('val',val)
  showModel.value = 7
  childTitle.value = val.childName
}

// 弹窗
function bottomChangeBtn(val) {
  showModel.value = val
}

// 关闭弹窗
function closeModel() {
  showModel.value = 0
}
</script>

<style lang="less" scoped>
.homepage-hot{
  width: 380px;
  transition: 0.3s;
}
.homepage-w0{
  width: 1px;
  transition: 0.3s;
  .set-right{
    left: -25px !important;
  }
  .set-left{
    right: -25px !important;
  }
}
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px;
  overflow: hidden;
  .homepage-left {
    //width: 380px;
    height: 100%;
    display: flex;
    flex-direction: column;
    position: relative;
    .set-left{
      width: 30px;
      height: 70px;
      position: absolute;
      right: -33px;
      top: 0;
      bottom: 0;
      margin: auto;
      pointer-events: all;
      cursor: pointer;
    }
  }
  .homepage-middle {
    flex: 1;
    position: relative;
    .top-btn-div {
      position: absolute;
      top: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;

      .choiceBg {
        background-image: url('@/assets/images/bi/bg-btn1.png');
        background-size: 100% 100%;
        color: #04c47d;
      }

      .bg {
        background-image: url('@/assets/images/bi/bg-btn.png');
        background-size: 100% 100%;
        color: #fff;
      }

      .btn {
        width: 130px;
        height: 36px;
        line-height: 40px;
        margin: 0px 20px;
        font-family: PangMen;
        text-align: center;
        font-size: 20px;
        cursor: pointer;
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .btn:active {
        scale: 0.9;
      }
    }
    .bottom-btn-div {
      position: absolute;
      bottom: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;

      .choiceBg {
        background-image: url('@/assets/images/bi/bg-btn1.png');
        background-size: 100% 100%;
        color: #04c47d;
      }

      .bg {
        background-image: url('@/assets/images/bi/bg-btn.png');
        background-size: 100% 100%;
        color: #fff;
      }

      > div {
        width: 180px;
        height: 46px;
        line-height: 46px;
        margin: 0px 20px;
        font-family: PangMen;
        text-align: center;
        font-size: 20px;
        cursor: pointer;
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      > div:active {
        scale: 0.9;
      }
    }
    .model-detail {
      width: 380px;
      height: auto;
      position: absolute;
      left: 50%;
      top: 60px;
      transform: translate(-50%);
      border-radius: 4px;
    }
    .model-detail-new{
      width: max-content;
      height: auto;
      position: absolute;
      left: 50%;
      top: 60px;
      transform: translate(-50%);
      border-radius: 4px;
    }
    .model-content {
      width: 600px;
      height: 780px;
      position: absolute;
      left: 50%;
      top: 0px;
      transform: translate(-50%);
      border-radius: 4px;
    }
    .model-content1 {
      width: 370px;
      height: auto;
      position: absolute;
      left: 50%;
      top: 60px;
      transform: translate(-50%);
      border-radius: 4px;
    }
  }
  .homepage-right {
    //width: 380px;
    height: 100%;
    display: flex;
    flex-direction: column;
    position: relative;
    .set-right{
      width: 30px;
      height: 70px;
      position: absolute;
      left: -33px;
      top: 0;
      bottom: 0;
      margin: auto;
      pointer-events: all;
      cursor: pointer;
    }
  }
}
</style>
