<template>
  <CardLayout class="chart" title="多方案编辑" >
    <template #extra>
      <el-button type="primary" size="small" @click="$emit('closeModel',4)"
        ><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button
      >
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
            <el-select class="mr5" v-model="queryParams.problem" style="width: 110px" @change="filterPlan">
              <el-option v-for="item in problemOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-button type="primary" :icon="Search">查询</el-button>
          </div>
          <div class="plan-div">
            <el-table ref="singleTableRef" :data="planList" style="width: 100%" highlight-current-row
              @current-change="handleCurrentChange" row-key="id" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="40" align="center" />
              <el-table-column property="level" label="退化等级" align="center" />
              <el-table-column property="area" label="面积(㎡)" align="center" />
              <el-table-column property="cost" label="造价(万)" align="center">
                <template #default="scope">
                  <el-link underline="always">{{ scope.row.cost }}</el-link>
                </template>
              </el-table-column>
              <el-table-column label="操作" align="center" width="90">
                <template #default="scope">
                  <el-button type="primary" :icon="View" size="small" circle @click="clickBtn(1, scope.row)" />
                  <!-- <el-button type="primary" :icon="Edit" size="small" circle @click="clickBtn(2, scope.row)" /> -->
                </template>
              </el-table-column>
            </el-table>
          </div>
          <!-- <template v-if="multipleSelection.length">
            <div class="chart-title">
              <div class="label">治理费用占比</div>
              <div class="unit">单位：万元</div>
            </div>
            <div class="pie-charts" ref="pieChartRef">
            </div>
            <div class="summary">
              <div>合计：</div>
              <div>面积 <span>{{ sumArea }}</span>㎡，造价<span>{{ sumCost }}</span>万元</div>
            </div>
          </template> -->

        </div>
      </el-col>
      <el-col :span="12">
        <div class="topic-div">
          <div class="title-div">
            <el-icon size="14"><Document /></el-icon> 基本信息
          </div>
          <div class="topic-content topic-content-info">
            <!-- <el-empty description="暂无数据" :image-size="35" /> -->
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>斑块数量：
              <span>{{ props.morePlanInfo.num }}</span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>地理位置：
              <span v-for="(item,index) in props.morePlanInfo.locations">{{ item == '01' ? '平台' : '边坡' }}<span v-if="index < props.morePlanInfo.locations.length-1"> ,</span></span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>修复方向：
              <span v-for="(item,index) in props.morePlanInfo.landUseTypes">{{ item == '01' ? '草地' : '林地' }}<span v-if="index < props.morePlanInfo.landUseTypes.length-1"> ,</span></span>
            </div>
            <div class="indicator">
              <el-icon size="16"><StarFilled /></el-icon>修复面积：
              <span>{{ props.morePlanInfo.area }} ㎡</span>
            </div>
          </div>
          <!-- 公共单元 -->
          <div>
            <div class="title-div">
              <el-icon size="14"><Document /></el-icon> 地质灾害治理措施
            </div>
            <div class="content-div">
              <el-checkbox-group v-model="props.morePlanInfo.hazardChecked">
                <el-checkbox label="砌石护坡" :value="1" disabled/>
              </el-checkbox-group>
            </div>
            <div v-if="props.morePlanInfo.locations.includes('02')">
              <div class="title-div">
                <el-icon size="14"><Document /></el-icon> 水土流失治理措施
              </div>
              <div class="content-div">
                <el-checkbox-group v-model="props.morePlanInfo.soilErosionChecked">
                  <el-checkbox label="填充侵蚀沟" disabled :value="1" style="width: 140px;"/>
                </el-checkbox-group>
                <el-radio-group v-model="props.morePlanInfo.soilErosionChecked[1]">
                  <el-radio :value="2" style="width: 135px;">修建沙柳网格</el-radio>
                  <el-radio :value="3" style="width: 135px;">挖设鱼鳞坑</el-radio>
                  <el-radio :value="4" style="width: 135px;">挖设竹节沟</el-radio>
                  <el-radio :value="5" style="width: 135px;">布设植生袋</el-radio>
                </el-radio-group>
              </div>
            </div>
            <div class="title-div">
              <el-icon size="14"><Document /></el-icon> 土壤损伤治理措施
            </div>
            <div class="content-div">
              <el-checkbox-group v-model="props.morePlanInfo.damageChecked">
                <el-checkbox label="浇水" :value="1" style="width: 135px;" disabled/>
                <el-checkbox label="施加有机肥XX kg" :value="2" style="width: 135px;" disabled/>
                <el-checkbox label="施加氮肥XX kg" :value="3" style="width: 135px;" disabled/>
                <el-checkbox label="施加磷肥XX kg" :value="4" style="width: 135px;" disabled/>
              </el-checkbox-group>
            </div>
            <div class="title-div">
              <el-icon size="14"><Document /></el-icon> 植被退化治理措施
            </div>
            <div class="content-div">
              <el-checkbox-group v-model="props.morePlanInfo.degenerationChecked">
                <el-checkbox v-if="props.morePlanInfo.landUseTypes.includes('01')" label="草地松耙" :value="1" style="width: 135px;" disabled/>
                <el-checkbox v-if="props.morePlanInfo.landUseTypes.includes('01')" label="播撒草籽" :value="2" style="width: 135px;" />
                <el-checkbox v-if="props.morePlanInfo.landUseTypes.includes('02')" label="林地松耙" :value="3" style="width: 135px;" disabled/>
                <el-checkbox v-if="props.morePlanInfo.landUseTypes.includes('02')" label="补种植被" :value="4" style="width: 135px;" />
              </el-checkbox-group>
            </div>
            <!-- 草地 -->
            <div class="table-div" v-if="props.morePlanInfo.degenerationChecked.includes(2)">
              <el-table :data="props.morePlanInfo.grasslandData" style="width: 100%" border height="150">
                <el-table-column label="序号" align="center" width="60">
                  <template #default="scope">
                    <span>{{ scope.$index+1 }}</span>
                  </template>
                </el-table-column>
                <el-table-column property="vegetationType" label="植被类型" align="center">
                  <template #default="scope">
                    <!-- <span v-if="scope.row.vegetationType">{{ scope.row.vegetationType }}</span> -->
                    <div>
                      <el-select v-model="scope.row.vegetationType" style="width: 120px">
                        <el-option
                          v-for="item in grassLandList"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column property="proportion" label="比例(%)" align="center" width="80">
                  <template #default="scope">
                    <el-input v-model.number="scope.row.proportion" max="100" min="0" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center" width="80">
                  <template #default="scope">
                    <el-button v-if="scope.$index == props.morePlanInfo.grasslandData.length-1" :icon="DocumentAdd" type="primary" link @click="addGrassland()" />
                    <el-button :icon="Delete" type="danger" link @click="removeGrassland(scope.$index)" />
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <!-- 林地 -->
            <div class="table-div" v-if="props.morePlanInfo.degenerationChecked.includes(4)">
              <el-table :data="props.morePlanInfo.woodlandData" style="width: 100%" border height="150px">
                <el-table-column label="序号" align="center" width="60">
                  <template #default="scope">
                    <span>{{ scope.$index+1 }}</span>
                  </template>
                </el-table-column>
                <el-table-column property="vegetationType" label="植被类型" align="center">
                  <template #default="scope">
                    <!-- <span v-if="scope.row.vegetationType">{{ scope.row.vegetationType }}</span> -->
                    <div>
                      <el-select v-model="scope.row.vegetationType" style="width: 120px">
                        <el-option
                          v-for="item in woodLandList"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        />
                      </el-select>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column property="proportion" label="比例(%)" align="center" width="80">
                  <template #default="scope">
                    <el-input v-model="scope.row.proportion" />
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center" width="80">
                  <template #default="scope">
                    <el-button v-if="scope.$index == props.morePlanInfo.woodlandData.length-1" :icon="DocumentAdd" type="primary" link @click="addWoodland()" />
                    <el-button :icon="Delete" type="danger" link @click="removeWoodland(scope.$index)" />
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
          <div class='btn-div'>
            <el-button type="primary" @click="$emit('closeView')">保 存</el-button>
          </div>
        </div>
      </el-col>
    </el-row>
  </CardLayout>
