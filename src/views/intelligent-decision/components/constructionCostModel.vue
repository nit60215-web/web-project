<template>
  <CardLayout class="chart" title="工程造价">
    <template #extra>
      <el-button style="margin-top: 15px; margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',1)"><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <el-row :gutter="10">
      <el-col :span="12">
        <div class="content-div">
          <div class="query-div">
            <el-select class="mr5" v-model="queryParams.location" style="width: 84px" @change="selectPatchList">
              <el-option v-for="item in localOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select class="mr5" v-model="queryParams.landUseType" style="width: 84px" @change="selectPatchList">
              <el-option v-for="item in landOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-select class="mr5" v-model="queryParams.problem" style="width: 120px" @change="selectPatchList">
              <el-option v-for="item in problemOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-button type="primary" :icon="Search" @click="selectPatchList">查询</el-button>
          </div>
          <div class="plan-div">
            <el-table ref="singleTableRef" :data="planList" style="width: 100%" min-height="123px" max-height="123px" highlight-current-row
              @current-change="handleCurrentChange" row-key="id">
              <el-table-column prop="FID" label="斑块编号" align="center"></el-table-column>
              <el-table-column prop="cost" label="退化等级" align="center">
                <template #default="scope">
                                <span>{{scope.row.Degeneration}}</span>
                </template>
              </el-table-column>
              <el-table-column prop="cost" label="退化面积" align="center">
                <template #default="scope">
                  <span>{{ scope.row.Area}}</span>
                </template>
              </el-table-column>
              <el-table-column prop="cost" label="治理费用" align="center">
                <template #default="scope">
                  <span>xxx</span>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center">
                <template #default="scope">
                  <img class="plan-t1" @click="clickBtn(scope.row)" src="../../../assets/images/kuangimg/edit.png" alt="">
