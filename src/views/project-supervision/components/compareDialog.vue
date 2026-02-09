<template>
  <el-dialog v-model="dialogVisible" class="dark-dialog" width="600" append-to-body :show-close="false" :close-on-click-modal="false" :close-on-press-escape="false">
    <template #header="{ close }">
      <div class="costom-header">
        <div>{{ props.compareName == 'roller'?'卷帘':'分屏' }}对比数据配置</div>
      </div>
    </template>
    <div class="photo" v-if="compareStore.compareName == 'roller'" style="height: 260px;">
      <el-form
        ref="ruleFormRef"
        :model="rollerDataForm"
        :rules="rollerRules"
        label-width="80px"
      >
        <!-- 左侧数据 -->
        <div class="left-data">
          <div>左侧数据：</div>
          <div>
            <el-form-item label="模型数据" prop="leftUavModelData">
              <el-select v-model="rollerDataForm.leftUavModelData" placeholder="请选择数据">
                <el-option
                  v-for="item in props.uavModelData"
                  :key="item.minioFileName"
                  :label="item.uavName"
                  :value="item.minioFileName"
                />
              </el-select>
            </el-form-item>
          </div>
        </div>
        <!-- 右侧数据 -->
        <div class="left-data" style="margin-top: 20px;">
          <div>右侧数据：</div>
          <div>
            <el-form-item label="模型数据" prop="rightUavModelData">
              <el-select v-model="rollerDataForm.rightUavModelData" placeholder="请选择数据">
                <el-option
                  v-for="item in props.uavModelData"
                  :key="item.minioFileName"
                  :label="item.uavName"
                  :value="item.minioFileName"
                />
              </el-select>
            </el-form-item>
          </div>
        </div>
      </el-form>
    </div>
    <div class="photo" v-else >
      <el-form
        ref="ruleFormRef"
        :model="dataForm"
        :rules="rules"
        label-width="80px"
      >
        <!-- 左侧数据 -->
        <div class="left-data">
          <div>左侧数据：</div>
          <div>
            <el-form-item label="卫星数据" prop="leftSatelliteData" v-if="props.name != '边坡角'">
              <el-select v-model="dataForm.leftSatelliteData" placeholder="请选择数据">
                <el-option
                  v-for="item in props.satelliteData"
                  :key="item.minioFileName"
                  :label="item.productName"
                  :value="item.minioFileName"
                />
              </el-select>
            </el-form-item>
            <br></br>
            <el-form-item label="模型数据" prop="leftUavModelData" v-if="props.name != '土地压占面积'">
              <el-select v-model="dataForm.leftUavModelData" placeholder="请选择数据">
                <el-option
                  v-for="item in props.uavModelData"
                  :key="item.minioFileName"
                  :label="item.uavName"
                  :value="item.minioFileName"
                />
              </el-select>
            </el-form-item>
          </div>
        </div>
        <!-- 右侧数据 -->
        <div class="left-data" style="margin-top: 20px;">
          <div>右侧数据：</div>
          <div>
            <el-form-item label="卫星数据" prop="rightSatelliteData" v-if="props.name != '边坡角'">
              <el-select v-model="dataForm.rightSatelliteData" placeholder="请选择数据">
                <el-option
                  v-for="item in props.satelliteData"
                  :key="item.minioFileName"
                  :label="item.productName"
                  :value="item.minioFileName"
                />
              </el-select>
            </el-form-item>
            <br></br>
            <el-form-item label="模型数据" prop="rightUavModelData" v-if="props.name != '土地压占面积'">
              <el-select v-model="dataForm.rightUavModelData" placeholder="请选择数据">
                <el-option
                  v-for="item in props.uavModelData"
                  :key="item.minioFileName"
                  :label="item.uavName"
                  :value="item.minioFileName"
                />
              </el-select>
            </el-form-item>
          </div>
        </div>
      </el-form>
    </div>
    <template #footer>
      <el-button type="primary" @click="startCompareBtn">开始对比</el-button>
      <el-button @click="cancel">取消</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { watch, ref, reactive, defineEmits, onMounted } from "vue";
import { getWMSUrl, get3DtilesUrl, getRgbTilesMetadata } from '@/api/home/index';
import useCompareStore from "@/store/modules/compare";
const compareStore = useCompareStore();

const props = defineProps({
  satelliteData: {
    type: Array,
    required: true,
  },
  uavModelData: {
    type: Array,
    required: true,
  },
  compareName: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  }
});
const emit = defineEmits(['startCompare','cancelCompare']);
const dialogVisible = ref(false);
const ruleFormRef = ref();
const leftOptions = [
  {value:'https://data.mars3d.cn/3dtiles/qx-gongdi-0918/tileset.json', label:'左侧测试数据'}
]
const rightOptions = [
  {value:'https://data.mars3d.cn/3dtiles/qx-gongdi-1108/tileset.json', label:'右侧测试数据'}
]

const rollerDataForm = ref({
  leftUavModelData: '',
  rightUavModelData: ''
})

const rollerRules = reactive({
  leftUavModelData: [
    { required: true, message: '请选择左侧模型数据', trigger: 'blur' }
  ],
  rightUavModelData: [
    { required: true, message: '请选择右侧模型数据', trigger: 'blur' }
  ]
})

const dataForm = ref({
  leftSatelliteData: '',
  leftUavModelData: '',
  rightSatelliteData: '',
  rightUavModelData: '',
})

const rules = reactive({
  leftSatelliteData: [
    { required: true, message: '请选择左侧卫星数据', trigger: 'blur' }
  ],
  leftUavModelData: [
    { required: true, message: '请选择左侧模型数据', trigger: 'blur' }
  ],
  rightSatelliteData: [
    { required: true, message: '请选择右侧卫星数据', trigger: 'blur' }
  ],
  rightUavModelData: [
    { required: true, message: '请选择右侧模型数据', trigger: 'blur' }
  ]
})

