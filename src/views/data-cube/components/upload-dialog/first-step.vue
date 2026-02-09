<template>
  <el-form
    :model="typeForm"
    :rules="typeRules"
    ref="typeFormRef"
    label-width="100px">
    <el-form-item label="所在煤矿" prop="mineId">
      <mine-select v-model="typeForm.mineId"></mine-select>
    </el-form-item>
    <el-form-item label="数据类型" prop="dataType">
      <el-radio-group v-model="typeForm.dataType" @change="onTypeChange">
        <el-radio label="0" border>卫星数据</el-radio>
        <el-radio label="1" border>无人机数据</el-radio>
        <el-radio label="2" border>生态地质参量数据</el-radio>
        <el-radio label="3" border>外业调查数据</el-radio>
        <el-radio label="4" border>矿山文件</el-radio>
        <!-- 
        <el-radio label="5" border>剥采排复边界数据</el-radio>
        <el-radio label="6" border>矿区边界数据</el-radio> -->

        <!-- <el-radio label="5" border>生态修复工程数据</el-radio> -->
      </el-radio-group>
    </el-form-item>
    <el-form-item label="数据类型" prop="productTypes">
      <el-cascader
        v-model="typeForm.productTypes"
        style="width: 60%"
        :options="cascaderOptions"
        :props="props" />
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, onUnmounted, onMounted, getCurrentInstance, computed } from 'vue'
import MineSelect from '@/components/MineSelect/index.vue'
import { fileDict } from '@/utils/options'

const { proxy } = getCurrentInstance()
const typeForm = ref({
  dataType: '0',
})

const typeRules = {
  mineId: [{ required: true, message: '请选择煤矿' }],
  dataType: [{ required: true, message: '请选择数据类型' }],
  productTypes: [{ required: true, message: '请选择数据类型' }],
}
const props = { emitPath: true, value: 'type' }
// const options=
const cascaderOptions = computed(() => {
  return fileDict[typeForm.value.dataType]
})

const satelliteNames = {
  0: '卫星数据',
  1: '无人机数据',
  2: '生态参量数据',
  3: '外业调查数据',
  4: '矿山文件',
  5: '生态修复工程数据',
}

const onTypeChange = () => {
  console.log('productTypes', typeForm.value.productTypes, fileDict[4])
  delete typeForm.value.productTypes
}
const validate = () => {
  return new Promise((resolve, reject) => {
    proxy.$refs['typeFormRef'].validate((valid, fields) => {
      if (valid) {
        const formData = typeForm.value
        const parent = cascaderOptions.value.find(
          (item) => item.type == formData.productTypes[0]
        )
        let dataType = parent
        if (parent.children) {
          dataType = parent.children.find(
            (item) => item.type == formData.productTypes[1]
          )
        }
        // debugger;
        const prefix = dataType.value
        const suffix = dataType.suffix
        let params
        const productType =
          typeForm.value.productTypes[1] || typeForm.value.productTypes[0]
        if (
          typeForm.value.productTypes[1] &&
          typeForm.value.productTypes[1] === '0105'
        ) {
          params = {
            satelliteType: '吉林一号多光谱',
            mineId: formData.mineId,
            productType,
            prefix,
            suffix,
            dataType: typeForm.value.dataType,
          }
        } else {
          params = {
            satelliteType: parent.label,
            mineId: formData.mineId,
            productType,
            prefix,
            suffix,
            dataType: typeForm.value.dataType,
          }
        }

        console.log(typeForm.value, fileDict)
        resolve(params)
      } else {
        reject()
      }
    })
  })
}

const reset = () => {
  typeForm.value.dataType = '0'
  proxy.$refs['typeFormRef'].resetFields()
}

defineExpose({
  validate,
  reset,
})
</script>

<style lang="scss" scoped>
.el-radio {
  margin-bottom: 8px;
}
:deep(.el-radio.is-bordered.is-checked) {
  background-color: transparent !important;
}
</style>