<!--                  <el-button type="primary" @click="clickBtn(scope.row)" :icon="Edit" size="small" circle />-->
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="con-t1 flex-hlc">
            <div class="w50 con-t11">退化面积__m²</div>
            <div class="w50 con-t12">治理费用__万元</div>
          </div>
            <div class="works-ech">
              <div class="businessType"></div>
              <div id="minePiecon"></div>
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
              <el-icon size="16"><StarFilled /></el-icon>斑块编号：
              <span>{{ currentRow.FID }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>退化等级：
              <span>{{ currentRow.Degeneration}}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>地理位置：
              <span>{{ currentRow.Location }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>修复方向：
              <span>{{ currentRow.LandUseType }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>斑块面积：
              <span>{{ currentRow.Area }} ㎡</span>
            </div>
          </div>
          <div v-if="costList" style="box-sizing: border-box;">
<!--            border-->
<!--            <el-table :data="tableData" border show-summary :summary-method="getSummaries" style="width: 100%">-->
            <el-table border show-summary :summary-method="getSummaries" :data="currentRow.FID == 0?tableData1:currentRow.FID == 1?tableData2:currentRow.FID == 2?tableData3:currentRow.FID == 3?tableData4:currentRow.FID == 4?tableData5:tableData1" style="width: 100%">
              <el-table-column label="序号" align="center" width="60">
                <template #default="scope">
                  {{scope.$index+1}}
                </template>
              </el-table-column>
              <el-table-column align="center" prop="name" width="90" label="单项名称" />
              <el-table-column align="center" prop="amount1" label="单位" />
              <el-table-column align="center" prop="amount2" label="工程量" />
              <el-table-column align="center" prop="amount3" label="综合单价" />
              <el-table-column align="center" prop="amount4" label="合计" />
            </el-table>
          </div>
          <div class="con-t2 flex-cc">
            <div class="con-t3 cur" @click="toprice">单价管理</div>
            <div class="con-t4 cur" @click="toxiu">修复方案回溯</div>
          </div>
        </div>
      </el-col>
    </el-row>
    <!-- <div class="btn-div">
      <div @click="editPlanMore()">多方案编辑</div>
    </div> -->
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
import { getPatchList, getPlanByPatchId, selectPriceList } from '@/api/decision.js'
import { getProjectData } from '@/api/ai-intel.js'

const { proxy } = getCurrentInstance()
const emit = defineEmits(['locationCamera', 'selectOrEdit', 'updateMore']);

const queryParams = ref({
  location: 'all',
  landUseType: 'all',
  problem: 'all',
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
  { value: 'GeologicalLevel', label: '地质灾害', queryValue: '02,03,04' },
  { value: 'SoilErosionLevel', label: '水土流失', queryValue: '02,03,04' },
  { value: 'VegetationLevel', label: '植被退化', queryValue: '02,03,04' },
  { value: 'SoilDamageLevel', label: '土壤损伤', queryValue: '02,03,04' }
])
const tableData1 = ref([
  {
    id: '12987122',
    name: '浇水',
    amount1: 'm³',
    amount2: '2819.86',
    amount3: 'xxx',
    amount4: 'xxx',
  },  {
    id: '12987122',
    name: '施加有机肥',
    amount1: 'kg',
    amount2: '84.79',
    amount3: 'xxx',
    amount4: 'xxx',
  },  {
    id: '12987122',
    name: '填充侵蚀沟',
    amount1: 'm³',
    amount2: '-',
    amount3: 'xxx',
    amount4: 'xxx',
  },  {
    id: '12987122',
    name: '修建沙柳网格',
    amount1: 'm²',
    amount2: '150.65',
    amount3: 'xxx',
    amount4: 'xxx',
  }
])
const tableData2 = ref([
  {
    id: '12987122',
    name: '浇水',
    amount1: 'm³',
    amount2: '2193.53',
    amount3: 'xxx',
    amount4: 'xxx',
  }
])
const tableData3 = ref([
  {
    id: '12987122',
    name: '浇水',
    amount1: 'm³',
    amount2: '3655.86',
    amount3: 'xxx',
    amount4: 'xxx',
  }
])
const tableData4 = ref([])
const tableData5 = ref([
  {
    id: '12987122',
    name: '浇水',
    amount1: 'm³',
    amount2: '11117.81',
    amount3: 'xxx',
    amount4: 'xxx',
  },{
    id: '12987122',
    name: '施加有机肥',
    amount1: 'kg',
    amount2: '315.75',
    amount3: 'xxx',
    amount4: 'xxx',
  }
])
const loading = ref(false)
const planList = ref([
  {
    "FID": 0,
    "Degeneration": "重度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 150.65,
    "Lon": 111.245,
    "Lat": 39.7925,
    "ErosionGullyDensity": 0.2,
    "SoilMoistureContent": 0.057,
    "SOM": 0.002,
    "SoilBulkDensity": 2.346
  },
  {
    "FID": 1,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 679.23,
    "Lon": 111.244,
    "Lat": 39.7933,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.093,
    "SOM": 0.004,
    "SoilBulkDensity": null
  },
  {
    "FID": 2,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 361.61,
    "Lon": 111.244,
    "Lat": 39.7933,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.077,
    "SOM": 0.004,
    "SoilBulkDensity": null
  },
  {
    "FID": 3,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 497.98,
    "Lon": 111.219,
    "Lat": 39.7481,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.102,
    "SOM": 0.003,
    "SoilBulkDensity": 1.89
  },
  {
    "FID": 4,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 309.31,
    "Lon": 111.218,
    "Lat": 39.7495,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.017,
    "SOM": 0.001,
    "SoilBulkDensity": null
  },
  {
    "FID": 5,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 199.35,
    "Lon": 111.244,
    "Lat": 39.7945,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.06,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 6,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1090.81,
    "Lon": 111.244,
    "Lat": 39.7943,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.061,
    "SOM": 0.004,
    "SoilBulkDensity": 2.798
  },
  {
    "FID": 7,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1416.63,
    "Lon": 111.243,
    "Lat": 39.7941,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.115,
    "SOM": 0.005,
    "SoilBulkDensity": 2.692
  },
  {
    "FID": 8,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 97.9,
    "Lon": 111.293,
    "Lat": 39.7806,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.06,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 9,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 293.54,
    "Lon": 111.293,
    "Lat": 39.7805,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.02,
    "SOM": 0.004,
    "SoilBulkDensity": null
  },
  {
    "FID": 11,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 3023.96,
    "Lon": 111.219,
    "Lat": 39.7364,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.064,
    "SOM": 0.001,
    "SoilBulkDensity": 6.752
  },
  {
    "FID": 12,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 14675.8,
    "Lon": 111.219,
    "Lat": 39.7366,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.112,
    "SOM": 0.004,
    "SoilBulkDensity": 7.647
  },
  {
    "FID": 13,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1557.22,
    "Lon": 111.218,
    "Lat": 39.7411,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.098,
    "SOM": 0.004,
    "SoilBulkDensity": 10.826
  },
  {
    "FID": 14,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 196.62,
    "Lon": 111.244,
    "Lat": 39.794,
    "ErosionGullyDensity": 0.1,
    "SoilMoistureContent": 0.06,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 15,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 565.71,
    "Lon": 111.244,
    "Lat": 39.7936,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.082,
    "SOM": 0.002,
    "SoilBulkDensity": 2.177
  },
  {
    "FID": 16,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 366.29,
    "Lon": 111.214,
    "Lat": 39.748,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.095,
    "SOM": 0.003,
    "SoilBulkDensity": 1.89
  },
  {
    "FID": 17,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 3364.52,
    "Lon": 111.215,
    "Lat": 39.7444,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.206,
    "SOM": 0.003,
    "SoilBulkDensity": 3.149
  },
  {
    "FID": 18,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 223.51,
    "Lon": 111.244,
    "Lat": 39.7943,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.043,
    "SOM": 0.001,
    "SoilBulkDensity": null
  },
  {
    "FID": 19,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 3959.82,
    "Lon": 111.243,
    "Lat": 39.7938,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.087,
    "SOM": 0.003,
    "SoilBulkDensity": 2.522
  },
  {
    "FID": 21,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 9971.81,
    "Lon": 111.297,
    "Lat": 39.7891,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.087,
    "SOM": 0.003,
    "SoilBulkDensity": 2.268
  },
  {
    "FID": 22,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 483.98,
    "Lon": 111.218,
    "Lat": 39.7441,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.045,
    "SOM": 0.002,
    "SoilBulkDensity": 3.28
  },
  {
    "FID": 23,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 68139.9,
    "Lon": 111.213,
    "Lat": 39.7371,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.308,
    "SOM": 0.003,
    "SoilBulkDensity": 12.111
  },
  {
    "FID": 24,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 109.1,
    "Lon": 111.243,
    "Lat": 39.7934,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.013,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 26,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1176.42,
    "Lon": 111.298,
    "Lat": 39.7894,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.083,
    "SOM": 0.001,
    "SoilBulkDensity": 2.128
  },
  {
    "FID": 28,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 306.34,
    "Lon": 111.243,
    "Lat": 39.7934,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.042,
    "SOM": 0,
    "SoilBulkDensity": 2.036
  },
  {
    "FID": 30,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 519.15,
    "Lon": 111.214,
    "Lat": 39.7448,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.038,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 31,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 170.13,
    "Lon": 111.243,
    "Lat": 39.794,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.06,
    "SOM": null,
    "SoilBulkDensity": null
  },
  {
    "FID": 32,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 3507.55,
    "Lon": 111.243,
    "Lat": 39.794,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.082,
    "SOM": 0.002,
    "SoilBulkDensity": 2.305
  },
  {
    "FID": 33,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 224.93,
    "Lon": 111.298,
    "Lat": 39.79,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.02,
    "SOM": 0.001,
    "SoilBulkDensity": null
  },
  {
    "FID": 34,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 28601.8,
    "Lon": 111.297,
    "Lat": 39.7889,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.106,
    "SOM": 0.003,
    "SoilBulkDensity": 2.263
  },
  {
    "FID": 35,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 5503.88,
    "Lon": 111.212,
    "Lat": 39.7341,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.291,
    "SOM": 0.001,
    "SoilBulkDensity": 7.582
  },
  {
    "FID": 39,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 183.81,
    "Lon": 111.218,
    "Lat": 39.7369,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.017,
    "SOM": 0.001,
    "SoilBulkDensity": 2.816
  },
  {
    "FID": 40,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 117.68,
    "Lon": 111.216,
    "Lat": 39.7365,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.113,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 41,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 130.29,
    "Lon": 111.244,
    "Lat": 39.7938,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.06,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 42,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 486.58,
    "Lon": 111.243,
    "Lat": 39.7937,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.088,
    "SOM": 0.005,
    "SoilBulkDensity": 2.445
  },
  {
    "FID": 45,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 127.06,
    "Lon": 111.293,
    "Lat": 39.7803,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.113,
    "SOM": 0,
    "SoilBulkDensity": null
  },
  {
    "FID": 47,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 1625.58,
    "Lon": 111.219,
    "Lat": 39.7369,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.103,
    "SOM": 0.004,
    "SoilBulkDensity": 5.308
  },
  {
    "FID": 48,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 2136.47,
    "Lon": 111.216,
    "Lat": 39.7366,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.232,
    "SOM": 0.003,
    "SoilBulkDensity": 3.357
  },
  {
    "FID": 52,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 125.07,
    "Lon": 111.298,
    "Lat": 39.7901,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.016,
    "SOM": 0.001,
    "SoilBulkDensity": null
  },
  {
    "FID": 53,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 17866.6,
    "Lon": 111.297,
    "Lat": 39.7888,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.104,
    "SOM": 0.002,
    "SoilBulkDensity": 2.349
  },
  {
    "FID": 54,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 1731.19,
    "Lon": 111.213,
    "Lat": 39.7317,
    "ErosionGullyDensity": 0,
    "SoilMoistureContent": 0.047,
    "SOM": 0,
    "SoilBulkDensity": 2.447
  }
])
const singleTableRef = ref(null)
const currentRow = ref({})
currentRow.value = planList.value[0]
const multipleSelection = ref([])
const isPlan = ref(null)
const priceList = ref([])
const costList = ref([])
let myChart;
let option = {
  color: ['rgb(184, 130, 48)','rgb(160, 207, 255)','rgb(243, 209, 158)','#67C23A'],
  tooltip: {
    trigger: "item",
  },
  title: {
    show: true,
    left: "50%", //文字左边距离
    top: "26%", //文字上边距离
    text: "3988.31", //主标题(上边的文字)
    textStyle: {
      //主标题上边文字的样式
      fontFamily: "PangMen",
      color: "#0FF227",
      fontSize: 18,
      width: 100,
    },
    subtext: `工程造价(万元)`, //副标题(下边的文字)
    subtextStyle: {
      fontFamily: "PangMen",
      color: "#eef1fa",
      fontSize: 14,
    },
    textAlign: "center",
  },
  legend: {
    orient: "vertical",
    // top: "middle",
    bottom: "3%",
    icon: "circle",
    // align: "center",
    itemWidth: 10,
    itemGap: 20,
    textStyle: {
      //图例文字的样式
      color: "#eef1fa",
      fontSize: 13,
    },
    formatter: function (name) {
      let data = option.series[0].data; // dataMap 是包含每个图例名称对应值的对象
      let tarValue;
      for (let i = 0; i < data.length; i++) {
        if (data[i].name === name) {
          tarValue = data[i].value;
        }
      }
      return name + " : " + tarValue+'万元';
    }
  },
  series: [
    {
      name: "退化程度",
      type: "pie",
      radius: ["40%", "55%"],
      center: ["50%", "33%"],
      padAngle: 3,
      avoidLabelOverlap: false,
      labelLine: {
        show: false,
      },
      label: {
        normal: {
          show: false,
          position: "outside",
          fontSize: 10,
          color: "#eef1fa",
        },
      },
      data: [
        { value: 1760.58, name: "地质灾害治理" },
        { value: 467.15, name: "水土流失治理" },
        { value: 1173.72, name: "土壤损伤治理" },
        { value: 586.86, name: "植被退化治理" },
      ],
    },
  ],
};
const getSummaries=(param)=> {
  const { columns, data } = param;
  const sums = [];

  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '总计';
      return;
    }

    // 示例：对数值列求和
    if (column.property === 'amount3' || column.property === 'amount4') {
      const values = data.map(item => Number(item[column.property]));
      if (!values.every(value => isNaN(value))) {
        sums[index] = values.reduce((prev, curr) => {
          const value = Number(curr);
          if (!isNaN(value)) {
            return prev + curr;
          } else {
            return prev;
          }
        }, 0);
        // 格式化显示
        // sums[index] = sums[index].toFixed(2);
        sums[index] = 'xxx';
      } else {
        sums[index] = 'xxx';
      }
    } else {
      sums[index] = '';
    }
  });

  return sums; // 必须返回数组
}
// 修改监听弹窗
watch(multipleSelection, (newVal) => {
  console.log("改变了")
  editPlanMore()
});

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