watch(() => props.name,
  (newVal, oldVal) => {
    reset()
  },
)

const show = () => {
  dialogVisible.value = true;
};

function startCompareBtn() {
  // 简单的客户端验证
  // if (!dataForm.value.leftData || !dataForm.value.rightData) {
  //   alert('请选择左侧和右侧数据')
  //   return
  // }
  
  if (compareStore.compareName == 'roller') { // 卷帘对比
    let leftUrls = {
      satelliteUrl: '',
      modelUrl: '',
    }
    let rightUrls = {
      satelliteUrl: '',
      modelUrl: '',
    }
    const leftUavData = get3DtilesUrl({ minioFileName: rollerDataForm.value.leftUavModelData })
    const rightUavData = get3DtilesUrl({ minioFileName: rollerDataForm.value.rightUavModelData })
    Promise.all([leftUavData,rightUavData]).then(res=>{
      leftUrls.modelUrl = res[0].data
      rightUrls.modelUrl = res[1].data
      emit('startCompare', leftUrls, rightUrls)
    })
  } else { // 双屏对比
    let dataNameObj = {
      leftModelName: '',
      rightModelName: '',
    }
    let leftUrls = {
      satelliteUrl: '',
      satelliteObj: {},
      modelUrl: '',
    }
    let rightUrls = {
      satelliteUrl: '',
      satelliteObj: {},
      modelUrl: '',
    }
    if (props.name == '边坡角') {
      props.uavModelData.forEach(item=>{
        if (dataForm.value.leftUavModelData == item.minioFileName) {
          dataNameObj.leftModelName = item.uavName
        }
        if (dataForm.value.rightUavModelData == item.minioFileName) {
          dataNameObj.rightModelName = item.uavName
        }
      })
      const leftUavData = get3DtilesUrl({ minioFileName: dataForm.value.leftUavModelData })
      const rightUavData = get3DtilesUrl({ minioFileName: dataForm.value.rightUavModelData })
      Promise.all([leftUavData,rightUavData]).then(res=>{
        leftUrls.modelUrl = res[0].data
        rightUrls.modelUrl = res[1].data
        emit('startCompare', leftUrls, rightUrls, dataNameObj)
      })
    } else if (props.name == '土地压占面积') {
      props.satelliteData.forEach(item=>{
        if (dataForm.value.leftSatelliteData == item.minioFileName) {
          dataNameObj.leftModelName = item.productName
        }
        if (dataForm.value.rightSatelliteData == item.minioFileName) {
          dataNameObj.rightModelName = item.productName
        }
      })
      const leftRgbData = getRgbTilesMetadata({minioObjectName: dataForm.value.leftSatelliteData.split('.')[0]})
      const rightRgbData = getRgbTilesMetadata({minioObjectName: dataForm.value.rightSatelliteData.split('.')[0]})
      Promise.all([leftRgbData,rightRgbData]).then(res=>{
        // 左边数据
        leftUrls.satelliteUrl = `https://www.cumthuance.top:444/rgb-fusion-slices/${dataForm.value.leftSatelliteData.replace('.tif','')}`
        leftUrls.satelliteObj = res[0].data
        // 右边数据
        rightUrls.satelliteUrl = `https://www.cumthuance.top:444/rgb-fusion-slices/${dataForm.value.leftSatelliteData.replace('.tif','')}`
        rightUrls.satelliteObj = res[1].data
        emit('startCompare', leftUrls, rightUrls, dataNameObj)
      })
    } else {
      const leftUavData = get3DtilesUrl({ minioFileName: dataForm.value.leftUavModelData })
      const rightUavData = get3DtilesUrl({ minioFileName: dataForm.value.rightUavModelData })
      const leftRgbData = getRgbTilesMetadata({minioObjectName: dataForm.value.leftSatelliteData.split('.')[0]})
      const rightRgbData = getRgbTilesMetadata({minioObjectName: dataForm.value.rightSatelliteData.split('.')[0]})
      Promise.all([leftRgbData,rightRgbData,leftUavData,rightUavData]).then(res=>{
        // 左边数据
        leftUrls.satelliteUrl = `https://www.cumthuance.top:444/rgb-fusion-slices/${dataForm.value.leftSatelliteData.replace('.tif','')}`
        leftUrls.satelliteObj = res[0].data
        leftUrls.modelUrl = res[2].data
        // 右边数据
        rightUrls.satelliteUrl = `https://www.cumthuance.top:444/rgb-fusion-slices/${dataForm.value.leftSatelliteData.replace('.tif','')}`
        rightUrls.satelliteObj = res[1].data
        rightUrls.modelUrl = res[3].data

        emit('startCompare', leftUrls, rightUrls)
      })
    }
  }
  dialogVisible.value = false;
}

function cancel() {
  dialogVisible.value = false;
  reset();
  emit('cancelCompare')
}

function reset() {
  rollerDataForm.value = {
    leftUavModelData: '',
    rightUavModelData: ''
  }
  dataForm.value = {
    leftSatelliteData: '',
    leftUavModelData: '',
    rightSatelliteData: '',
    rightUavModelData: ''
  }
}

defineExpose({
  show,
  reset
});
</script>

<style lang="scss" scoped>
.photo {
  margin-top: 50px;
  margin: 10px 16px;
  .left-data {
    >:nth-child(1) {
      font-family: PangMen;
      font-size: 20px;
      color: #fff;
      margin-bottom: 10px;
    }
    >:nth-child(2) {
      padding: 20px 20px 10px 20px;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
    }
  }
}
</style>
<style>
.el-carousel__item {
  height: auto;
}
</style>
