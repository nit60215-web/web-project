<template>
  <card-layout :title="props.title" class="early-warning-statistics">
    <template #extra>
      <el-button style="margin-top: 15px; margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',2)"><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <div style="padding: 10px;" v-if="props.title == '边坡治理措施'">
      <div class="content">
        请为存在水土流失风险的矿区边坡选择一项治理措施。系统已根据当地条件预设 “沙柳网格” 为推荐方案，您也可以依据边坡的具体情况选择其他措施。
      </div>
      <div class="slope-div">
        <div v-for="(item,index) in slopeMeasuresList" :key="index" @click="choiceMeasures(item)" :class=" choiceId == item.id ? 'choice-div': ''">
          <div class="text-div">
            <div>{{ item.name }}</div>
            <div>{{ item.remark }}</div>
          </div>
          <div class="img-div">
            <img :src="item.imgUrl" width="100%" height="100%"></img>
          </div>
        </div>
      </div>
    </div>
    <div style="padding: 10px;" v-if="props.title == '草地补种配置'">
      <div class="content">
        请为矿区草地修复选择草籽类型并设置其混播比例。
      </div>
      <div class="table-div">
        <el-table :data="grasslandData" style="width: 100%" border height="400">
          <el-table-column label="序号" align="center" width="60">
            <template #default="scope">
              <span>{{ scope.$index+1 }}</span>
            </template>
          </el-table-column>
          <el-table-column property="vegetationType" label="植被类型" align="center">
            <template #default="scope">
              <div>
                <el-select v-model="scope.row.vegetationType">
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
          <el-table-column property="proportion" label="比例(%)" align="center">
            <template #default="scope">
              <el-input v-model.number="scope.row.proportion" max="100" min="0" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <el-button v-if="scope.$index == grasslandData.length-1" :icon="DocumentAdd" type="primary" link @click="addGrassland()" />
              <el-button v-if="grasslandData.length-1 != 0" :icon="Delete" type="danger" link @click="removeGrassland(scope.$index)" />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <div style="padding: 10px;" v-if="props.title == '林地补种配置'">
      <div class="content">
        请为矿区林地修复选择苗木类型并设置其混种比例。
      </div>
      <div class="table-div">
        <el-table :data="woodlandData" style="width: 100%" border height="400px">
          <el-table-column label="序号" align="center" width="60">
            <template #default="scope">
              <span>{{ scope.$index+1 }}</span>
            </template>
          </el-table-column>
          <el-table-column property="vegetationType" label="植被类型" align="center">
            <template #default="scope">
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
          <el-table-column property="proportion" label="比例(%)" align="center">
            <template #default="scope">
              <el-input v-model="scope.row.proportion" />
            </template>
          </el-table-column>
          <el-table-column label="操作" align="center">
            <template #default="scope">
              <el-button v-if="scope.$index == woodlandData.length-1" :icon="DocumentAdd" type="primary" link @click="addWoodland()" />
              <el-button v-if="woodlandData.length-1 != 0" :icon="Delete" type="danger" size="large" link @click="removeWoodland(scope.$index)" />
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <div style="text-align: right;margin-bottom: 10px;">
      <el-button style="margin-right: 12px;" type="primary" @click="savePrice()"><el-icon><Finished /></el-icon>&nbsp; 保存</el-button>
    </div>
  </card-layout>
</template>

<script setup>
import { ref, onMounted, reactive, nextTick } from 'vue';
import { Search, Close, View, ChatDotRound, Finished, Delete, DocumentAdd} from '@element-plus/icons-vue';
import CardLayout from '@/components/CardLayout.vue';
import { priceList } from '../utils/price.js'
import { ElMessage } from "element-plus";
import { grassLandList } from '../utils/grass.js'
import { woodLandList } from '../utils/wood.js'
const emit = defineEmits(['closeModel']);
const props = defineProps({
  // 标题
  title: {
    required: true,
  },
})
const choiceId = ref(2)
const slopeMeasuresList = ref([
  {id: 2, name: '修建沙柳网格', remark:'通过沙柳枝条编织或栽植成网格状结构，以固定土壤、减缓风速、促进植被恢复。', imgUrl:'/img/bi/slwl.png'},
  {id: 3, name: '挖设鱼鳞坑', remark:'在较陡的山坡上，有序挖掘半月形坑穴，这些坑穴呈品字形交错排列。具有一定的蓄水能力，再加上植树造林，可保土、保水、保肥。', imgUrl:'/img/bi/ylk.png'},
  {id: 4, name: '挖设竹节沟', remark:'在山坡或梯田内侧沿等高线修建的截流、蓄水沟（槽），沟内间隔一定距离设置土埂以间断水流。', imgUrl:'/img/bi/zjg.png'},
  {id: 5, name: '布设植生袋', remark:'采用天然或人工纤维材料（如无纺布、编织网等）制成的袋状构件，内部填充种植土、肥料、保水剂及植物种子，通过缝合或粘合方式形成稳定结构。', imgUrl:'/img/bi/zsd.png'},
])
const grasslandData = ref([
  { id: 1, vegetationType: "1", proportion: 60 },
  { id: 2, vegetationType: "2", proportion: 40 },
])
const woodlandData = ref([
  { id: 1, vegetationType: "1", proportion: 60 },
  { id: 2, vegetationType: "2", proportion: 40 },
])
onMounted(() => {
});