onMounted(()=>{
  selectPatchList();
  getPriceList();
  getProjectData();

  setTimeout(() => {
    myChart = echarts.init(document.getElementById("minePiecon"), null, {
      locale: "ZH",
    });
    myChart.setOption(option, true);
    console.log('option',option)
  }, 1000);
})
// 工程造价模板查询所有参数接口
getProjectData({}).then(res => {
  console.log(6666,res)
})
// 获取单价列表
function getPriceList() {
  selectPriceList().then(res=>{
    if (res.code == 200) {
      priceList.value = res.data
    }
  })
}

// 获取斑块列表（查询）
function selectPatchList() {
  return false
  const params = {
    location: queryParams.value.location == 'all' ? '' : queryParams.value.location,
    landUseType: queryParams.value.landUseType == 'all' ? '' : queryParams.value.landUseType,
    ecologicalProblem: queryParams.value.ecologicalProblem == 'all' ? '' : queryParams.value.ecologicalProblem,
  }
  getPatchList(params).then(res=>{
    if (res.code == 200) {
      planList.value = res.data
    }
  })
}
const toprice=()=>{
emit('toprice',3)
}
const toxiu=()=>{
  emit('toxiu',3)
}
// 点击表格选中高亮（单选）
function handleCurrentChange(val) {
  currentRow.value = val
  clickBtn(val)
}

