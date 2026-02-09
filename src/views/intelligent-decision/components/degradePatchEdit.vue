<template>
  <el-card>
    <infoHeader :patchInfo="patchInfo"></infoHeader>
    <div class="edit-bottom">
      <el-collapse expand-icon-position="left" class="edit-bottom-collapse">
        <el-collapse-item title="地质灾害治理措施" name="1">
          <div>
            <el-checkbox>砌石护坡</el-checkbox>
          </div>
        </el-collapse-item>
        <el-collapse-item title="土壤损伤治理措施" name="2">
          <div>
            <el-checkbox>浇水</el-checkbox>
          </div>
          <div>
            <el-checkbox>施加有机肥<el-input />kg </el-checkbox>
          </div>
          <div>
            <el-checkbox>施加氮肥<el-input />kg </el-checkbox>
          </div>
          <div>
            <el-checkbox>施加磷肥<el-input />kg </el-checkbox>
          </div>
        </el-collapse-item>
        <el-collapse-item title="水土流失治理措施" name="3">
          <div>
            <el-checkbox>填充侵蚀沟</el-checkbox>
          </div>
          <div>
            <el-checkbox>
              <el-select>
                <el-option
                  v-for="item in measures"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value" />
              </el-select>
            </el-checkbox>
          </div>
        </el-collapse-item>
        <el-collapse-item title="植被退化治理措施" name="4">
          <div>
            <el-checkbox>草地松耙</el-checkbox>
          </div>
          <div>
            <el-checkbox>林地松耙</el-checkbox>
          </div>
          <div>
            <el-checkbox
              >播撒草籽
              <el-button
                type="text"
                :icon="Edit"
                @click="handleShowMeasureDetail('grassSeed')"></el-button>
            </el-checkbox>
          </div>
          <div>
            <el-checkbox
              >补种植被
              <el-button
                type="text"
                :icon="Edit"
                @click="
                  handleShowMeasureDetail('repairPlantingBed')
                "></el-button>
            </el-checkbox>
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
  </el-card>
  <el-card v-if="showMeasureDetail">
    <el-table :data="tableData" style="width: 100%">
      <el-table-column prop="id" label="序号" />
      <el-table-column prop="plantName" label="植被类型">
        <template #default="scope">
          <el-select
            placeholder="请选择"
            size="small"
            v-model="scope.row.plantName">
            <el-option
              v-for="item in plantTypes[measureType]"
              :key="item.value"
              :label="item.label"
              :value="item.value" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="plantDensity" label="比例">
        <template #default="scope">
          <el-input
            placeholder="请输入比例"
            size="small"
            v-model="scope.row.plantDensity" />%
        </template>
      </el-table-column>
      <el-table-column prop="operation" label="操作" size="small">
        <template #default="scope">
          <el-button type="text" size="small" :icon="Delete" @click="handleDelete(scope.$index)"></el-button>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div>
        <el-button type="plain" @click="handleAdd">添加</el-button>
        <el-button type="plain" @click="handleSubmit">
          <img
            src="/img/icon/save.png"
            alt=""
            style="width: 16px; height: 16px" />
          保存
        </el-button>
        <el-button type="plain" @click="handleSubmit">关闭</el-button>
      </div>
    </template>
  </el-card>
</template>

<script setup>
import { ref, defineProps, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Edit, Delete } from '@element-plus/icons-vue'
import { Measures } from '@/views/intelligent-decision/utils/data'
import infoHeader from './infoHeader.vue'
import { searchHerbage, searchWoodyPlant, updateScheme,searchScheme,addScheme,deleteScheme} from '@/api/intelligent-decision'

// 定义接收父组件传递的属性
const props = defineProps({
  patchInfo: {
    type: Object,
    default: () => ({}),
  },
})

// 治理措施
const measures = ref(Measures)
// 显示治理措施详情
const showMeasureDetail = ref(false)
const measureType = ref('grassSeed')

// 处理显示治理措施详情
const handleShowMeasureDetail = (type) => {
  measureType.value = type
  showMeasureDetail.value = !showMeasureDetail.value
  // 切换选项
  if (type === 'grassSeed') {
    getHerbaceousData()
    return
  } else {
    getWoodyData()
    return
  }
}

// 表格数据
const tableData = ref([
  {
    id: 1,
    type: '草地',
    ratio: '50%',
    operation: '',
  },
  {
    id: 2,
    type: '灌木',
    ratio: '30%',
    operation: '',
  },
  {
    id: 3,
    type: '树',
    ratio: '20%',
    operation: '',
  },
])