function choiceMeasures(item) {
  choiceId.value = item.id
}

// 草地添加草籽
function addGrassland() {
  grasslandData.value.push({
    vegetationType: null, 
    proportion: null
  })
}

// 草地删除草籽
function removeGrassland(i) {
  grasslandData.value.splice(i,1)
}

// 林地添加植被
function addWoodland() {
  woodlandData.value.push({
    vegetationType: null, 
    proportion: null
  })
}

// 林地删除植被
function removeWoodland(i) {
  woodlandData.value.splice(i,1)
}


function savePrice() {
  ElMessage({
    message: '保存成功！',
    type: 'success',
  })
  emit('closeModel',2)
}
</script>

<style lang="scss" scoped>
.early-warning-statistics {
  box-sizing: border-box;
  width: 100%;
  min-width: 800px;
  color: #fff;
  pointer-events: all;
  height: auto;
  .content {
    padding: 10px 5px;
    font-size: 16px;
    letter-spacing: 1px;
  }
  .slope-div {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    >div {
      width: 48.8%;
      margin: 10px 0.5%;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      border-left: 5px solid orange;
      box-sizing: border-box;
      .text-div {
        width: calc(100% - 120px);
        height: 120px;
        padding-left: 5px;
        box-sizing: border-box;
        >:nth-child(1) {
          height: 30px;
          line-height: 30px;
          font-family: PangMen;
          font-size: 18px;
        }
        >:nth-child(2) {
          color: #ccd6f6;
          height: calc(100% - 30px);
        }
      }
      .img-div {
        width: 120px;
        height: 120px;
        >img {
          border-radius: 4px;
        }
      }
    }
    >div:active {
      scale: 0.95;
    }
    .choice-div {
      border-left: 5px solid #04c47d;
    }
  }
  .table-div {
    border-bottom: 1px solid #909399;
  }
}


:deep(.header) {
  background-position: left !important;
    background-size: contain !important;
}


// 覆盖 Element Plus 样式
// :deep(.el-table) {
//   background-color: transparent;
//   color: #fff;
//   height: 2rem;

//   th.el-table__cell {
//     background-color: #0a2e5c;
//   }

//   td.el-table__cell {
//     background-color: rgba(16, 65, 125, 0.3);
//     border-color: rgba(31, 198, 255, 0.3);
//   }

//   tr:hover > td.el-table__cell {
//     background-color: rgba(22, 75, 135, 0.5) !important;
//   }
// }

:deep(.el-pagination) {
  --el-pagination-bg-color: rgba(16, 65, 125, 0.5);
  --el-pagination-text-color: #fff;
  --el-pagination-button-color: #fff;
  --el-pagination-hover-color: #409eff;
}

:deep(.el-input__wrapper),
:deep(.el-select .el-input__wrapper) {
  background-color: rgba(16, 65, 125, 0.3);
  box-shadow: 0 0 0 1px rgba(31, 198, 255, 0.3) inset;
}

:deep(.el-input__inner) {
  color: #fff;
}

:deep(.el-select-dropdown__item) {
  color: #fff;
}

:deep(.el-select-dropdown) {
  background-color: #0a2e5c;
  border: 1px solid rgba(31, 198, 255, 0.3);
}

:deep(.el-select-dropdown__item.hover),
:deep(.el-select-dropdown__item:hover) {
  background-color: rgba(22, 75, 135, 0.5);
}

:deep(.el-date-editor) {
  --el-datepicker-border-color: rgba(31, 198, 255, 0.3);
  --el-datepicker-text-color: #fff;
  --el-datepicker-inner-border-color: rgba(31, 198, 255, 0.3);
  --el-datepicker-off-text-color: #888;
  --el-datepicker-header-text-color: #fff;
}
</style>