// 点击查看或修改
function clickBtn(row) {
  loading.value = true
  const params = {
    patchId: row.fid
  }
  getPlanByPatchId(params).then(res=>{
    console.log("ceshi===",res)
    if (res.code == 200) {
      isPlan.value = true
      // schemeId.value = res.data[0].schemeId
      const measures = res.data[0].repairScheme
      if (row.location == 1 && row.landUseType == 1) { // 平台草地
        setPtGrass(measures, row.area, res.data[0].schemeId);
      } else if (row.location == 1 && row.landUseType == 2) { // 平台林地
        setPtWood(measures, row.area, res.data[0].schemeId)
      } else if (row.location == 2 && row.landUseType == 1) { // 边坡草地
        setSlopeGrass(measures, row.area, res.data[0].schemeId)
      } else if (row.location == 2 && row.landUseType == 2) { // 边坡林地
        setSlopeWood(measures, row.area, res.data[0].schemeId)
      }
    } else if (res.code == 400) {
      isPlan.value = false
      // schemeId.value = null
      // resetMeasures()
    }
    loading.value = false
  })
  // emit('selectOrEdit', value, row)
}

// 设置平台草地
function setPtGrass(measures, areas, schemeId) {
  costList.value = []
  priceList.value.forEach(price=>{
    // 地质灾害
    if (price.itemName == '砌石护坡') {
      costList.value.push({
        schemeCostId: schemeId,
        schemeId: schemeId,
        itemName: price.itemName,
        category: price.category,
        unit: price.unit,
        unitPrice: price.unitPrice,
        area: areas,
        totalPrice: ((price.unitPrice*areas)/10000).toFixed(2)
      })
    }
    // 土壤损伤
    if (measures.damageChecked.length > 0) {
      measures.damageChecked.forEach(num=>{
        if (price.itemName == measures.damageCheckedPlan[num-1].label) {
          costList.value.push({
            schemeCostId: schemeId,
            schemeId: schemeId,
            itemName: price.itemName,
            category: price.category,
            unit: price.unit,
            unitPrice: price.unitPrice,
            area: areas,
            totalPrice: ((price.unitPrice*measures.damageCheckedPlan[num-1].num)/10000).toFixed(2)
          })
        }
      })
    }
    // 植被退化
    if (measures.grassChecked.length > 0 && measures.grassChecked.includes(1) &&  price.itemName == '草地松耙') {
      costList.value.push({
        schemeCostId: schemeId,
        schemeId: schemeId,
        itemName: price.itemName,
        category: price.category,
        unit: price.unit,
        unitPrice: price.unitPrice,
        area: areas,
        totalPrice: ((price.unitPrice*areas)/10000).toFixed(2)
      })
    }
    // 植被退化
    if (measures.grassChecked.length > 0 && measures.grassChecked.includes(2)) {
      measures.grasslandData.forEach(item=>{
        console.log("zoule",price.itemName,item.plantName)
        if (price.itemName.indexOf(item.plantName) > -1) {
          costList.value.push({
            schemeCostId: schemeId,
            schemeId: schemeId,
            itemName: price.itemName,
            category: price.category,
            unit: price.unit,
            unitPrice: price.unitPrice,
            area: areas,
            totalPrice: ((price.unitPrice*areas)/10000).toFixed(2)
          })
        }
      })
    }
  })
}