</template>

<script setup>
import { Delete, DocumentAdd } from '@element-plus/icons-vue'
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import { grassLandList } from '../utils/grass.js'
import { woodLandList } from '../utils/wood.js'
import CardLayout from '@/components/CardLayout.vue';
import { ElMessage } from "element-plus";
import { planList } from '../utils/data.js';
const props = defineProps({
  // 课题信息
  morePlanInfo: {
    required: true,
  },
})
// 草地添加草籽
function addGrassland() {
  props.morePlanInfo.grasslandData.push({
    vegetationType: null, 
    proportion: null
  })
}

// 草地删除草籽
function removeGrassland(i) {
  props.morePlanInfo.grasslandData.splice(i,1)
}

// 林地添加植被
function addWoodland() {
  props.morePlanInfo.woodlandData.push({
    vegetationType: null, 
    proportion: null
  })
}

// 林地删除植被
function removeWoodland(i) {
  props.morePlanInfo.woodlandData.splice(i,1)
}



defineExpose({})
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  height: 100%;
  .topic-div {
    height: calc(100% - 30px);
    // margin-top: 10px;
    overflow: auto;
    // position: relative;
    .title-div {
      font-size: 18px;
      color: #d5dbdb;
      font-family: 'PangMen';
      padding-left: 10px;
      height: 30px;
      line-height: 30px;
      margin-top: 10px;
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
    .content-div {
      margin: 0px 10px;
      padding-left: 20px;
      box-sizing: border-box;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
    }
    .table-div {
      margin: 10px 10px 20px 10px;
    }
    .btn-div {
      // position: absolute;
      // bottom: 20px;
      text-align: center;
      width: 100%;
      margin: 20px 0px;
      // left: 0px;
    }
  }
}
</style>
<style lang="less">
.table-div {
  .el-table__body-wrapper {
    border-bottom: 1px solid rgba(108, 122, 133, 0.75);
  }
}
</style>
  