// 植被类型表
const plantTypes = {
  grassSeed: [
    { label: '苜蓿', value: '苜蓿' },
    { label: '沙打旺', value: '沙打旺' },
    { label: '无芒麦草', value: '无芒麦草' },
    { label: '燕麦', value: '燕麦' },
    { label: '草木樨', value: '草木樨' },
    { label: '羊草', value: '羊草' },
    { label: '披碱草', value: '披碱草' },
    { label: '针茅', value: '针茅' },
    { label: '冰草', value: '冰草' },
    { label: '狗尾草', value: '狗尾草' },
  ],
  repairPlantingBed: [
    { label: '沙棘', value: '沙棘' },
    { label: '柠条', value: '柠条' },
    { label: '紫穗槐', value: '紫穗槐' },
    { label: '油蒿', value: '油蒿' },
    { label: '小叶锦鸡儿', value: '小叶锦鸡儿' },
    { label: '沙柳', value: '沙柳' },
    { label: '黄刺玫', value: '黄刺玫' },
    { label: '丁香', value: '丁香' },
    { label: '女贞', value: '女贞' },
    { label: '紫花洋槐', value: '紫花洋槐' },
    { label: '欧李', value: '欧李' },
    { label: '沙地柏', value: '沙地柏' },
    { label: '胡枝子', value: '胡枝子' },
    { label: '榆柳', value: '榆柳' },
    { label: '油松', value: '油松' },
    { label: '樟子松', value: '樟子松' },
    { label: '旱柳', value: '旱柳' },
    { label: '新疆杨', value: '新疆杨' },
    { label: '榆树', value: '榆树' },
    { label: '山杏', value: '山杏' },
    { label: '云杉', value: '云杉' },
    { label: '柳树', value: '柳树' },
    { label: '侧柏', value: '侧柏' },
    { label: '杜松', value: '杜松' },
    { label: '香花槐', value: '香花槐' },
    { label: '刺槐', value: '刺槐' },
    { label: '沙枣', value: '沙枣' },
  ],
}

// 获取草本数据
const getHerbaceousData = async () => {
  try {
    const response = await searchHerbage({
      patchId: props.patchInfo.fid,
    })
    if (response.code === 200) {
      tableData.value = response.data
    }
  } catch (error) {
    console.error('获取草本数据失败:', error)
  }
}

// 获取木本数据
const getWoodyData = async () => {
  try {
    const response = await searchWoodyPlant({
      patchId: props.patchInfo.fid,
    })
    if (response.code === 200) {
      tableData.value = response.data
    }
  } catch (error) {
    console.error('获取木本数据失败:', error)
  }
}

// 处理删除行
const handleDelete = (index) => {
  tableData.value.splice(index, 1)
  // 重新设置序号
  tableData.value.forEach((item, i) => {
    item.id = i + 1
  })
}

// 保存
const handleSubmit = () => {
  // 验证数据
  if (tableData.value.some((item) => !item.plantName || !item.plantDensity )) {
    ElMessage.error('请填写完整信息')
    return
  }
  // 发送请求保存数据
  saveData()
}

// 保存数据
const saveData = async () => {
  try {
    console.log(tableData.value)
    const response = await updateScheme({
      patchId: props.patchInfo.fid,
      schemeId: props.patchInfo.schemeId,
      repairScheme:{

      }
    })
    if (response.code === 200) {
      ElMessage.success('保存成功')
      // 关闭弹窗
      emit('close')
    }
  } catch (error) {
    console.error('保存数据失败:', error)
    ElMessage.error('保存失败')
  }
}

// 处理添加行
const handleAdd = () => {
  tableData.value.push({
    id: tableData.value.length + 1,
    plantName: '',
    plantDensity: '',
  })
}
// 生态修复方案
const schemeInfo = ref([])
onMounted(async () => {
  const res = await searchScheme({
    patchId: props.patchInfo.fid,
  })
  if (res.code === 200) {
    console.log(res.data)
    schemeInfo.value = res.data
  }
})
</script>

<style lang="less" scoped>
.edit {
  &-head {
    padding: 20px;
    &-content {
      display: flex;
      flex-direction: column;
      &-info {
        margin-bottom: 10px;
        color: #fff;
        font-size: 16px;
        &-name {
          font-weight: bold;
        }
        &-value {
          margin-left: 5px;
        }
      }
    }
  }
  &-bottom {
    &-collapse {
      height: 300px;
      overflow: auto;
      color: white;

      &-item {
        height: 50px;
        line-height: 50px;
      }
    }
  }
}
</style>
