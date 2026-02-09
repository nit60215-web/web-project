<template>
  <div class="flex-hlc">
    <div class="card">
      <div class="header">
        <div class="title">
          露天矿生态修复措施库
        </div>
        <div class="extra">
          <el-button style="margin-right: 2px;" class="save-btn" size="small" @click="submea">
            <el-icon>
              <TakeawayBox/>
            </el-icon>&nbsp; 保存
          </el-button>
          <el-button style="margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',1)">
            <el-icon>
              <SwitchButton/>
            </el-icon>&nbsp; 关闭
          </el-button>
        </div>
      </div>
      <div class="card-content">
        <div class="chart">
<!--          <div class="dew-out" v-for="item in 4">-->
          <div class="dew-out">
            <div class="flex-hlc dew-t1">
              <img src="../../../assets/images/kuangimg/repair.png" alt="">
              <span>地质灾害治理措施</span>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgwx" alt="">
                <span @click="todetail(0)">修建挡土墙</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgwx" alt="">
                <span @click="todetail(1)">清除危石</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgwx" alt="">
                <span @click="todetail(2)">布设临时防护网</span>
              </div>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedew(3)" :src="cimgwx" alt="">
                <span @click="todetail(3)">削坡</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedew(4)" :src="cimgwx" alt="">
                <span @click="todetail(4)">放坡</span>
              </div>
            </div>
          </div>
          <div class="dew-out">
            <div class="flex-hlc dew-t1">
              <img src="../../../assets/images/kuangimg/repair.png" alt="">
              <span>水土流失治理措施</span>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgx" alt="">
                <span @click="todetail(5)">填充侵蚀沟</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgwx" alt="">
                <span @click="todetail(6)">修筑挡水围堰</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgwx" alt="">
                <span @click="todetail(7)">修筑排水沟</span>
              </div>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedewt(8)" :src="cimgx" alt="">
                <span @click="todetail(8)">修建沙柳网格</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedewt(9)" :src="cimgwx" alt="">
                <span @click="todetail(9)">挖设鱼鳞坑</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedewt(10)" :src="cimgwx" alt="">
                <span @click="todetail(10)">挖设竹节沟</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedewt(11)" :src="cimgwx" alt="">
                <span @click="todetail(11)">布设植生袋</span>
              </div>
            </div>
          </div>
          <div class="dew-out">
            <div class="flex-hlc dew-t1">
              <img src="../../../assets/images/kuangimg/repair.png" alt="">
              <span>土壤损伤治理措施</span>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgx" alt="">
                <span @click="todetail(12)">灌溉</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgwx" alt="">
                <span @click="todetail(13)">翻耕</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img :src="cimgx" alt="">
                <span @click="todetail(14)">松耙</span>
              </div>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedews(15)" :src="cimgx" alt="">
                <span @click="todetail(15)">施加有机肥</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedews(16)" :src="cimgwx" alt="">
                <span @click="todetail(16)">种植绿肥植物</span>
              </div>
            </div>
          </div>
          <div class="dew-out">
            <div class="flex-hlc dew-t1">
              <img src="../../../assets/images/kuangimg/repair.png" alt="">
              <span>植被退化治理措施</span>
            </div>
            <div class="flex-hl">
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedewth(17)" :src="cimgx" alt="">
                <span @click="todetail(17)">播撒草籽</span>
              </div>
              <div class="flex-hlc dew-t2" :class="[chosenum==222?'dew-t2hot':'']">
                <img @click="choosedewth(17)" :src="cimgwx" alt="">
                <span @click="todetail(18)">补种乔灌草</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="card2" v-if="detaillook">
      <div class="bgheader-out">
        <div class="flex-hls header">
          <span class="flex-1 overs1">{{imgnumall ==8?'修建沙柳网格':imgnumall ==16?'种植绿肥植物':imgnumall ==17?'播撒草籽':imgnumall ==18?'补种乔灌草':''}}</span>
          <el-button style="margin-right: 2px;" type="primary" size="small" @click="cleardetail">
            <el-icon>
              <SwitchButton/>
            </el-icon>&nbsp; 关闭
          </el-button>
        </div>
      </div>
      <div class="card-content">
