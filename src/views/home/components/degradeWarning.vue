<template>
  <chart-card-layout class="chart" title="生态退化预警信息">
    <template #extra>
      <div class="date-type">
        <el-button type="primary" link @click.stop="clearData()">
          <el-icon><Delete /></el-icon><span>清除数据</span>
        </el-button>
      </div>
    </template>
    <div class="statistics">
      <div v-for="(item,index) in statisticsList" :key="index">
        <div>{{ item.name }}</div>
        <div>
          <img :src="item.iconUrl"  width="30px">
          <div>{{ item.num }}</div>
        </div>
      </div>
    </div>
    <div class="carwar">
      <div class="thead flexTable">
          <span>序号</span>
          <span>类型</span>
          <span>等级</span>
          <span>日期</span>
          <span>处置情况</span>
      </div>
      <div class="tbody">
          <div class="scrollAuto">
              <div v-for="(item,val) in list" :key="val" class="flexTable" @click="addPosition(item)">
                  <span>{{ val+1 }}</span>
                  <span>{{ item.riskType }}</span>
                  <span :style="{color:item.level==1?'#f56c6c':item.level==2?'orange':item.level==3?'yellow':'#409eff'}">{{ item.level+'级' }}</span>
                  <!-- <span style="text-indent: 0px;">
                    <div class="alarm-level" :style="{backgroundColor: colorList[item.alarmLevel-1].color}">
                      {{ colorList[item.alarmLevel-1].name }}
                    </div>
                  </span> -->
                  <span>{{ item.date }}</span>
                  <span :style="{color:item.status==0?'#f56c6c':'#67c23a'}" @click.stop="handleClick(item)">{{ item.status==0?'未处置':'已处置' }}</span>
              </div>
          </div>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      width="500px"
      class="dark-dialog"
      align-center
    >
      <template #header="{ close }">
        <div class="costom-header">
          <div>预警处置</div>
        </div>
      </template>
    <el-descriptions style="margin-top: 20px;">
      <el-descriptions-item label="风险名称:">{{ alarmInfo.riskName }}</el-descriptions-item>
      <el-descriptions-item label="风险类型:">{{ alarmInfo.riskType }}</el-descriptions-item>
      <el-descriptions-item label="风险等级:">
        <span :style="{color:alarmInfo.level==1?'#f56c6c':alarmInfo.level==2?'orange':alarmInfo.level==3?'yellow':'#409eff'}">
          {{ alarmInfo.level+'级' }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item label="风险面积:">{{ alarmInfo.area }}</el-descriptions-item>
      <el-descriptions-item label="发生日期:">{{ alarmInfo.date }}</el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="removeRisk">消 除</el-button>
      </span>
    </template>
    </el-dialog>
  </chart-card-layout>
</template>

<script setup>
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import { useScrollEle } from "@/components/common/scroll";
const { resetScroll } = useScrollEle('.miningSafetyBox2');
import {ref, onUnmounted, onMounted} from "vue";
import { ElMessage, ElMessageBox } from 'element-plus'
// 给父组件提供调用
const emit = defineEmits(['changeAlarm', 'clearAlarm']);
const statisticsList = ref([
  {name:'生态退化个数', num: 12, iconUrl:'/img/bi/finished.png'},
  {name:'待处置个数', num: 2, iconUrl:'/img/bi/incomplete.png'},
  {name:'已处置个数', num: 5, iconUrl:'/img/bi/ycz.png'},
])
const colorList = ref([
  {name: '优', value: 50, color: "#00ff01", level: 1},
  {name: '良', value: 100, color: "#ffff00", level: 2},
  {name: '轻度', value: 150, color: "#ff7e01", level: 3},
  {name: '中度', value: 200, color: "#ff0100", level: 4},
  {name: '重度', value: 250, color: "#9a004d", level: 5},
  {name: '严重', value: 300, color: "#7d0124", level: 6}
])
const list = ref([
  {id: 1, riskName: '风险1', area: 356, level: 2, date: '2024-12-12', status: 0, riskType:'地质灾害', position: [[[111.249628,39.760819,1226.9],[111.246429,39.759973,1216],[111.249565,39.757078,1230],[111.252149,39.758723,1239.5]]]},
  {id: 2, riskName: '风险2', area: 200, level: 3, date: '2024-12-12', status: 0, riskType:'水土流失', position: [[[111.253832,39.771381,1238.6],[111.248604,39.767233,1200.6],[111.253333,39.763707,1247.2],[111.25951,39.76866,1210.4]]]},
  {id: 3, riskName: '风险3', area: 204, level: 1, date: '2024-12-12', status: 0, riskType:'植被退化', position: [[[111.244346,39.775198,1263.3],[111.242308,39.772125,1243.6],[111.244905,39.770075,1243.7],[111.247857,39.772317,1275.7]]]},
  {id: 4, riskName: '风险4', area: 235, level: 4, date: '2024-12-12', status: 0, riskType:'土壤损伤', position: [[[111.233752,39.767616,1219.1],[111.229936,39.761407,1203],[111.232872,39.757022,1189.2],[111.239269,39.759546,1196]]]},
  {id: 5, riskName: '风险5', area: 211, level: 2, date: '2024-12-12', status: 1, riskType:'地质灾害', position: [[[111.213667,39.749471,1103],[111.209336,39.742212,1178.7],[111.21551,39.739713,1183.2],[111.219928,39.747139,1129]]]},
  {id: 6, riskName: '风险4', area: 235, level: 4, date: '2024-12-12', status: 0, riskType:'土壤损伤', position: [[[111.233752,39.767616,1219.1],[111.229936,39.761407,1203],[111.232872,39.757022,1189.2],[111.239269,39.759546,1196]]]},
  {id: 7, riskName: '风险5', area: 211, level: 2, date: '2024-12-12', status: 1, riskType:'地质灾害', position: [[[111.213667,39.749471,1103],[111.209336,39.742212,1178.7],[111.21551,39.739713,1183.2],[111.219928,39.747139,1129]]]}
])
const dialogVisible = ref(false)
const alarmInfo = ref({})
// 调用加载范围方法
function addPosition(info) {
  emit('changeAlarm',info)
}

// 显示预警信息
function handleClick(data) {
  alarmInfo.value = data
  dialogVisible.value = true;
}

// 消除风险
function removeRisk() {
  ElMessageBox.confirm(
    '确认要消除该风险?',
    '警告',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    if (alarmInfo.value) {
      list.value.forEach(item=>{
        if (alarmInfo.value.id == item.id) {
          item.status = 1
          emit('changeAlarm',item)
          dialogVisible.value = false;
          ElMessage({
            type: 'success',
            message: '风险消除成功！',
          })
        }
      })
    }
  }).catch(() => {
  })
}