// 设置平台林地
function setPtWood(measures) {
  costList.value = []
}

// 设置边坡林地
function setSlopeGrass(measures) {
  costList.value = []
}

// 设置边坡林地
function setSlopeWood(measures) {
  costList.value = []
}

// 多选
function handleSelectionChange(rows) {
  multipleSelection.value = rows
  // nextTick(() => {
  //   loadCharts()
  // })

}

// 点击外部图标选中高亮
function setCurrent(row) {
  singleTableRef.value.setCurrentRow(row)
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


</script>

<style lang="less" scoped>
:deep(.el-table--default .cell){
  padding: 0 !important;
}
.plan-t1 {
  width: 22px;
  cursor: pointer;
  height: 22px;
}
.chart {
  box-sizing: border-box;
  min-width: 1000px;
  color: #fff;
  pointer-events: all;
  height: auto;
  .con-t2{
    width: 100%;
    height: 35px;
    margin-top: 7px;
    .con-t3{
      width: 35%;
      height: 35px;
      text-align: center;
      line-height: 40px;
      background-image: url("../../../assets/images/bi/bg-btn1.png");
      background-size: 100% 100%;
      background-repeat: no-repeat;
      font-size: 18px;
      font-family: "PangMen";
      margin-right: 5%;
    }
    .con-t4{
      width: 35%;
      height: 35px;
      text-align: center;
      line-height: 40px;
      background-image: url("../../../assets/images/bi/bg-btn1.png");
      background-size: 100% 100%;
      background-repeat: no-repeat;
      font-size: 18px;
      font-family: "PangMen";
    }
  }
  .content-div {
    height: 600px;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    padding:7px;
    .con-t1{
      height: 45px;
      line-height: 45px;
      width: 100%;
      margin-bottom: 7px;
      text-align: center;
      font-size: 16px;
      .con-t11{
        background: #1E5C83;
      }
      .con-t12{
        background: #106C63;
      }
    }
    .works-ech{
      background: linear-gradient(
          90deg,
          rgba(218, 240, 225, 0.08) 0%,
          rgba(222, 250, 255, 0.2) 99.75%
      );
      //margin: 0 0 7px 7px;
      flex: 1;
      //height: 300px;
      position: relative;
      .businessType {
        position: absolute;
        width: 130px;
        height: 130px;
        border-radius: 50%;
        top: 15%;
        left: 36.5%;
        background-image: radial-gradient(
            rgba(6, 162, 255, 0.1) 45%,
            rgba(0, 134, 255, 0.42) 65%,
            #000329 86%
        );
      }
      #minePiecon {
        width: 100%;
        height: 100%;
      }
    }
     .query-div {
      margin-top: 5px;
      .mr5 {
        margin-right: 5px;
      }
    }

    .plan-div {
      margin: 10px 0 0 0;
      overflow: auto;
      border-bottom: 1px solid rgba(108, 122, 133, 0.75);
    }
  }
  .pie-charts {
    height: 238px;
  }

  .chart-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0px 8px;
    color: #fff;
    .unit {
      color: rgb(233, 233, 235);
    }
  }

  .summary {
    box-sizing: border-box;
    color: #fff;
    padding: 4px 8px;
    font-size: 14px;
    display: flex;
    justify-content: flex-end;
    align-items: center;

    span {
      margin: 2px;
      color: var(--el-color-primary-light-5);
      font-weight: 600;
    }
  }

  .btn-div {
    width: 99%;
    padding: 10px 0px 15px 0px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-top: 1px solid #069c8e;

    >div {
      width: 150px;
      height: 30px;
      font-size: 20px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 30px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
      background-size: 100% 100%;
      cursor: pointer;
      // margin-right: 10px;
    }

    >div:active {
      scale: 0.9;
    }
  }
  .topic-div {
    height: 100%;
    overflow: auto;
    box-sizing: border-box;
    padding: 7px;
    .title-div {
      font-size: 18px;
      color: #d5dbdb;
      font-family: 'PangMen';
      height: 30px;
      line-height: 30px;
    }
    .topic-content {
      // width: 100%;
      padding: 10px;
      box-sizing: border-box;
      height: 160px;
      margin-bottom: 10px;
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