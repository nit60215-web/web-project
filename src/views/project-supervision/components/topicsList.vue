<template>
  <chart-card-layout class="chart" title="子工程列表" >
    <template #extra v-if="props.showCloseBtn">
      <el-button type="primary" size="small" @click="closeTopicsList" ><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <template v-if="props.childTopics.detail">
      <div class="plan-div" >
        <template v-for="(item, index) in props.childTopics.detail.subTopicList">
          <template v-if="!currentIndicator||(currentIndicator&&subTopicList.indexOf(item.subTopicId)>-1)">
            <div>
              <div>{{ item.subTopicName }}</div>
              <div v-if="item.indicatorList && item.indicatorList.length > 0" >
                <div v-for="indicator in item.indicatorList" :key="indicator.indexId" class="indicator">
                  <el-icon size="17"><StarFilled /></el-icon>
                  <span>{{ indicator.indexNotes }}</span>
                </div>
              </div>
              <div v-else style="padding-left: 20px;">
                <div class="indicator">
                  <span>暂无指标</span>
                </div>
              </div>
              <div class="child-title">
                <img src="../../../assets/images/kuangimg/time.png">
                <div>建设开始时间：<span>{{ item.subTopicBegin }}</span></div>
              </div>
              <div class="child-title">
                <img src="../../../assets/images/kuangimg/time.png">
                <div>建设结束时间：<span>{{ item.subTopicEnd }}</span></div>
              </div>
              <div class="child-title">
                <img src="../../../assets/images/kuangimg/mj.png">
                <div>面积：<span class="green">{{ item.subTopicArea }}公顷</span></div>
              </div>
            </div>
          </template>

        </template>
      </div>

    </template>

  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import { SetUp, StarFilled,  Operation, CircleCheck } from '@element-plus/icons-vue'
import { getSubProjectMonitoringIndicators } from '@/api/project-supervision'
import ChartCardLayout from "@/components/ChartCardLayoutBg.vue";
// 父组件传值
const props = defineProps({
  currentIndicator: {
    type: Object,
    required: false,
    default: null
  },
  childTopics: {
    type: Object,
    required: true,
    default: {}
  },
  showCloseBtn: {
    required: true,
    type: Boolean,
  }
});
const emit = defineEmits(['closeTopics', 'viewDetail']);
const planList = ref([
  {id: 1, topicName:'精准靠帮开采课题', date:'2017-08-19', color: '#F56C6C', position:[[111.280014,39.757341,1187.4],[111.291859,39.7558,1127.5],[111.296314,39.75322,1181.6],[111.293168,39.751629,1163.3],[111.277702,39.754654,1168.3],[111.280014,39.757341,1187.4]]},
  {id: 2, topicName:'粉尘控制课题', date:'2017-08-19', color: '#409EFF', position:[[111.286674,39.750817,1204.1],[111.282746,39.746153,1166.5],[111.274411,39.741035,1117.3],[111.281629,39.737617,1140.6],[111.289273,39.741599,1146.6],[111.292709,39.749584,1177.3],[111.286674,39.750817,1204.1]]},
  {id: 3, topicName:'节地保土开采课题', date:'2017-08-19', color: '#67C23A', position:[[111.294633,39.744275,1182.6],[111.309207,39.739227,1191.7],[111.309315,39.731549,1153.7],[111.298677,39.73017,1042.5],[111.284609,39.735661,1091.6],[111.291965,39.73856,1138.7],[111.294633,39.744275,1182.6]]},
  {id: 4, topicName:'煤矿塌陷区修复课题', date:'2017-08-19', color: '#67C23A', position:[[111.214143,39.754343,1100.6],[111.204387,39.751694,1156.9],[111.203157,39.742879,1125.5],[111.210321,39.734869,1124.4],[111.209603,39.73349,1132.9],[111.214835,39.728846,1095.3],[111.224276,39.731442,1123.2],[111.230158,39.742883,1097.2],[111.222737,39.746932,1106.6],[111.22346,39.748249,1092.9],[111.221017,39.749369,1107.2],[111.22032,39.748462,1111.1],[111.218923,39.749247,1107.3],[111.219332,39.751048,1096.4],[111.216785,39.751343,1096.5],[111.218102,39.752811,1118.8],[111.214143,39.754343,1100.6]]},
  {id: 5, topicName:'爆破震动分析课题', date:'2017-08-19', color: '#E6A23C', position:[[111.266891,39.723126,1048.9],[111.262493,39.720198,1060.6],[111.266845,39.717021,1096.8],[111.274504,39.714848,1091.9],[111.276084,39.720009,1073.6],[111.266891,39.723126,1048.9]]},
])
//需要显示的子工程（与之前相比加了只显示点击的指标关联的子项目）
const subTopicList = ref([])
onMounted(()=>{
  // console.log("进来了===",props.childTopics.detail)
  if (props.childTopics.detail) {
    props.childTopics.detail.subTopicList.forEach(item=>{
      item.indicatorList = []
      getSubProjectMonitoringIndicators(item.subTopicId).then(res=>{
        if (res.code == 200) {
          item.indicatorList = res.data
        }
      })
    })
  }
})

