<template>
  <CardLayout class="chart" title="退化详情">
    <template #extra>
      <el-button style="margin-top: 15px; margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',5)"><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <el-row :gutter="10">
      <el-col :span="12">
        <div class="content-div">
          <div class="query-div">
            <el-select class="mr5" v-model="queryParams.location" style="width: 84px" @change="filterPlan">
              <el-option v-for="item in localOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select class="mr5" v-model="queryParams.landUseType" style="width: 84px" @change="filterPlan">
              <el-option v-for="item in landOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select class="mr5" v-model="queryParams.ecologicalProblem" style="width: 110px" @change="filterPlan">
              <el-option v-for="item in problemOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-button type="primary" :icon="Search" @click="selectPatchList">查询</el-button>
          </div>
          <div class="plan-div">
            <el-table ref="singleTableRef" :data="planList" style="width: 100%" max-height="500px" highlight-current-row
              @current-change="handleCurrentChange">
              <el-table-column prop="FID" label="斑块编号" align="center"></el-table-column>
              <el-table-column prop="Degeneration" label="退化等级" align="center"></el-table-column>
              <el-table-column prop="Area" label="退化面积" align="center"></el-table-column>
              <el-table-column label="操作" align="center" width="90">
                <template #default="scope">
                  <el-button type="primary" :icon="View" size="small" circle @click="clickBtn(1, scope.row)" />
                </template>
              </el-table-column>
            </el-table>
            <div class="plan-num">
              共{{ planList.length }}块
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="topic-div">
          <div class="title-div">
            <el-icon size="14"><Document /></el-icon> 基本信息
          </div>
          <div class="topic-content topic-content-info">
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>板块编号：
              <span>{{ currentRow.FID }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>退化等级：
              <span>{{ currentRow.Degeneration }}</span>
<!--              <span v-if="currentRow.degradationLevel">{{ currentRow.degradationLevel == 0 ? '轻度退化' : currentRow.degradationLevel == 0 ? '中度退化' : '重度退化' }}</span>-->
<!--              <span v-else> &#45;&#45; </span>-->
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>地理位置：
              <span>{{ currentRow.Location}}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>修复方向：
              <span>{{ currentRow.LandUseType}}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>斑块面积：
              <span>{{ currentRow.Area }} ㎡</span>
            </div>
          </div>
          <div class="table-div">
            <el-table :data="currentRow.FID == 11?tableData1:currentRow.FID == 12?tableData2:currentRow.FID == 13?tableData3:currentRow.FID == 18?tableData4:currentRow.FID == 19?tableData5:tableData1" style="width: 100%" border>
              <el-table-column property="indicator" width="100" label="指标名称" align="center" />
              <el-table-column property="currentValue" label="现状值" align="center" />
              <el-table-column property="referenceValue" label="参考值" align="center" />
            </el-table>
          </div>
          <div class="title-div">
            <el-icon size="14"><Document /></el-icon> 斑块图像
          </div>
          <div class="topic-content">
            <el-empty style="margin-top: 20px;" description="暂无图片" :image-size="35" />
          </div>
        </div>
      </el-col>
    </el-row>
  </CardLayout>
</template>


<script setup>
import { Search, View, Edit, Bottom } from '@element-plus/icons-vue'
import { watch, reactive, ref, onMounted, onUnmounted, computed, getCurrentInstance, nextTick } from "vue";
// import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import CardLayout from '@/components/CardLayout.vue';
import { ElMessage } from "element-plus";
import * as echarts from 'echarts';
// import { planList } from '../utils/data.js';
import { getPatchList } from '@/api/decision.js'


const { proxy } = getCurrentInstance()
const emit = defineEmits(['locationCamera', 'selectOrEdit', 'updateMore']);
const queryParams = ref({
  location: 'all',
  landUseType: 'all',
  ecologicalProblem: 'all',
})
const localOptions = ref([
  { value: 'all', label: '全部' },
  { value: '平台', label: '平台' },
  { value: '边坡', label: '边坡' }
])
const landOptions = ref([
  { value: 'all', label: '全部' },
  { value: '草地', label: '草地' },
  { value: '林地', label: '林地' }
])
const problemOptions = ref([
  { value: 'all', label: '全部' },
  { value: '地质灾害', label: '地质灾害', queryValue: '02,03,04' },
  { value: '水土流失', label: '水土流失', queryValue: '02,03,04' },
  { value: '植被退化', label: '植被退化', queryValue: '02,03,04' },
  { value: '土壤损伤', label: '土壤损伤', queryValue: '02,03,04' }
])
const planList = ref([
  {
    "FID": 0,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 3023.96,
    "SoilMoistureContent": 0.064,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.001,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 6.752,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 1,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 14675.8,
    "SoilMoistureContent": 0.112,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.004,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 7.647,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 2,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1557.22,
    "SoilMoistureContent": 0.098,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.004,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 10.826,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 3,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 223.51,
    "SoilMoistureContent": 0.043,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.001,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": null,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 4,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 3959.82,
    "SoilMoistureContent": 0.087,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.003,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 2.522,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 5,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 9971.81,
    "SoilMoistureContent": 0.087,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.003,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 2.268,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 6,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 483.98,
    "SoilMoistureContent": 0.045,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.002,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 3.28,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 7,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 68139.9,
    "SoilMoistureContent": 0.308,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.003,
    "SOM_Ref": 0.003,
    "SoilBulkDensity": 12.111,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 8,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 170.13,
    "SoilMoistureContent": 0.06,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": null,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": null,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 9,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 3507.55,
    "SoilMoistureContent": 0.082,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.002,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 2.305,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 10,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 224.93,
    "SoilMoistureContent": 0.02,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.001,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": null,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 11,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 28601.8,
    "SoilMoistureContent": 0.106,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.003,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 2.263,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 12,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 5503.88,
    "SoilMoistureContent": 0.291,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.001,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 7.582,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 13,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 130.29,
    "SoilMoistureContent": 0.06,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": null,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 14,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 486.58,
    "SoilMoistureContent": 0.088,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.005,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 2.445,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 15,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 127.06,
    "SoilMoistureContent": 0.113,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": null,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 16,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 1625.58,
    "SoilMoistureContent": 0.103,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.004,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 5.308,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 17,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 2136.47,
    "SoilMoistureContent": 0.232,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.003,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 3.357,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 18,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 125.07,
    "SoilMoistureContent": 0.016,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.001,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": null,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 19,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 17866.6,
    "SoilMoistureContent": 0.104,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0.002,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 2.349,
    "SoilBulkDensity_Ref": null
  },
  {
    "FID": 20,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 1731.19,
    "SoilMoistureContent": 0.047,
    "SoilMoistureContent_Ref": 0.1,
    "SOM": 0,
    "SOM_Ref": 0.005,
    "SoilBulkDensity": 2.447,
    "SoilBulkDensity_Ref": null
  }
])

const singleTableRef = ref(null)
const currentRow = ref({})
currentRow.value = planList.value[0]
const multipleSelection = ref([])

const option = {
  tooltip: {
    trigger: 'item',
    formatter: '{a} <br/>{b} : {c} 万元'
  },
  backgroundColor: 'transparent',
  legend: {
    show: false,
  },
  series: [
    {
      name: '治理费用',
      type: 'pie',
      radius: '60%',
      data: [
        { value: 61.2, name: '地质灾害' },
        { value: 14.8, name: '水土流失' },
        { value: 38.1, name: '土壤损伤' },
        { value: 44.6, name: '植被退化' },
      ],
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 0
      },
      label: {
        show: true,
        formatter: '{b}\n{c}'
      },
      labelLine: {
        show: true
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }
  ]
};

const tableData1 = ref([
  {indicator: '土壤含水率', currentValue:0.64, referenceValue: 0.100, standard: '/'},
  {indicator: '土壤有机质', currentValue: 0.001, referenceValue: 0.003, standard: '《国家标准》'},
  {indicator: '土壤紧实度', currentValue: 6.752, referenceValue: '-', standard: '《国家标准》'}
])
const tableData2 = ref([
  {indicator: '土壤含水率', currentValue:0.112, referenceValue: 0.100, standard: '/'},
  {indicator: '土壤有机质', currentValue: 0.004, referenceValue: 0.003, standard: '《国家标准》'},
  {indicator: '土壤紧实度', currentValue: 7.647, referenceValue: '-', standard: '《国家标准》'}
])
const tableData3 = ref([
  {indicator: '土壤含水率', currentValue:0.98, referenceValue: 0.100, standard: '/'},
  {indicator: '土壤有机质', currentValue: 0.004, referenceValue: 0.003, standard: '《国家标准》'},
  {indicator: '土壤紧实度', currentValue: 10.826, referenceValue: '-', standard: '《国家标准》'}
])
const tableData4 = ref([
  {indicator: '土壤含水率', currentValue:0.043, referenceValue: 0.100, standard: '/'},
  {indicator: '土壤有机质', currentValue: 0.001, referenceValue: 0.003, standard: '《国家标准》'},
  {indicator: '土壤紧实度', currentValue: '-', referenceValue: '-', standard: '《国家标准》'}
])
const tableData5 = ref([
  {indicator: '土壤含水率', currentValue:0.87, referenceValue: 0.100, standard: '/'},
  {indicator: '土壤有机质', currentValue: 0.003, referenceValue: 0.003, standard: '《国家标准》'},
  {indicator: '土壤紧实度', currentValue: 2.522, referenceValue: '-', standard: '《国家标准》'}
])

// 修改监听弹窗
watch(multipleSelection, (newVal) => {
  console.log("改变了")
  editPlanMore()
});

onMounted(()=>{
  selectPatchList();
})

const sumArea = computed(() => {
  return multipleSelection.value.reduce((total, current) => {
    // 累加当前对象的 a 值到总和中
    return total + current.area;
  }, 0); // 初始值为 0
})

const sumCost = computed(() => {
  return multipleSelection.value.reduce((total, current) => {
    // 累加当前对象的 a 值到总和中
    return total + current.cost;
  }, 0).toFixed(2); // 初始值为 0
})

// 获取斑块列表（查询）
function selectPatchList() {
  return false
  const params = {
    location: queryParams.value.location == 'all' ? '' : queryParams.value.location,
    landUseType: queryParams.value.landUseType == 'all' ? '' : queryParams.value.landUseType,
    ecologicalProblem: queryParams.value.ecologicalProblem == 'all' ? '' : queryParams.value.ecologicalProblem,
  }
  planList.value = []
  getPatchList(params).then(res=>{
    if (res.code == 200) {
      console.log('res.data',res.data)
      planList.value = res.data
      if(res.data){
        currentRow.value = res.data[0]
      }
    }
  })
}

// 点击表格选中高亮（单选）
function handleCurrentChange(val) {
  currentRow.value = val
  emit('locationCamera', val)
}

// 多选
function handleSelectionChange(rows) {
  multipleSelection.value = rows
  nextTick(() => {
    loadCharts()
  })

}

// 点击外部图标选中高亮
function setCurrent(row) {
  singleTableRef.value.setCurrentRow(row)
}

// 点击查看或修改
function clickBtn(value, row) {
  console.log('sldjsklj', row)
  tableData.value[0].currentValue = row.slope
  tableData.value[1].currentValue = row.erosionGullyDensity
  tableData.value[2].currentValue = row.ndvi
  tableData.value[2].referenceValue = row.rndvi
  emit('selectOrEdit', value, row)
}

// 多方案编辑
function editPlanMore() {
  if (multipleSelection.value.length > 0) {
    emit('updateMore', multipleSelection.value)
  } else {
    ElMessage({
      message: '请先选择修复方案',
      type: 'warning',
    })
  }
}

function filterPlan() {
  selectPatchList();
}

onMounted(() => { })

function loadCharts() {
  let myChart = echarts.init(proxy.$refs['pieChartRef'], 'dark');
  myChart.setOption(option);
  window.addEventListener("resize", () => {
    myChart.resize();
  });
}

defineExpose({ setCurrent })
</script>

<style lang="less" scoped>
.chart {
  box-sizing: border-box;
  min-width: 800px;
  color: #fff;
  pointer-events: all;
  height: auto;
  .content-div {
    height: 600px;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    padding: 4px 4px;
     .query-div {
      margin-top: 5px;
      padding: 0px 7px;

      .mr5 {
        margin-right: 5px;
      }
    }

    .plan-div {
      margin-top: 10px;
      padding: 0px 7px;
      overflow: auto;
      // border: 1px solid orange;
      .plan-num {
        padding-top: 10px;
        text-align: right;
      }
    }
  }
  .topic-div {
    height: 100%;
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
      // width: 100%;
      padding: 10px;
      margin: 0px 10px;
      box-sizing: border-box;
      height: 160px;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      &.topic-content-info{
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
        >span {
          color: #fff;
          margin-left: 10px;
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
  .table-div {
    padding: 10px;
  }
}
:deep(.header) {
  background-position: left !important;
  background-size: contain !important;
}
</style>