// 清除数据
function clearData() {
  emit('clearAlarm')
}

</script>
<style lang="less" scoped>
.chart {
  margin-top: 10px;
  .statistics {
    display: flex;
    align-items: center;
    >div {
      width: 120px;
      height: 70px;
      background-image: url("@/assets/images/bi/bg-iot.png");
      background-size: 100% 100%;
      margin: 10px 3px 0px 3px;
      >div:nth-child(1) {
        margin-top: 5px;
        font-family: PangMen;
        color: #fff;
        text-align: center;
        font-size: 18px;
      }
      >div:nth-child(2) {
        display: flex;
        align-items: center;
        justify-content: center;
        margin-top: 5px;
        >div {
          font-family: PangMen;
          color: #a4ebf1;
          text-align: center;
          font-size: 22px;
          width: 50px;
        }
      }
    }
  }
  .carwar{
    height: 310px;
    font-size: 16px;
    font-weight: 400;
    padding:0 10px;
    .thead{
      width: 350px;
      height: 40px;
      line-height: 50px;
      color: rgba(213, 219, 219, 1);
      border-bottom: 1px solid rgba(74, 95, 112, 1);
      font-family: 'PangMen';
      font-size: 18px;
    }
    .tbody{
      height: 260px;
      overflow: auto;
      font-size: 14px;
      .scrollAuto{
        >div{
          width: 350px;
          height: 34px;
          line-height: 34px;
          opacity: 1;
          border-radius: 2px;
          color: rgba(237, 247, 255, 1);
          background: linear-gradient(90deg, rgba(218, 240, 225, 0.08) 0%, rgba(222, 250, 255, 0.2) 99.75%);
          margin-top:10px;
          >span:first-child{
            text-indent: 0px;
          }
        }
      }
    }
    .flexTable{
      display: flex;
      white-space: nowrap;
      cursor: pointer;
      .alarm-level {
        // text-align: center;
        width: 40px;
        height: 20px;
        line-height: 18px;
        color: "#fff";
        border-radius: 2px;
        margin-top: 8px;
        margin-left: 27px;
      }
      >span{
        flex:1;
        text-indent: 0px;
        overflow: hidden;
        text-overflow:ellipsis;
        white-space: nowrap;
      }
      >span:nth-child(1){
        max-width:40px;
        text-align: center;
      }
      >span:nth-child(2){
        text-align: center;
      }
      >span:nth-child(3){
        max-width:50px;
        text-align: center;
      }
      >span:nth-child(4){
        max-width:110px;
        text-align: center;
      }
      >span:nth-child(5){
        max-width:90px;
        text-align: center;
      }
    }
  }
}
</style>