watch(() => props.childTopics, () => {
    if (props.childTopics.detail) {
      props.childTopics.detail.subTopicList.forEach(item=>{
        item.indicatorList = []
        getSubProjectMonitoringIndicators(item.subTopicId).then(res=>{
          if (res.code == 200) {
            item.indicatorList = res.data
          }
        })
      })
    }
  }
)
watch(() => props.currentIndicator, () => {
    if (props.currentIndicator) {
      subTopicList.value = props.currentIndicator.subTopics.map(item=>item.subTopicId)
    }else{
      subTopicList.value = []
    }
  }
)

// 格式化指标文本，突出显示数值要求（与 projectOverview.vue 保持一致）
function formatIndicatorText(text) {
  if (!text) return ''
  // 匹配数值模式：百分比、度数、小数、单位等
  // 例如: 4°、50%、1.0%、2.5m/s、1.35g/cm³、30%、10%
  const pattern = /(\d+\.?\d*[°%]|[\d\.]+\s?[a-zA-Z\/³]+)/g
  return text.replace(pattern, '<span class="highlight-value">$1</span>')
}

// 初始化课题列表
function getTopicsList() {
  emit('initLoadTopics',planList.value)
}

// 点击详情
function viewDetailClick(topic) {
  emit('viewDetail',topic)
}

function closeTopicsList() {
  emit('closeTopics',props.childTopics.detail)
}

defineExpose({ getTopicsList })
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  height: 100%;
  .plan-div {
    height: calc(100% - 40px);
    margin-top: 10px;
    overflow: auto;
    >div {
      margin: 0px 6px 10px 5px;
      border-radius: 2px;
      color: #fff;
      padding: 15px 18px;
      box-sizing: border-box;
      background-image: url("/src/assets/images/kuangimg/sub_k.png");
      background-size: 100% 100%;
      >div:nth-child(1){
        font-size: 20px;
        font-family: 'PangMen';
        margin-bottom: 5px;
        display: flex;
        align-items: center;
        >div:nth-child(2) {
          margin-left: 3px;
        }
      }
      .child-title {
        box-sizing: border-box;
        color: #fff;
        font-size: 15px;
        margin-bottom: 8px;
        display: flex;
        align-items: center;
        img{
          width: 15px;
          height:15px;
        }
        >div:nth-child(2) {
          margin-left: 6px;
          >span {
            color: #fff;
          }
          .green{
            color:#00e5d0
          }
        }
      }
      .indicator {
        display: flex;
        align-items: center;
        color: #069c8e;
        font-size: 15px;
        line-height: 20px;
        height: 20px;
        box-sizing: border-box;
        margin-bottom: 8px;
        > .el-icon {
          margin-right: 4px;
          color: orange;
          flex-shrink: 0;
        }
        > span {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
  }
  .btn-div {
    width: 100%;
    margin: 20px 0px 20px 0px;
    display: flex;
    align-items: center;
    justify-content: center;
    >div {
      width: 250px;
      height: 50px;
      font-size: 22px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 50px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
      background-size: 100% 100%;
      cursor: pointer;
    }
    >div:active {
      scale: 0.9;
    }
  }
}
</style>
  