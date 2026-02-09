<template>
  <card-layout title="单价管理" class="early-warning-statistics">
    <template #extra>
      <el-button style="margin-top: 15px; margin-right: 2px;" type="primary" size="small" @click="$emit('closeModel',2)"><el-icon><SwitchButton /></el-icon>&nbsp; 关闭</el-button>
    </template>
    <div style="padding: 10px;">
      <div class="mon-t1">
        请根据项目现场的物料、运输及施工等具体条件，对下列措施的默认综合单价进行修改。
        系统将根据您输入的单价重新计算项目总预算。
      </div>
      <el-table :data="priceList" style="width: 100%;" class="mon-tal" border height="500px" >
        <el-table-column property="category" label="序号" align="center">
          <template #default="scope">
            {{scope.$index+1}}
          </template>
        </el-table-column>
        <el-table-column property="itemName" label="单项名称" align="center" />
        <el-table-column property="category" label="单位" align="center">
          <template #default="scope">
            <span>{{ scope.row.category==1?'地理灾害治理':scope.row.category==2?'水土流失治理':scope.row.category==4?'土壤损伤治理':'植被退化治理' }}</span>
          </template>
        </el-table-column>
        <el-table-column property="unitPrice" label="综合单价（元）" align="center">
          <template #default="scope">
            <span>xxx</span>
          </template>
        </el-table-column>
<!--        <el-table-column property="unit" label="单项单位" align="center" />-->
<!--        <el-table-column label="操作" align="center">-->
<!--          <template #default="scope">-->
<!--            <el-button link type="primary" :icon="Edit" size="small" @click="handlePrice(scope.row)">修改</el-button>-->
<!--            <el-button link type="danger" :icon="Delete" size="small" @click="removePrice(scope.row)">删除</el-button>-->
<!--          </template>-->
<!--        </el-table-column>-->
      </el-table>
    </div>
<!--    <div style="text-align: right;margin-bottom: 10px;">-->
<!--      <el-button style="margin-right: 12px;" type="primary" :icon="Plus" @click="handlePrice()">新增</el-button>-->
<!--    </div>-->
<!--    <el-dialog v-model="visible" class="dark-dialog" width="500px" append-to-body modal>-->
<!--      <template #header="{ close }">-->
<!--        <div class="costom-header">-->
<!--          <div>{{ title }}</div>-->
<!--        </div>-->
<!--      </template>-->
<!--      <div class="photo">-->
<!--        <el-form ref="ruleFormRef" :model="priceInfo" :rules="rules" label-width="100px">-->
<!--          <el-form-item label="修复方案分类">-->
<!--            <el-select v-model="priceInfo.category" placeholder="请选择数据">-->
<!--              <el-option-->
<!--                v-for="item in options"-->
<!--                :key="item.value"-->
<!--                :label="item.label"-->
<!--                :value="item.value"-->
<!--              />-->
<!--            </el-select>-->
<!--          </el-form-item>-->
<!--          <el-form-item label="单项名称">-->
<!--            <el-input v-model="priceInfo.itemName" />-->
<!--          </el-form-item>-->
<!--          <el-form-item label="单项单价">-->
<!--            <el-input-number v-model="priceInfo.unitPrice" :min="0" controls-position="right"/>-->
<!--          </el-form-item>-->
<!--          <el-form-item label="计量单位">-->
<!--            <el-input v-model="priceInfo.unit" />-->
<!--          </el-form-item>-->
<!--        </el-form>-->
<!--      </div>-->
<!--      <template #footer class="costom-footer">-->
<!--        <el-button type="primary" @click="submitInfo()">确定</el-button>-->
<!--        <el-button @click="cancel()">取消</el-button>-->
<!--      </template>-->
<!--    </el-dialog>-->
  </card-layout>
</template>

<script setup>
import { ref, onMounted, reactive, nextTick } from 'vue';
import { Search, Close, View, Edit, Plus, Delete } from '@element-plus/icons-vue';
import CardLayout from '@/components/CardLayout.vue';
// import { priceList } from '../utils/price.js'
import { ElMessage, ElMessageBox } from "element-plus";
import { selectPriceList, addPrice, updatePrice, deletePrice } from '@/api/decision.js'
const emit = defineEmits(['closeModel']);
const priceList = ref([])
const title = ref('新增单项')
const options = ref([
  {label:'地理灾害治理', value:1},
  {label:'水土流失治理', value:2},
  {label:'土壤损伤治理', value:4},
  {label:'植被退化治理', value:3}
])
const priceInfo = ref({
  templateId: 1,
  itemName: "",
  category: null,
  unit: "",
  unitPrice: 0
})
const visible = ref(false)
onMounted(() => {
  getPriceList()
});

// 获取单价列表
function getPriceList() {
  selectPriceList().then(res=>{
    if (res.code == 200) {
      priceList.value = res.data
    }
  })
}

// 重置
function resetPrice() {
  priceInfo.value = {
    templateId: 1,
    itemName: "",
    category: null,
    unit: "",
    unitPrice: 0
  }
}

// 取消
function cancel() {
  visible.value = false
  resetPrice()
}

// 新增/编辑
function handlePrice(row) {
  if (row) {
    title.value = '修改单项'
    priceInfo.value = row
    visible.value = true
  } else {
    title.value = '新增单项'
    visible.value = true
  }
}

// 提交
function submitInfo() {
  if (priceInfo.value.id) { // 修改
    updatePrice(priceInfo.value).then(res=>{
      ElMessage({
        message: '新增单项成功',
        type: 'success',
      })
      resetPrice()
      getPriceList();
      visible.value = false
    })
  } else { // 新增
    addPrice(priceInfo.value).then(res=>{
      if (res.code == 200) {
        ElMessage({
          message: '新增单项成功',
          type: 'success',
        })
        resetPrice();
        getPriceList();
        visible.value = false
      }
    })
  }
}

// 删除
function removePrice(row) {
  ElMessageBox.confirm(
    '确定要删除此单项?',
    '警告',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    deletePrice(row.id).then(res=>{
      if (res.code == 200) {
        ElMessage({
          message: '删除单项成功',
          type: 'success',
        })
        getPriceList();
      }
    })
  }).catch(() => {
    // catch error
  })
}
</script>

<style lang="scss" scoped>
.mon-tal{
  //:deep(th) {
  // font-size: 17px !important;
  //}
  //:deep(td) {
  // font-size: 17px !important;
  //}
}
.mon-t1{
  background-color: rgba(4, 79, 72, 0.75);
  box-sizing: border-box;
  padding: 10px;
  font-size: 17px;
  border-radius: 5px;
  color: white;
  line-height: 22px;
  margin-bottom: 10px;
}
.early-warning-statistics {
  box-sizing: border-box;
  width: 100%;
  min-width: 800px;
  color: #fff;
  pointer-events: all;
  height: auto;
}
.photo {
  padding: 10px;
}

:deep(.header) {
  background-position: left !important;
    background-size: contain !important;
}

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