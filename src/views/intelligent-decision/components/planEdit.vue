<template>
  <CardLayout class="chart" title="方案定制">
    <template #extra>
      <el-button style="margin-top: 15px; margin-right: 2px;" class="save-btn" size="small" @click="$emit('closeModel')"
      >
        <el-icon>
          <TakeawayBox/>
        </el-icon>&nbsp; 保存
      </el-button
      >
      <el-button style="margin-top: 15px; margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel')"
      >
        <el-icon>
          <SwitchButton/>
        </el-icon>&nbsp; 关闭
      </el-button
      >
    </template>
    <el-row :gutter="10">
      <el-col :span="currentRow?12:24">
        <div class="content-query-div">
          <div class="query-div">
            <el-select class="mr5" v-model="queryParams.location" style="width: 84px" @change="filterPlan">
              <el-option v-for="item in localOptions" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
            <el-select class="mr5" v-model="queryParams.landUseType" style="width: 84px" @change="filterPlan">
              <el-option v-for="item in landOptions" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
            <el-select class="mr5" v-model="queryParams.problem" style="width: 120px" @change="filterPlan">
              <el-option v-for="item in problemOptions" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
            <el-button type="primary" :icon="Search" @click="selectPatchList">查询</el-button>
          </div>
          <div class="plan-div">
            <el-table ref="singleTableRef" :data="planList" style="width: 100%" max-height="520px" highlight-current-row
                      @current-change="handleCurrentChange" row-key="id">
              <el-table-column property="cost" label="斑块编号" align="center">
                <template #default="scope">
                  <span>{{ scope.row.FID }}</span>
                </template>
              </el-table-column>
              <el-table-column property="degradationLevel" label="退化等级" align="center">
                <template #default="scope">
                  <span>{{
                      scope.row.Degeneration
                    }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="Area" label="面积(㎡)" align="center"/>
              <el-table-column label="操作" align="center" width="90">
                <template #default="scope">
                  <img class="plan-t1" src="../../../assets/images/kuangimg/edit.png" alt="">
                </template>
              </el-table-column>
            </el-table>
<!--            <div class="plan-num flex-cc">-->
<!--&lt;!&ndash;              共{{ planList.length }}块&ndash;&gt;-->
<!--              <div @click="editinfo(2)" class="plan-t5">批量编辑</div>-->
<!--            </div>-->
          </div>
        </div>
      </el-col>
      <el-col :span="12" v-if="currentRow" v-loading="loading">
        <div class="topic-div" v-if="editnum == 1">
          <div class="title-div">
            <el-icon size="14">
              <Document/>
            </el-icon>
            基本信息
          </div>
          <div class="topic-content topic-content-info">
            <!-- <el-empty description="暂无数据" :image-size="35" /> -->
            <div class="indicator">
              <el-icon size="16">
                <StarFilled/>
              </el-icon>
              斑块编号：
              <span>{{ currentRow.FID }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16">
                <StarFilled/>
              </el-icon>
              退化等级：
              <span>{{currentRow.Degeneration}}</span>
<!--              <span v-if="currentRow.degradationLevel">{{-->
<!--                  currentRow.degradationLevel == 0 ? '轻度退化' : currentRow.degradationLevel == 0 ? '中度退化' : '重度退化'-->
<!--                }}</span>-->
<!--              <span v-else> &#45;&#45; </span>-->
            </div>
            <div class="indicator">
              <el-icon size="16">
                <StarFilled/>
              </el-icon>
              地理位置：
              <span>{{currentRow.Location}}</span>
            </div>
            <div class="indicator">
              <el-icon size="16">
                <StarFilled/>
              </el-icon>
              修复方向：
              <span>{{ currentRow.LandUseType }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16">
                <StarFilled/>
              </el-icon>
              斑块面积：
              <span>{{ currentRow.Area }} ㎡</span>
            </div>
          </div>
          <!--          可以循环****************s-->
<!--          <div class="chnew-t5 flex-hls" @click="addname(1)">-->
<!--            <div class="chnew-t51 flex-hlc">-->
<!--              <div class="chnew-t6"></div>-->
<!--              <span class="chnew-t7">地质灾害治理措施</span>-->
<!--            </div>-->
<!--            <img class="plan-m1" :src="acnamelist.includes(1)?bom:left" alt="">-->
<!--          </div>-->
<!--          <div class="w100 plan-t2" :style="{height:acnamelist.includes(1)?'max-content':0}">-->
<!--            <div class="flex-hlc plan-t3">-->
<!--              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">-->
<!--              <span>清除危石</span>-->
<!--            </div>-->
<!--            <div class="flex-hlc plan-t3">-->
<!--              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">-->
<!--              <el-select v-model="value" placeholder="Select" style="width: 180px">-->
<!--                <el-option-->
<!--                    v-for="item in options"-->
<!--                    :key="item.value"-->
<!--                    :label="item.label"-->
<!--                    :value="item.value"-->
<!--                />-->
<!--              </el-select>-->
<!--            </div>-->
<!--          </div>-->
        <template v-if="currentRow.FID == 0 || currentRow.FID == 1 || currentRow.FID == 2 || currentRow.FID == 3 || currentRow.FID == 4">
          <div class="chnew-t5 flex-hls" @click="addname(3)">
            <div class="chnew-t51 flex-hlc">
              <div class="chnew-t6"></div>
              <span class="chnew-t7">土壤损伤治理</span>
            </div>
            <img class="plan-m1" :src="acnamelist.includes(3)?bom:left" alt="">
          </div>
          <div class="w100 plan-t2" :style="{height:acnamelist.includes(3)?'max-content':0}">
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>灌溉</span>
            </div>
            <div class="flex-hlc plan-t3" v-if="currentRow.FID == 0 || currentRow.FID == 3 || currentRow.FID == 4">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>施加有机肥</span>
            </div>
          </div>
        </template>
          <template v-if="currentRow.FID == 0">
            <div class="chnew-t5 flex-hls" @click="addname(2)">
              <div class="chnew-t51 flex-hlc">
                <div class="chnew-t6"></div>
                <span class="chnew-t7">水土流失治理</span>
              </div>
              <img class="plan-m1" :src="acnamelist.includes(2)?bom:left" alt="">
            </div>
            <div class="w100 plan-t2" :style="{height:acnamelist.includes(2)?'max-content':0}">
              <div class="flex-hlc plan-t3">
                <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
                <span>填充侵蚀沟</span>
              </div>
              <div class="flex-hlc plan-t3">
                <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
                <el-select v-model="value" placeholder="Select" style="width: 180px">
                  <el-option
                      v-for="item in options"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                  />
                </el-select>
              </div>
            </div>
          </template>
          <template v-if="currentRow.FID == 0">
            <div class="chnew-t5 flex-hls" @click="addname(4)">
              <div class="chnew-t51 flex-hlc">
                <div class="chnew-t6"></div>
                <span class="chnew-t7">植被退化治理</span>
              </div>
              <img class="plan-m1" :src="acnamelist.includes(4)?bom:left" alt="">
            </div>
            <div class="w100 plan-t2" :style="{height:acnamelist.includes(4)?'max-content':0}">
              <div class="flex-hlc plan-t3">
                <img @click="addcaopen" class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
                <span>播撒草籽</span>
              </div>
            </div>
          </template>
          <div v-if="addcaz">
            <el-table :data="tabledatacao" style="width: 100%" class="table-zi">
              <el-table-column label="序号" align="center" width="50">
                <template #default="scope">
                  {{scope.$index+1}}
                </template>
              </el-table-column>
              <el-table-column label="草籽种类" align="center">
                <template #default="scope">
                  <el-select v-model="scope.row.id" popper-class="custom-dropdown-bg" placeholder="">
                    <el-option
                        v-for="item in optionscao"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                    />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="混播比例" align="center">
                <template #default="scope">
                  <div class="w100 flex-hlc">
                    <el-input v-model="scope.row.bai" style="width: 80%;margin-right: 3px;" placeholder="" />
                    <span>%</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center">
                <template #default="scope">
                  <el-icon class="cur" @click="deletelist(scope.$index)"><Delete /></el-icon>
                </template>
              </el-table-column>
            </el-table>
            <div class="chnew-t8" @click="addlist">
              +&nbsp;添加
            </div>
          </div>

<!--          可以循环****************e-->
        </div>
        <div class="topic-div pdt0" v-if="editnum == 2">
          <div class="title-div">
            <el-icon size="14">
              <Document/>
            </el-icon>
            批量编辑
          </div>
          <!--          可以循环****************s-->
          <div class="chnew-t5 flex-hls" @click="addname(1)">
            <div class="chnew-t51 flex-hlc">
              <div class="chnew-t6"></div>
              <span class="chnew-t7">地质灾害治理措施</span>
            </div>
            <img class="plan-m1" :src="acnamelist.includes(1)?bom:left" alt="">
          </div>
          <div class="w100 plan-t2" :style="{height:acnamelist.includes(1)?'max-content':0}">
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>清除危石</span>
            </div>
            <div class="flex-hlc plan-t3">
              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
              <span>削坡</span>
              <img class="plan-t41 cur" src="../../../assets/images/kuangimg/edit.png" alt="">
            </div>
            <div class="flex-hlc plan-t3">
              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
              <span>放坡</span>
              <img class="plan-t41 cur" src="../../../assets/images/kuangimg/edit.png" alt="">
            </div>
          </div>
          <div class="chnew-t5 flex-hls" @click="addname(2)">
            <div class="chnew-t51 flex-hlc">
              <div class="chnew-t6"></div>
              <span class="chnew-t7">水土流失治理措施</span>
            </div>
            <img class="plan-m1" :src="acnamelist.includes(2)?bom:left" alt="">
          </div>
          <div class="w100 plan-t2" :style="{height:acnamelist.includes(2)?'max-content':0}">
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>填充侵蚀沟</span>
            </div>
            <div class="flex-hlc plan-t3">
              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
              <span>放坡</span>
              <img @click="editslope" class="plan-t41 cur" src="../../../assets/images/kuangimg/edit.png" alt="">
            </div>
            <div class="flex-hlc plan-t3">
              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
              <span>放坡</span>
              <img class="plan-t41 cur" src="../../../assets/images/kuangimg/edit.png" alt="">
            </div>
            <div class="flex-hlc plan-t3">
              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
              <span>放坡</span>
              <img class="plan-t41 cur" src="../../../assets/images/kuangimg/edit.png" alt="">
            </div>
            <div class="flex-hlc plan-t3">
              <img @click="changexue" class="plan-t4" :src="xuenum==0?cimgwx:cimgx" alt="">
              <span>放坡</span>
              <img class="plan-t41 cur" src="../../../assets/images/kuangimg/edit.png" alt="">
            </div>
          </div>
          <div class="chnew-t5 flex-hls" @click="addname(3)">
            <div class="chnew-t51 flex-hlc">
              <div class="chnew-t6"></div>
              <span class="chnew-t7">土壤损伤治理措施</span>
            </div>
            <img class="plan-m1" :src="acnamelist.includes(3)?bom:left" alt="">
          </div>
          <div class="w100 plan-t2" :style="{height:acnamelist.includes(3)?'max-content':0}">
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>灌溉</span>
            </div>
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>施加有机肥</span>
            </div>
          </div>

          <div class="chnew-t5 flex-hls" @click="addname(4)">
            <div class="chnew-t51 flex-hlc">
              <div class="chnew-t6"></div>
              <span class="chnew-t7">植被退化治理措施</span>
            </div>
            <img class="plan-m1" :src="acnamelist.includes(4)?bom:left" alt="">
          </div>
          <div class="w100 plan-t2" :style="{height:acnamelist.includes(4)?'max-content':0}">
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>灌溉</span>
            </div>
            <div class="flex-hlc plan-t3">
              <img class="plan-t4" src="../../../assets/images/kuangimg/cimgx.png" alt="">
              <span>施加有机肥</span>
            </div>
          </div>
          <div class="plan-num flex-cc">
            <div @click="editinfo(1)" class="plan-t5 mtop5">返回上一级</div>
          </div>
          <!--          可以循环****************e-->
        </div>
      </el-col>
    </el-row>
    <el-dialog class="repairdia" :modal="true" :align-center="true" v-model="visibleeye" :close-on-click-modal="false" :show-close="false" width="800">
        <div class="flex-hls dia-header">
          <span class="flex-1 overs1">应用削坡措施进行地质灾害治理的斑块</span>
          <div>
            <el-button style="margin-right: 2px;" class="save-btn" size="small">
              <el-icon>
                <TakeawayBox/>
              </el-icon>&nbsp; 保存
            </el-button>
            <el-button style="margin-right: 2px;" type="primary" size="small" @click="visibleeye = false">
              <el-icon>
                <SwitchButton/>
              </el-icon>&nbsp; 关闭
            </el-button>
          </div>
        </div>
      <div class="table-zout">
        <el-table :data="tabledata" style="width: 100%" class="table-zi">
          <el-table-column label="斑块编号" prop="name" align="center"></el-table-column>
          <el-table-column label="退化等级" prop="name" align="center"></el-table-column>
          <el-table-column label="地理位置" prop="name" align="center"></el-table-column>
          <el-table-column label="修复方向" prop="name" align="center"></el-table-column>
          <el-table-column label="退化面积" prop="name" align="center"></el-table-column>
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <el-select v-model="scope.row.id" popper-class="custom-dropdown-bg" placeholder="Select">
                <el-option
                    v-for="item in options"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </div>

    </el-dialog>
  </CardLayout>
</template>

<script setup>
import {Search, Delete, DocumentAdd, Edit} from '@element-plus/icons-vue'
import {watch, reactive, ref, onMounted, onUnmounted, computed, getCurrentInstance, nextTick} from "vue";

// import { grassLandList } from '../utils/grass.js'
// import { woodLandList } from '../utils/wood.js'
import CardLayout from '@/components/CardLayout.vue';
import {ElMessage} from "element-plus";
import {getPatchList, getPlanByPatchId, getGrassList, getWoodList, addScheme, updateScheme} from '@/api/decision.js'
const tabledata = ref([{
  id: '1',
  name: 'Tom',
  address: 'No',
},{
  id: '1',
  name: 'Tom',
  address: 'No',
},{
  id: '1',
  name: 'Tom',
  address: 'No',
},])
const queryParams = ref({
  location: 'all',
  landUseType: 'all',
  problem: 'all',
})
const localOptions = ref([
  {value: 'all', label: '全部'},
  {value: '平台', label: '平台'},
  {value: '边坡', label: '边坡'}
])
const landOptions = ref([
  {value: 'all', label: '全部'},
  {value: '草地', label: '草地'},
  {value: '林地', label: '林地'}
])
const problemOptions = ref([
  {value: 'all', label: '全部'},
  {value: 'GeologicalLevel', label: '地质灾害', queryValue: '02,03,04'},
  {value: 'SoilErosionLevel', label: '水土流失', queryValue: '02,03,04'},
  {value: 'VegetationLevel', label: '植被退化', queryValue: '02,03,04'},
  {value: 'SoilDamageLevel', label: '土壤损伤', queryValue: '02,03,04'}
])
const value = ref('1')
const xuenum = ref(0)
const cimgwx = computed(() => {
  return new URL('../../../assets/images/kuangimg/cimgwx.png', import.meta.url).href;
});
const cimgx = computed(() => {
  return new URL('../../../assets/images/kuangimg/cimgx.png', import.meta.url).href;
});
const bom = computed(() => {
  return new URL('../../../assets/images/kuangimg/bom.png', import.meta.url).href;
});
const left = computed(() => {
  return new URL('../../../assets/images/kuangimg/left.png', import.meta.url).href;
});
const tabledatacao = ref([{
  id: 1,
  bai: '10',
  address: '',
},])
const options = ref([
  {
    value: '1',
    label: '修建沙柳网格',
  },
  {
    value: '2',
    label: '挖设鱼鳞坑',
  },
  {
    value: '3',
    label: '挖设竹节沟',
  },  {
    value: '4',
    label: '布设植生袋',
  },
])
const acnamelist = ref([1,2,3,4])
const visibleeye = ref(false)
const loading = ref(false)
const planList = ref([
  {
    "FID": 0,
    "Degeneration": "重度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 150.65,
    "Measures": ["灌溉", "施加有机肥", "填充侵蚀沟", "修建沙柳网格", "播撒草籽"]
  },
  {
    "FID": 1,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 679.23,
    "Measures": ["灌溉"]
  },
  {
    "FID": 2,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 361.61,
    "Measures": ["灌溉"]
  },
  {
    "FID": 3,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 497.98,
    "Measures": []
  },
  {
    "FID": 4,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 309.31,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 5,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 199.35,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 6,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1090.81,
    "Measures": ["灌溉"]
  },
  {
    "FID": 7,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1416.63,
    "Measures": []
  },
  {
    "FID": 8,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 97.9,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 9,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 293.54,
    "Measures": ["灌溉"]
  },
  {
    "FID": 11,
    "Degeneration": "重度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 3023.96,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 12,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 14675.8,
    "Measures": []
  },
  {
    "FID": 13,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1557.22,
    "Measures": ["松耙"]
  },
  {
    "FID": 14,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 196.62,
    "Measures": ["灌溉", "施加有机肥", "填充侵蚀沟", "修建沙柳网格", "播撒草籽"]
  },
  {
    "FID": 15,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 565.71,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 16,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 366.29,
    "Measures": ["灌溉"]
  },
  {
    "FID": 17,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "草地",
    "Area": 3364.52,
    "Measures": []
  },
  {
    "FID": 18,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 223.51,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 19,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 3959.82,
    "Measures": ["灌溉"]
  },
  {
    "FID": 21,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 9971.81,
    "Measures": ["灌溉"]
  },
  {
    "FID": 22,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 483.98,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 23,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 68139.9,
    "Measures": ["松耙"]
  },
  {
    "FID": 24,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 109.1,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 26,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "草地",
    "Area": 1176.42,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 28,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 306.34,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 30,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 519.15,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 31,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 170.13,
    "Measures": ["灌溉"]
  },
  {
    "FID": 32,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 3507.55,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 33,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 224.93,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 34,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 28601.8,
    "Measures": []
  },
  {
    "FID": 35,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 5503.88,
    "Measures": ["施加有机肥"]
  },
  {
    "FID": 39,
    "Degeneration": "中度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 183.81,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 40,
    "Degeneration": "轻度退化",
    "Location": "边坡",
    "LandUseType": "林地",
    "Area": 117.68,
    "Measures": ["施加有机肥"]
  },
  {
    "FID": 41,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 130.29,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 42,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 486.58,
    "Measures": ["灌溉"]
  },
  {
    "FID": 45,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 127.06,
    "Measures": ["施加有机肥"]
  },
  {
    "FID": 47,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 1625.58,
    "Measures": []
  },
  {
    "FID": 48,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 2136.47,
    "Measures": []
  },
  {
    "FID": 52,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 125.07,
    "Measures": ["灌溉", "施加有机肥"]
  },
  {
    "FID": 53,
    "Degeneration": "轻度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 17866.6,
    "Measures": ["施加有机肥"]
  },
  {
    "FID": 54,
    "Degeneration": "中度退化",
    "Location": "平台",
    "LandUseType": "林地",
    "Area": 1731.19,
    "Measures": ["灌溉", "施加有机肥"]
  }
])
const singleTableRef = ref(null)
const currentRow = ref(null)
currentRow.value = planList.value[0]
const editnum = ref(1)//1.显示详情2编辑
const multipleSelection = ref([])
const isPlan = ref(null)
const grassLandList = ref([])
const woodLandList = ref([])
const measures = ref({
  hazardChecked: [1], // 地质灾害
  soilErosionChecked: [1, 2], // 水土流失
  damageChecked: [], // 土壤损伤
  damageCheckedPlan: [
    {label: '浇水', value: 1, num: 0},
    {label: '施加有机肥', value: 2, num: 0},
    {label: '施加氮肥', value: 3, num: 0},
    {label: '施加磷肥', value: 4, num: 0},
  ], // 土壤损伤的治理措施
  grassChecked: [1, 2], // 如果是草本植物选择
  grasslandData: [
    {id: 1, plantName: "苜蓿", proportion: 60},
    {id: 2, plantName: "沙打旺", proportion: 40},
  ], // 草本植物选择的数据
  woodChecked: [1, 2], // 如果是木本植物选择
  woodlandData: [
    {id: 1, plantName: "沙棘", proportion: 60},
    {id: 2, plantName: "柠条", proportion: 40},
  ], // 木本植物选择的数据
})
const optionscao = ref([
  {
    value: 1,
    label: '苜蓿',
  },
  {
    value: 2,
    label: '羊草',
  },  {
    value: 3,
    label: '多伦扁穗冰草(一级种子)',
  },  {
    value: 4,
    label: '无芒雀麦',
  },  {
    value: 5,
    label: '老芒麦',
  },  {
    value: 6,
    label: '红豆草',
  },{
    value: 7,
    label: '沙打旺',
  },
])
const schemeId = ref(null)
// 改变选中状态
const changexue = () => {
  xuenum.value = xuenum.value == 0 ? 1 : 0;
}
const deletelist=(idx)=>{
  tabledatacao.value.splice(idx,1)
}
// 添加草籽
const addlist=()=>{
  tabledatacao.value.push({  id: tabledata.value.length+1,
    bai: '',
    address: '',})
}
// 打开关闭折叠窗
const addname=(val)=>{
  let idx = acnamelist.value.findIndex(v=>v==val)
  if(idx!=-1){
    acnamelist.value.splice(idx, 1)
  }else{
    acnamelist.value.push(val)
  }
}
onMounted(() => {
  selectPatchList();
  grassList();
  woodList();
})
const addcaz = ref(false)
const addcaopen=()=>{
  addcaz.value = true
}
// 222
const editslope=()=>{
  visibleeye.value = true;
}
// 批量编辑
const editinfo=(val)=>{
  editnum.value =  val;
}
// 获取草本植物列表
function grassList() {
  return false
  getGrassList().then(res => {
    if (res.code == 200) {
      grassLandList.value = res.data
    }
  })
}

// 获取木本植物列表-植被类型下拉
function woodList() {
  return false
  getWoodList().then(res => {
    if (res.code == 200) {
      woodLandList.value = res.data
    }
  })
}

// 获取斑块列表（查询）
function selectPatchList() {
  return false;
  const params = {
    location: queryParams.value.location == 'all' ? '' : queryParams.value.location,
    landUseType: queryParams.value.landUseType == 'all' ? '' : queryParams.value.landUseType,
    ecologicalProblem: queryParams.value.ecologicalProblem == 'all' ? '' : queryParams.value.ecologicalProblem,
  }
  getPatchList(params).then(res => {
    if (res.code == 200) {
      planList.value = res.data
    }
  })
}

function filterPlan() {
  selectPatchList();
}

// 点击表格选中高亮（单选）
function handleCurrentChange(val) {
  addcaz.value = false
  currentRow.value = val;
  clickBtn(val)
  // emit('locationCamera', val)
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

function resetMeasures() {
  measures.value = {
    hazardChecked: [1], // 地质灾害
    soilErosionChecked: [1, 2], // 水土流失
    damageChecked: [], // 土壤损伤
    damageCheckedPlan: [
      {label: '浇水', value: 1, num: 0},
      {label: '施加有机肥', value: 2, num: 0},
      {label: '施加氮肥', value: 3, num: 0},
      {label: '施加磷肥', value: 4, num: 0},
    ], // 土壤损伤的治理措施
    grassChecked: [1, 2], // 如果是草本植物选择
    grasslandData: [
      {id: 1, plantName: "苜蓿", proportion: 60},
      {id: 2, plantName: "沙打旺", proportion: 40},
    ], // 草本植物选择的数据
    woodChecked: [1, 2], // 如果是木本植物选择
    woodlandData: [
      {id: 1, plantName: "沙棘", proportion: 60},
      {id: 2, plantName: "柠条", proportion: 40},
    ], // 木本植物选择的数据
  }
}

// 点击查看或修改
function clickBtn(row) {
  loading.value = true
  currentRow.value = row
  const params = {
    patchId: row.fid
  }
  getPlanByPatchId(params).then(res => {
    console.log("ceshi===", res)
    if (res.code == 200) {
      isPlan.value = true
      schemeId.value = res.data[0].schemeId
      measures.value = res.data[0].repairScheme
    } else if (res.code == 400) {
      isPlan.value = false
      schemeId.value = null
      resetMeasures()
    }
    loading.value = false
  })
  // emit('selectOrEdit', value, row)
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

// 草地添加草籽
function addGrassland() {
  measures.value.grasslandData.push(
      {id: null, plantName: "", proportion: 0}
  )
}

// 草地删除草籽
function removeGrassland(i) {
  measures.value.grasslandData.splice(i, 1)
}

// 林地添加植被
function addWoodland() {
  measures.value.woodlandData.push(
      {id: null, plantName: "", proportion: 0}
  )
}

// 林地删除植被
function removeWoodland(i) {
  measures.value.woodlandData.splice(i, 1)
}

// 提交新增或修改方案
function submitInfo() {
  if (isPlan.value) { // 修改
    const params = {
      patchId: currentRow.value.fid,
      repairScheme: measures.value,
      schemeId: schemeId.value
    }
    updateScheme(params).then(res => {
      if (res.code == 200) {
        ElMessage.success('修改方案成功')
      }
    })
  } else { // 新增
    const params = {
      patchId: currentRow.value.fid,
      repairScheme: measures.value,
    }
    addScheme(params).then(res => {
      if (res.code == 200) {
        ElMessage.success('新增方案成功')
      }
    })
  }
}

function changeGrass(row, name) {
  row.plantName = name
}

defineExpose({})
</script>

<style lang="less" scoped>
.chnew-t8{
  width: 100%;
  height: 28px;
  background: #0B9385;
  text-align: center;
  line-height: 28px;
  font-size: 16px;
  cursor: pointer;
  margin-bottom: 10px;
}
:deep(.repairdia .el-dialog__body){
  padding: 0 !important;
}
.repairdia{
  .table-zout{
    box-sizing: border-box;
    padding: 0 10px 10px 10px;
  }
  .table-zi{
    margin-top: 10px;
  }
}
.dia-header {
  width: 100%;
  height: 34px;
  line-height: 34px;
  background: linear-gradient(to right, rgba(36, 142, 115, 1), rgba(36, 142, 115, 0));
  color: white;
  font-size: 17px;
  box-sizing: border-box;
  padding: 0 10px 0 10px;
  border-radius: 5px;
}
.chnew-t5 {
  height: 30px;
  line-height: 30px;
  font-size: 16px;
  background: rgba(216, 228, 229, 0.3);
  //margin: 10px 10px 5px 10px;
  border-radius: 4px;
  margin: 0 0 10px 0;
  box-sizing: border-box;
  padding-right: 10px;
  cursor: pointer;
.plan-m1{
  width: 16px;
  height: 16px;
  transition: 0.5s;
}
  .chnew-t51 {
    height: 100%;
  }

  .chnew-t6 {
    width: 3px;
    height: 100%;
    background: #3CFF00;
    border-radius: 2px;
    margin-right: 5px;
  }
}

.plan-t1 {
  width: 22px;
  height: 22px;
  cursor: pointer;
}

.plan-t2 {
  //height: auto;
  overflow: hidden;
  transition: height 0.5s ease-in-out;
  .plan-t3 {
    margin-bottom: 7px;
    font-size: 16px;

    .plan-t4 {
      width: 20px;
      height: 20px;
      margin-right: 5px;
    }
    .plan-t41{
      width: 20px;
      height: 20px;
      margin-left: 5px;
    }
  }
}

.chart {
  box-sizing: border-box;
  min-width: 840px;
  color: #fff;
  pointer-events: all;
  height: auto;
  .plan-num {
    padding-top: 10px;
    text-align: right;
    .plan-t5{
      cursor: pointer;
      box-sizing: border-box;
      height: 40px;
      line-height: 40px;
      width: 150px;
      font-size: 17px;
      font-family: "PangMen";
      text-align: center;
      background-image: url("../../../assets/images/bi/bg-btn1.png");
      background-repeat: no-repeat;
      background-size: 100% 100%;
    }
  }
  .content-query-div {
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
      flex: 1;
      // border: 1px solid orange;
    }
  }

  .topic-div {
    height: 600px;
    // margin-top: 10px;
    overflow: auto;
    position: relative;
    box-sizing: border-box;
    padding: 10px 10px 10px 0;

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
      border-radius: 4px;
      background: linear-gradient(90deg,
      rgba(218, 240, 225, 0.08) 0%,
      rgba(222, 250, 255, 0.2) 99.75%);
      margin-bottom: 10px;
      &.topic-content-info {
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

        > span {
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

    .content-div {
      margin: 0px 10px;
      padding-left: 20px;
      box-sizing: border-box;
      background: linear-gradient(90deg,
      rgba(218, 240, 225, 0.08) 0%,
      rgba(222, 250, 255, 0.2) 99.75%);
    }

    .table-div {
      margin: 10px 10px 20px 10px;
    }

    .btn-div {
      position: absolute;
      bottom: 20px;
      text-align: center;
      width: 100%;
      left: 0px;
    }
  }
}

:deep(.header) {
  background-position: left !important;
  background-size: contain !important;
}
</style>

<style lang="less">
.table-div {
  .el-table__body-wrapper {
    border-bottom: 1px solid rgba(108, 122, 133, 0.75);
  }
}

.check-input {
  .el-input__wrapper {
    padding: 1px 5px;
    height: 20px;
  }
}
</style>
  