<!--        不可以添加只可以查看-->
        <div class="chart bgheader-out" v-if="imgnumall == 8">
          <div class="dew-t3">
            {{detailinfo.name}}
          </div>
          <img class="dew-t4" src="../../../assets/images/kuangimg/shaliu.png" alt="">
<!--          <div class="dew-t5">-->
<!--            {{detailinfo.info}}-->
<!--          </div>-->
        </div>
<!--        可以添加草籽的类型-->
        <div class="chart-new flex-scl" v-if="imgnumall == 16 || imgnumall == 17 || imgnumall == 18">
          <div class="chmew-t1 bgheader-out">
            <div class="dew-t3">
              {{imgnumall==17?'通过将草类种子均匀散布于地表，并通过适当覆盖与养护，使其发芽生长以快速形成植被覆盖，从而实现水土保持和生态修复。':detailinfo.name}}
            </div>
            <img class="dew-t4" src="../../../assets/images/kuangimg/caozi.png" alt="">
          </div>
          <div class="chmew-t2 bgheader-out flex-1">
<!--              <div class="flex-hrc">-->
<!--                <el-button style="margin-right: 2px;" type="primary" size="small" @click="submea">-->
<!--                  <el-icon>-->
<!--                    <TakeawayBox/>-->
<!--                  </el-icon>&nbsp; 保存-->
<!--                </el-button>-->
<!--                <el-button style="margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',1)">-->
<!--                  <el-icon>-->
<!--                    <SwitchButton/>-->
<!--                  </el-icon>&nbsp; 关闭-->
<!--                </el-button>-->
<!--              </div>-->
            <div class="chnew-t3">{{imgnumall==17?'请为矿区草地修复选择草籽类型并设置其播种比例':'请为矿区林地修复选择乔、灌、草类型并设置其播种比例'}}</div>
            <div class="chnew-t4">
<!--                <div v-for="item in 3">-->
                <div v-if="imgnumall == 16 || imgnumall == 17">
                  <el-table :data="tabledata" style="width: 100%" class="table-zi">
                    <el-table-column label="序号" align="center" width="50">
                      <template #default="scope">
                        {{scope.$index+1}}
                      </template>
                    </el-table-column>
                    <el-table-column label="草籽种类" align="center">
                      <template #default="scope">
                        <el-select v-model="scope.row.id" popper-class="custom-dropdown-bg" placeholder="">
                          <el-option
                              v-for="item in options"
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
              <div v-if="imgnumall == 18">
                <div class="chnew-t5 flex-hlc">
                  <div class="chnew-t6"></div>
                  <span class="chnew-t7">乔木</span>
                </div>
                <el-table :data="tabledata" style="width: 100%" class="table-zi">
                  <el-table-column label="序号" align="center" width="50">
                    <template #default="scope">
                      {{scope.$index+1}}
                    </template>
                  </el-table-column>
                  <el-table-column label="草籽种类" align="center">
                    <template #default="scope">
                      <el-select v-model="scope.row.id" popper-class="custom-dropdown-bg" placeholder="">
                        <el-option
                            v-for="item in options"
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
                        <el-input v-model="scope.row.name" style="width: 80%;margin-right: 3px;" placeholder="" />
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
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

</template>


<script setup>
import {Search, View, Edit, Bottom} from '@element-plus/icons-vue'
import {watch, reactive, ref, onMounted, onUnmounted, computed, getCurrentInstance, nextTick} from "vue";
import {ElMessage} from "element-plus";
import * as echarts from 'echarts';
import {getPatchList, getPlanByPatchId, selectPriceList} from '@/api/decision.js'

const {proxy} = getCurrentInstance()
const emit = defineEmits(['locationCamera', 'selectOrEdit', 'updateMore']);
const queryParams = ref({
  location: 'all',
  landUseType: 'all',
  problem: 'all',
})
const dewlist = ref([
  {id: '1', value: 'all', label: '全部', disabled: false, disabledout: false,},
  {id: '2', value: '平台', label: '平台', disabled: false, disabledout: false,},
  {id: '3', value: '边坡', label: '边坡', disabled: false, disabledout: false,},
  {id: '4', value: '地址1', label: '地址1', disabled: false, disabledout: false,},
  {id: '5', value: '措施2', label: '措施2', disabled: false, disabledout: false,},
])

const loading = ref(false)
const detaillook = ref(false)
const planList = ref([])
const singleTableRef = ref(null)
const currentRow = ref({})
const multipleSelection = ref([])
const isPlan = ref(null)
const priceList = ref([])
const costList = ref([])
//右侧表格
const tabledata = ref([{
  id: 1,
  bai: '10',
  address: '',
},])
// 草籽种类
const options = ref([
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
const plantinfo = ref({})//右侧信息
const detailinfo = ref({//右侧信息
  type:0,//0没有添加 12有添加
  name:'通过沙柳枝条编织或栽植成网格状结构，以固定土壤、减缓风速、促进植被恢复。',
  info:'通过遍历预设方案来判断该措施有没有被使用(只要有一个斑块，应用了该措施，则选中该措施只有位于虚线框中的措施才能被编辑，其它措施一律不能。1黄色框中的措施为多选一的措施，如果选中了其中一个，那么另外几个自动取消选中。2绿色框中的种植绿肥植物，如果选中的话会在特定斑块中将施加有机肥替换为种植绿肥植物。3红色框中的措施不能改变其选中状态，只能改变其播种比例。'
})
const cimgwx = computed(() => {
  return new URL('../../../assets/images/kuangimg/cimgwx.png', import.meta.url).href;
});
const cimgx = computed(() => {
  return new URL('../../../assets/images/kuangimg/cimgx.png', import.meta.url).href;
});
const chosenum = ref(999)
const imgnumo = ref(3)//图片选中
const imgnumt = ref(7)//图片选中
const imgnums = ref(15)//图片选中
const imgnumth = ref(15)//图片选中
const imgnumall = ref(999)//总控制右侧的，其它的是为了单独判断当前的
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
        {value: 61.2, name: '地质灾害'},
        {value: 14.8, name: '水土流失'},
        {value: 38.1, name: '土壤损伤'},
        {value: 44.6, name: '植被退化'},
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
}

// 修改监听弹窗
watch(multipleSelection, (newVal) => {
  console.log("改变了")
  editPlanMore()
});


onMounted(() => {
  selectPatchList();
  getPriceList();
})
// 222
// 删除草籽
const deletelist=(idx)=>{
  tabledata.value.splice(idx,1)
}
// 添加草籽
const addlist=()=>{
  tabledata.value.push({  id: tabledata.value.length+1,
    bai: '',
    address: '',})
}
const testcal=()=>{
  console.log('111',tabledata.value)
}
// 提交选择的东西
const submea=()=>{

}
// 获取单价列表
function getPriceList() {
  selectPriceList().then(res => {
    if (res.code == 200) {
      priceList.value = res.data
    }
  })
}
function cleardetail(){
  detaillook.value = false;
}
// 获取斑块列表（查询）
function selectPatchList() {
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

// 点击表格选中高亮（单选）
function handleCurrentChange(val) {
  currentRow.value = val
  clickBtn(val)
}

// 查看详情
function todetail(idx) {
  console.log('idx',idx)
  chosenum.value = idx;
  // dewlist.value.forEach((item, index) => {
  //   if (index == idx) {
  //     item.disabledout = item.disabledout ? false : true
  //     if(item.disabledout) {
  //       detaillook.value = true
  //     }else{
  //       detaillook.value = false
  //     }
  //   } else {
  //     item.disabledout = false;
  //   }
  // })
}

// 选择
function choosedew(idx) {
  imgnumo.value = idx;
  imgnumall.value = idx;
  // console.log(dewlist.value[idx])
  // dewlist.value[idx].disabled = dewlist.value[idx].disabled ? false : true
}
function choosedewt(idx) {
  imgnumt.value = idx;
  imgnumall.value = idx;
  if(idx == 8){
    detaillook.value = true
  }else{
    detaillook.value = false
  }
}
function choosedews(idx) {
  imgnums.value = idx;
  imgnumall.value = idx;
  if(idx == 16){
    detaillook.value = true
  }else{
    detaillook.value = false
  }
}
function choosedewth(idx) {
  imgnumth.value = idx;
  imgnumall.value = idx;
  if(idx == 17){
    detaillook.value = true
  }else{
    detaillook.value = false
  }
}

// 点击查看或修改
function clickBtn(row) {
  loading.value = true
  const params = {
    patchId: row.fid
  }
  getPlanByPatchId(params).then(res => {
    console.log("ceshi===", res)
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
  priceList.value.forEach(price => {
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
        totalPrice: ((price.unitPrice * areas) / 10000).toFixed(2)
      })
    }
    // 土壤损伤
    if (measures.damageChecked.length > 0) {
      measures.damageChecked.forEach(num => {
        if (price.itemName == measures.damageCheckedPlan[num - 1].label) {
          costList.value.push({
            schemeCostId: schemeId,
            schemeId: schemeId,
            itemName: price.itemName,
            category: price.category,
            unit: price.unit,
            unitPrice: price.unitPrice,
            area: areas,
            totalPrice: ((price.unitPrice * measures.damageCheckedPlan[num - 1].num) / 10000).toFixed(2)
          })
        }
      })
    }
    // 植被退化
    if (measures.grassChecked.length > 0 && measures.grassChecked.includes(1) && price.itemName == '草地松耙') {
      costList.value.push({
        schemeCostId: schemeId,
        schemeId: schemeId,
        itemName: price.itemName,
        category: price.category,
        unit: price.unit,
        unitPrice: price.unitPrice,
        area: areas,
        totalPrice: ((price.unitPrice * areas) / 10000).toFixed(2)
      })
    }
    // 植被退化
    if (measures.grassChecked.length > 0 && measures.grassChecked.includes(2)) {
      measures.grasslandData.forEach(item => {
        console.log("zoule", price.itemName, item.plantName)
        if (price.itemName.indexOf(item.plantName) > -1) {
          costList.value.push({
            schemeCostId: schemeId,
            schemeId: schemeId,
            itemName: price.itemName,
            category: price.category,
            unit: price.unit,
            unitPrice: price.unitPrice,
            area: areas,
            totalPrice: ((price.unitPrice * areas) / 10000).toFixed(2)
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
  nextTick(() => {
    loadCharts()
  })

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

function loadCharts() {
  let myChart = echarts.init(proxy.$refs['pieChartRef'], 'dark');
  myChart.setOption(option);
  window.addEventListener("resize", () => {
    myChart.resize();
  });
}

</script>
<style lang="less" scoped>
:deep(.el-table .cell) {
    padding: 0 5px !important;
}
.bgheader-out{
  background-color: rgba(13, 36, 33, 0.65);
}
.chart {
  box-sizing: border-box;
  padding: 10px;
  min-width: 100%;
  color: #fff;
  pointer-events: all;
  height: 600px;
  overflow-y: auto;
}
.chart-new {
  min-width: 100%;
  color: #fff;
  pointer-events: all;
  height: 600px;
  overflow: hidden;
  .chmew-t1{
    width: 100%;
    //height: 270px;
    overflow: hidden;
    margin-bottom: 5px;
    box-sizing: border-box;
    padding: 10px;
    border-radius:0 0 5px 5px;
    .dew-t4{
      margin-bottom: 0px;
    }
  }
  .chmew-t2{
    //height: 315px;
    margin-top: 5px;
    border-radius: 5px;
    overflow-y: auto;
    box-sizing: border-box;
    padding: 10px;
    .chnew-t3{
      color: white;
      font-size: 16px;
      margin: 5px 0 5px 0;
    }
    .chnew-t4{
      height: calc(100% - 76px);
      //background: pink;
      overflow-y: auto;
    }
    .chnew-t5{
      height: 30px;
      line-height: 30px;
      font-size: 16px;
      background: rgba(216,228,229,0.3);
      margin: 0 0 5px 0;
      .chnew-t6{
        width: 3px;
        height: 100%;
        background: #3CFF00;
        border-radius: 2px;
        margin-right: 5px;
      }
    }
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
  }
}

:deep(.header) {
  background-position: left !important;
  background-size: contain !important;
}


.card2 {
  display: flex;
  flex-direction: column;
  pointer-events: all;
  box-sizing: border-box;
  width: 350px;
  border-radius: 4px;
  margin-left: 7px;
  transition: 0.3s;
  .header {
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
  .dew-t3{
    box-sizing: border-box;
    padding: 6px;
    border-radius: 4px;
    background: rgba(8, 69, 64, 0.8);
    margin-bottom: 10px;
    font-size: 16px;
    line-height: 22px;
  }
  .dew-t4{
    width: 100%;
    height: auto;
    border-radius: 4px;
    margin-bottom: 10px;
  }
  .dew-t5{
    width: 100%;
    font-size: 16px;
    line-height: 22px;
  }
}

.card {
  background-color: rgba(13, 36, 33, 0.65);
  display: flex;
  flex-direction: column;
  pointer-events: all;
  box-sizing: border-box;
  width: 600px;
  border-radius: 4px;

  .header {
    position: relative;
    height: 34px;
    padding-left: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-image: url(@/assets/images/bi/newCardHeader.png);
    background-size: 100% 100%;
    background-repeat: no-repeat;
    background-position: bottom;

    .title {
      font-family: PangMen;
      margin-left: 30px;
      color: #fff;
      font-size: 22px;
      font-style: normal;
      font-weight: 500;
      line-height: 36px;
      background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
      -webkit-background-clip: text;
      /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent;
      /*给文字设置成透明*/
    }

    .remark {
      font-size: 12px;
    }
  }

  .dew-out {
    margin-bottom: 10px;
  }

  .dew-t1 {
    font-size: 18px;
    font-family: "PangMen";
    margin-bottom: 10px;

    img {
      width: 18px;
      height: 18px;
      margin-right: 5px;
    }
  }

  .dew-t2hot {
    background: rgba(6, 156, 142, 0.5);
  }

  .dew-t2 {
    font-size: 17px;
    cursor: pointer;
    box-sizing: border-box;
    padding: 6px 8px;
    min-width: 140px;
    border-radius: 5px;
    margin-right: 5px;
    margin-bottom: 3px;

    img {
      width: 17px;
      height: 17px;
      margin-right: 5px;
    }
  }

  ::v-deep(.card-content) {
    // background-image: url("@/assets/images/redesign/ab.png");
    // background-size: 100% 100%;
    flex: 1;

    .stat-group {
      display: flex;
      width: 100%;
      box-sizing: border-box;
      padding: 8px;

      .item {
        box-sizing: border-box;
        flex: 1;
        text-align: center;
        margin: 4px 0px 0px 0px;

        .label {
          font-size: 14px;
          color: #dcdcdc;
          // cursor: pointer;
        }

        .value {
          font-size: 24px;
          color: #fefdfd;
          // cursor: pointer;
          line-height: 30px;

          font-family: "PingFang SC";

          &.text {
            font-family: "PingFang SC";
            font-size: 20px;
          }

          &.grey {
            color: #d7d7d7;
          }

          &.orange {
            color: #ffe477;
          }

          .suffix {
            font-family: "PingFang SC";
            font-size: 12px;
            font-weight: normal;
            margin-left: 2px;

            &.grey {
              color: #a9adb2;
            }
          }
        }
      }
    }

    .sub-title {
      line-height: 32px;
      font-family: "PangMen";
      font-size: 18px;
      background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
      -webkit-background-clip: text;
      /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent;
      /*给文字设置成透明*/
    }
  }

  :deep(.extra) {
    pointer-events: all;
    padding-right: 8px;
    color: #fff;
    --el-input-placeholder-color: #fff;

    .el-input__wrapper {
      border-radius: 5px;
      background-color: rgba(58, 56, 56, 0.582);
      box-shadow: none;

      input::placeholder {
        color: rgba(129, 205, 172, 0.735);
      }
    }

  }
}

</style>