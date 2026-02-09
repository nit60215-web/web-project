<template>
  <el-form
    :model="infoForm"
    :rules="infoRules"
    ref="infoFormRef"
    label-width="120px">
    <template v-if="dataTypeValue == 0">
      <el-form-item label="数据生产日期" prop="dataTime">
        <el-date-picker
          v-model="infoForm.dataTime"
          type="date"
          placeholder="请选择日期"
          value-format="YYYY-MM-DD"
          @change="onDateChange" />
      </el-form-item>
      <el-form-item label="数据名称" prop="productName" v-show="false">
        <el-input
          :value="infoForm.productName"
          placeholder="选择日期后自动生成"
          maxlength="100" />
      </el-form-item>
    </template>
    <template v-else-if="dataTypeValue == 1">
      <el-form-item label="数据生产日期" prop="uavTime">
        <el-date-picker
          v-model="infoForm.uavTime"
          type="date"
          placeholder="请选择日期"
          value-format="YYYY-MM-DD"
          @change="onDateChange" />
      </el-form-item>
      <el-form-item label="数据名称" prop="uavName" v-show="false">
        <el-input
          :value="infoForm.uavName"
          placeholder="选择日期后自动生成"
          maxlength="100" />
      </el-form-item>
    </template>
    <template v-else-if="dataTypeValue == 2">
      <el-form-item label="数据生产日期" prop="dataTime">
        <el-date-picker
          v-model="infoForm.dataTime"
          type="date"
          placeholder="请选择日期"
          value-format="YYYY-MM-DD"
          @change="onDateChange" />
      </el-form-item>
      <el-form-item label="数据名称" prop="dataAutomaticName" v-show="false">
        <el-input
          :value="infoForm.dataAutomaticName"
          placeholder="选择日期后自动生成"
          maxlength="100" />
      </el-form-item>
      <el-form-item label="参量数据类型" prop="dataCode">
        <el-select
          v-model="infoForm.dataCode"
          @change="onDataCodeChange"
          placeholder="请选择参量数据类型">
          <el-option
            v-for="item in stclOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value" />
        </el-select>
      </el-form-item>
    </template>
    <template v-else-if="dataTypeValue == 3">
      <el-form-item label="调查日期" prop="investigateTime">
        <el-date-picker
          v-model="infoForm.investigateTime"
          type="date"
          placeholder="请选择日期"
          value-format="YYYY-MM-DD"
          @change="onDateChange" />
      </el-form-item>
      <el-form-item label="数据名称" prop="investigateAutomatic" v-show="false">
        <el-input
          :value="infoForm.investigateAutomatic"
          placeholder="选择日期后自动生成"
          maxlength="100" />
      </el-form-item>
      <el-form-item label="数据单位" prop="investigateUnit">
        <el-select
          v-model="infoForm.investigateUnit"
          placeholder="请选择调查数据单位"
          allow-create>
          <el-option label="mg/kg" value="mg/kg" />
          <el-option label="g/kg" value="g/kg" />
          <el-option label="mg/cm²" value="mg/cm²" />
          <el-option label="%" value="%" />
        </el-select>
      </el-form-item>
    </template>
    <template v-else-if="dataTypeValue == 4">
      <el-form-item label="数据日期" prop="produceTime">
        <el-date-picker
          v-model="infoForm.produceTime"
          type="date"
          placeholder="请选择日期"
          value-format="YYYY-MM-DD"
          @change="onDateChange" />
      </el-form-item>
      <el-form-item label="数据名称" prop="layerName" v-show="false">
        <el-input
          :value="infoForm.layerName"
          placeholder="选择日期后自动生成"
          maxlength="100" />
      </el-form-item>
    </template>
    <el-form-item label="选择文件" prop="fileName">
      <uploader
        :options="uploadOptions"
        :autoStart="false"
        class="uploader-block"
        ref="uploaderRef"
        @file-complete="fileComplete"
        @complete="complete"
        :onFileAdded="onFileAdded"
        @file-progress="fileProgress"
        @file-error="fileError"
        @file-success="fileSuccess">
        <uploader-unsupport></uploader-unsupport>
        <uploader-drop>
          <template v-if="state.uploadFile">
            <el-icon class="el-icon--upload">
              <Document />
            </el-icon>
            <div style="display: flex; align-items: center">
              <div class="file-name" :title="state.uploadFile.name">
                {{ state.uploadFile.name }}
              </div>
              <el-divider direction="vertical" />
              {{ parseFilesize(state.uploadFile.size) }}
              <el-divider direction="vertical" />
              <uploader-btn :single="true">重新选择</uploader-btn>
            </div>
          </template>
          <template v-else>
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div>
              拖动文件到这里 或者
              <uploader-btn :single="true">点击选择</uploader-btn>
            </div>
          </template>

          <!-- <uploader-btn :attrs="attrs">select images</uploader-btn> -->
          <!-- <uploader-btn :directory="true">select folder</uploader-btn> -->
        </uploader-drop>
        <!-- <uploader-list></uploader-list> -->
      </uploader>
      <div class="upload-tips">
        <div>*文件支持{{ acceptTips }}格式。</div>
        <div>
          *文件仅支持特定的参考系，错误的参考系可能导致无法正确的显示数据
        </div>
      </div>
      <el-alert
        show-icon
        v-if="state.alertShow"
        :title="state.alertMsg"
        type="warning"
        effect="dark"
        style="height: 38px; margin-top: 4px" />
    </el-form-item>
    <el-form-item label="EPSG代码" prop="epsgCode">
      <el-select
        filterable
        v-model="infoForm.epsgCode"
        placeholder="请选择拐点坐标系EPSG代码"
        :filter-method="epsgCodefilter">
        <el-option
          v-for="item in epsgsRef"
          :key="item.value"
          :label="item.label"
          :value="item.value">
          <span style="float: left">{{ item.label }}</span>
          <span
            style="
              float: right;
              color: var(--el-text-color-secondary);
              font-size: 13px;
            ">
            {{ item.value }}
          </span>
        </el-option>
      </el-select>
    </el-form-item>
    <template v-if="dataTypeValue == 1">
      <el-form-item label="备注" prop="uavNote">
        <el-input
          v-model="infoForm.uavNote"
          type="textarea"
          maxlength="10"
          :rows="4"
          show-word-limit
          placeholder="描述影像在矿区的大致位置"></el-input>
      </el-form-item>
    </template>
    <template v-if="dataTypeValue == 2">
      <!-- <el-form-item label="空间覆盖范围(bbox)" prop="spatialCoverage">
        <el-row :gutter="8">
          <el-col :span="12">
            <el-input v-model="bbox.minLon" placeholder="minX"></el-input>
          </el-col>
          <el-col :span="12" style="margin-bottom: 8px">
            <el-input v-model="bbox.minLat" placeholder="minY"></el-input>
          </el-col>
          <el-col :span="12">
            <el-input v-model="bbox.maxLon" placeholder="maxX"></el-input>
          </el-col>
          <el-col :span="12">
            <el-input v-model="bbox.maxLat" placeholder="maxY"></el-input>
          </el-col>
        </el-row>
      </el-form-item> -->
      <el-form-item label="分辨率(米)" prop="resolution">
        <el-input-number
          type="number"
          v-model="infoForm.resolution"
          controls-position="right"
          :step="0.1">
          <template #suffix>
            <span>米</span>
          </template>
        </el-input-number>
      </el-form-item>
    </template>
    <template v-if="dataTypeValue == 3">
      <el-form-item label="字段映射" required>
        <el-table :data="tableData" style="width: 100%" size="small">
          <el-table-column prop="sysKey" label="字段说明" />
          <el-table-column prop="csvKey" label="CSV字段">
            <template #default="scope">
              <el-select
                v-model="scope.row.csvKey"
                placeholder="请选择"
                style="width: 100%">
                <el-option
                  v-for="(name, index) in csvFileds"
                  :key="index"
                  :label="name"
                  :value="name" />
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </template>
    <template v-if="dataTypeValue == 4">
      <el-form-item label="备注" prop="produceNote" required>
        <el-input
          v-model="infoForm.produceNote"
          type="textarea"
          maxlength="10"
          :rows="2"
          show-word-limit
          placeholder="描述文件的具体名称，如：哈矿剥采排复边界"></el-input>
      </el-form-item>
    </template>
    <tiff-info-dialog ref="TiffInfoDialogRef"></tiff-info-dialog>
  </el-form>
</template>

<script setup>
import {
  ref,
  onUnmounted,
  onMounted,
  getCurrentInstance,
  computed,
  toRef,
  watch,
  reactive,
  nextTick,
} from 'vue'
import { Box, Upload, Select, WarningFilled } from '@element-plus/icons-vue'
import { dayjs } from 'element-plus'
import Papa from 'papaparse'
import {
  convertKeysToUnderscore,
  deepClone,
  fileToBlob,
  getFileExtension,
  parseFilesize,
  bboxToWkt,
  bboxToGeometry,
  generateMd5,
  objectToFormData,
} from '@/utils'
import { stclDataTypes, epsgs } from '@/utils/options'
import {
  addInvestigate,
  addInvestigateData,
  saveSatelliteAttr,
  saveUavsAttr,
} from '@/api/home/data-manage'
import { useGeoTIFFUploader } from '@/utils/GeoTIFFUploader.js'
import TiffInfoDialog from './tiff-info-dialog.vue'
import { getToken } from '@/utils/auth'
import {
  uploadLargeFile,
  uploadSatelliteData,
  uploadUavData,
  uploadEcologialData,
} from './upload.js'
import { uploadMineFile } from '@/api/home'

// 无人机数据
const uavMap = {
  '0201': '多光谱影像',
  '0202': '高光谱影像',
  '0203': '点云数据',
  '0204': '正射影像',
  '0205': '高程模型',
  '0206': '三维模型',
}
const { resolveTifFile, formattedMetadata } = useGeoTIFFUploader()

const epsgsRef = toRef(epsgs)

// const stclOptions=
const stclOptions = computed(() => {
  return stclDataTypes[infoForm.value.dataCategory]
})
const acceptExtName = ref([])
const { proxy } = getCurrentInstance()
const infoForm = ref({
  productName: '',
  dataSource: '01',
  fileName: '',
  productLevel: 'S2_SR_HARMONIZED_L2A',
  cloudCoverage: 19.6,
  uavName: '',
  saveType: '01', //先写死01 TIFF ,02 LAS,03 JPEG,04 3dtiles
  dataAutomaticName: '',
  epsgCode: '',
  produceTime: '',
  produceNote: '',
})
const bbox = ref({
  minLon: '94.603271484375',
  minLat: '43.857421875',
  maxLon: '94.74609375',
  maxLat: '43.956298828125',
})
const typeKey = ref('')
const csvFileds = ref([])
const epsgVisible = ref(true)

watch(
  () => bbox.value,
  (newValue, oldValue) => {
    if (!Object.keys(newValue).some((key) => !newValue[key])) {
      const geometry = bboxToGeometry([
        newValue.minLon,
        newValue.minLat,
        newValue.maxLon,
        newValue.maxLat,
      ])
      infoForm.value.spatialCoverage = JSON.stringify(geometry)
      console.log('spatialCoverage', infoForm.value.spatialCoverage)
    } else {
      infoForm.value.spatialCoverage = null
    }
  },
  {
    // immimmediate: true, // 立即执行
    deep: true,
  },
)
// watch(
//   () => typeKey.value,
//   (newValue, oldValue) => {
//     reset();
//   }
// );

// const infoRules = {
//   fileName: [{ required: true, message: '请选择上传文件' }],
//   dataTime: [{ required: true, message: '请选择影像拍摄日期' }],
//   epsgCode: [{ required: true, message: '请选择参考系代码' }],
//   uavTime: [{ required: true, message: '请选择影像拍摄日期' }],
//   uavNote: [
//     { required: true, message: '请输入文件备注' },
//     { min: 2, max: 10, message: '介于2到10个中文字符之间', trigger: 'blur' },
//   ],
//   // dataName: [{ required: true, message: "请选择参量数据类型" }],
//   dataCode: [{ required: true, message: '请选择参量数据类型' }],
//   resolution: [
//     { required: true, message: '请输入分辨率' },
//     { type: 'number', message: '请输入数字类型', min: 0 },
//   ],
//   spatialCoverage: [{ required: true, message: '请输入空间覆盖范围' }],
//   investigateTime: [{ required: true, message: '请选择调查日期' }],
//   investigateUnit: [{ required: true, message: '请选择调查数据单位' }],
//   bandSituation: [{ required: true, message: '请选择数据波段' }],
//   produceNote: [{ required: true, message: '请输入数据备注' }],
//   produceTime: [{ required: true, message: '请选择数据日期' }],
//   layerName: [{ required: true, message: '请输入数据名称' }],
// }
const infoRules = computed(() => {
  const rules = {
    fileName: [{ required: true, message: '请选择上传文件' }],
  }

  if (dataTypeValue.value === 0) {
    rules.dataTime = [{ required: true, message: '请选择影像拍摄日期' }]
    rules.epsgCode = [{ required: true, message: '请选择参考系代码' }]
  } else if (dataTypeValue.value === 1) {
    rules.uavTime = [{ required: true, message: '请选择影像拍摄日期' }]
    rules.uavNote = [
      { required: true, message: '请输入文件备注' },
      { min: 2, max: 10, message: '介于2到10个中文字符之间', trigger: 'blur' },
    ]
    rules.epsgCode = [{ required: true, message: '请选择参考系代码' }]
  } else if (dataTypeValue.value === 2) {
    rules.dataTime = [{ required: true, message: '请选择数据生产日期' }]
    rules.dataCode = [{ required: true, message: '请选择参量数据类型' }]
    rules.resolution = [
      { required: true, message: '请输入分辨率' },
      { type: 'number', message: '请输入数字类型', min: 0 },
    ]
    rules.epsgCode = [{ required: true, message: '请选择参考系代码' }]
  } else if (dataTypeValue.value === 3) {
    rules.investigateTime = [{ required: true, message: '请选择调查日期' }]
    rules.investigateUnit = [{ required: true, message: '请选择调查数据单位' }]
  } else if (dataTypeValue.value === 4) {
    rules.produceNote = [{ required: true, message: '请输入数据备注' }]
    rules.produceTime = [{ required: true, message: '请选择数据日期' }]
  }
  return rules
})
let productTypeValue, uploaderInstance
const dataTypeValue = ref(0)
const acceptTips = computed(() => {
  return acceptExtName.value.map((item) => `*.${item}`).toString()
})
const state = reactive({
  mineId: null,
  uploadFile: null,
  progress: 0,
  overtime: 0,
  complete: true,
  uploadCancel: false,
  uploadState: 0, // 0 未开始，1 上传中， 2 上传出错，3 上传被取消， 4上传成功
  errorMsg: '',
  alertShow: false,
  alertMsg: '',
})
const uploadOptions = reactive({
  target: () => {
    return interfaceUrls[dataTypeValue.value]
  },
  headers: {
    Authorization: getToken(),
  },
  testChunks: false, // 是否测试分片
  singleFile: true,
  autoStart: false,
  chunkSize: 1024 * 1024 * 1024 * 10, // 分块10个G，如果要分片上传，请注释掉这一行
  // totalChunks: 1, //文件被分成块的总数。
  simultaneousUploads: 1, // 支持同时上传数量
  query: (file, chunk) => {
    console.log({ file, chunk })
    // 除了卫星和无人机数据其它使用非切片上传
    if (!['0', '1'].includes(dataTypeValue.value)) {
      let params = deepClone(infoForm.value)
      // 驼峰变下划线，这里需要注意，后面可能不需要转换
      console.log('上传参数', params)
      return params
    } else {
      return {
        md5: infoForm.value.md5,
        chunkType: dataTypeValue.value == '0' ? `001` : '002',
      }
    }
  },
  withCredentials: true,
})

const tableData = ref([
  {
    id: 'longitude',
    csvKey: '',
    sysKey: '调查经度',
  },
  {
    id: 'latitude',
    csvKey: '',
    sysKey: '调查纬度',
  },
  {
    id: 'investigateValue',
    csvKey: '',
    sysKey: '调查值',
  },
])

onMounted(() => {
  if (!uploaderInstance) {
    uploaderInstance = proxy.$refs['uploaderRef'].uploader
    console.log('uploaderInstance', uploaderInstance)
  }
})
const saveTypeDict = {
  tif: '01',
  tiff: '01',
  las: '02',
  jpeg: '03',
  jpg: '03',
  zip: '04',
}
const epsgCodefilter = (key) => {
  if (key) {
    epsgsRef.value = epsgs.filter(
      (item) => item.label.includes(key) || item.value.toString().includes(key),
    )
  } else {
    epsgsRef.value = epsgs
  }
}
let csvDataList = []
const onFileAdded = async (file) => {
  const extName = getFileExtension(file.name)
  console.log(extName, file)
  // 每个文件都生成md5
  infoForm.value.md5 = generateMd5()
  // 无人机字段
  if (dataTypeValue.value == 1) infoForm.value.saveType = saveTypeDict[extName]
  if (dataTypeValue.value == 4) {
    state.uploadFile = file
    infoForm.value.fileName = file.name
    console.log(state.uploadFile, file)
    return
  }
  if (acceptExtName.value.includes(extName)) {
    // tiff文件上传
    if (acceptExtName.value.includes('tif')) {
      proxy.$modal.loading('正在读取，请稍后...')

      // 解析tif文件
      resolveTifFile(file.file)
        .then((tifInfo) => {
          console.log('解析结果', tifInfo)
          const { bbox, coordSystem, epsgCode } = tifInfo

          if (bbox && bbox.length === 4) {
            // wkt格式
            infoForm.value.spatialCoverage = JSON.stringify(
              bboxToGeometry(bbox),
            ) //bbox.toString();
            console.log('spatialCoverage', infoForm.value.spatialCoverage)
          } else {
            // state.alertShow = true;
            // state.alertMsg = "无法识别文件空间覆盖范围";
            proxy.$modal.msgWarning(`无法识别文件空间覆盖范围`)
            proxy.$modal.closeLoading()
            uploaderInstance.cancel()
            return
          }
          proxy.$refs['TiffInfoDialogRef'].show(tifInfo)
          const isValidEpsg = epsgs.some((epsg) => epsg.value === epsgCode)
          if (isValidEpsg) {
            // 如果是有效的 EPSG 代码，设置到 infoForm
            infoForm.value.epsgCode = epsgCode
          } else {
            // 如果不是有效的 EPSG 代码，弹出警告
            // proxy.$modal.msgWarning(`空间参考系无效`);
            infoForm.value.epsgCode = null
            proxy.$refs['infoFormRef'].resetFields(['epsgCode'])
            proxy.$modal.closeLoading()
            uploaderInstance.cancel()
            return
          }

          infoForm.value.fileName = file.name
          state.uploadFile = file
          proxy.$refs['infoFormRef'].validateField('fileName')
          proxy.$modal.closeLoading()
          proxy.$modal.msgSuccess(`文件读取成功！`)
        })
        .catch((message) => {
          state.alertShow = true
          state.alertMsg = message
          proxy.$modal.msgWarning(`读取TIFF文件失败`)
          proxy.$modal.closeLoading()
          uploaderInstance.cancel()
        })
    } else if (acceptExtName.value.includes('csv')) {
      Papa.parse(file.file, {
        header: true,
        skipEmptyLines: true,
        encoding: 'gb2312',
        complete: (result) => {
          // 解析完成后将数据存储到 tableData 中
          // this.tableData = result.data;
          // this.tableHeaders = Object.keys(result.data[0] || {});
          console.log('csv数据', result)
          csvDataList = result.data
          // tableData.value=
          // 仅支持3列
          if (result.meta.fields.length < 3) {
            state.alertShow = true
            state.alertMsg = 'CSV解析错误：数据列不能少于3列'
          } else {
            csvFileds.value = result.meta.fields
            state.uploadFile = file
            infoForm.value.fileName = file.name
            state.tableShow = true
          }
        },
        error: (error) => {
          state.alertShow = true
          state.alertMsg = 'CSV解析错误'
        },
      })
    } else {
      state.uploadFile = file
      infoForm.value.fileName = file.name
    }
  } else {
    proxy.$modal.msgWarning(`请选择正确格式的文件`)
    return false
  }
}
const emits = defineEmits(['upload-complete', 'upload-error', 'process'])
const complete = () => {}
const fileComplete = (rootFile) => {
  if (state.uploadState === 2) {
    emits('upload-error', state.errorMsg)
    return
  }
  let params = deepClone(infoForm.value)
  console.log('上传完毕', { rootFile, params })
  params = objectToFormData(params)
  if (dataTypeValue.value == '0') {
    saveSatelliteAttr(params)
      .then((res) => {
        emits('upload-complete')
      })
      .catch(() => {
        emits('upload-error', '上传失败！')
      })
  } else if (dataTypeValue.value == '1') {
    saveUavsAttr(params)
      .then((res) => {
        emits('upload-complete')
      })
      .catch(() => {
        emits('upload-error', '上传失败！')
      })
  } else {
    emits('upload-complete')
  }
}

const fileProgress = (rootFile, file, chunk) => {
  // state.progress = Number((uploaderInstance.progress() * 100).toFixed(2));
  // console.log("上传进度", uploaderInstance.progress());
  emits('process', uploaderInstance.progress())
}

const fileError = (rootFile, file, message, chunk) => {
  console.log('失败', { rootFile, file, message, chunk })
  try {
    const result = JSON.parse(message)
    emits('upload-error', result.message)
  } catch (error) {
    // state.errorMsg = message;
    emits('upload-error', '未知错误，请稍后重试！')
  }
  uploaderInstance.cancel()
  // state.alertShow = false;
  // state.errorMsg = message;
}

const fileSuccess = (rootFile, file, message, chunk) => {
  console.log('上传成功', { rootFile, file, message, chunk })
  const result = JSON.parse(message)
  if (result.code === 200) {
    console.log('上传成功', { rootFile, file, message, chunk })
    state.uploadState = 4
  } else {
    state.uploadState = 2
    uploaderInstance.cancel()
    state.errorMsg = result.msg
  }
}
const urlPrefix = '/api'
const interfaceUrls = [
  `${urlPrefix}/backend/uploadBigFile/chunk`,
  `${urlPrefix}/backend/uploadBigFile/chunk`,
  `${urlPrefix}/backend/ecological/upload`,
  `${urlPrefix}/mine/field/upload`,
  `${urlPrefix}/mine/productionData/upload`,
  `${urlPrefix}/backend/restoration/upload`,
]
let namePrefix = '',
  nameSuffix = ''

const initForm = (info) => {
  const { mineId, prefix, suffix, productType, satelliteType, dataType } = info
  console.log(info)
  // debugger
  namePrefix = prefix
  acceptExtName.value = suffix.split(',')
  infoForm.value.mineId = mineId
  dataTypeValue.value = dataType
  nameSuffix = mineId.substring(mineId.length - 4)
  typeKey.value = `${productType}${dataType}`
  const valueOf = dayjs().unix()
  const id = `${mineId}${productType}01${valueOf}`
  infoForm.value.spatialCoverage = null
  epsgVisible.value = true

  // 默认不切片（切片大小无限大）
  uploaderInstance.opts.chunkSize = 1024 * 1024 * 1024 * 10
  // 卫星数据
  if (dataType == 0) {
    // 卫星数据切片大小
    uploaderInstance.opts.chunkSize = 1 * 1024 * 1024

    infoForm.value.productType = productType
    infoForm.value.satelliteType = satelliteType
    infoForm.value.satelliteId = id
    productTypeValue = productType
    if (infoForm.value.dataTime)
      infoForm.value.productName = `${namePrefix}_${infoForm.value.dataTime}_${nameSuffix}`
  } else if (dataType == 1) {
    // 无人机数据切片大小
    uploaderInstance.opts.chunkSize = 1 * 1024 * 1024
    // 无人机数据
    infoForm.value.uavId = id
    if (infoForm.value.uavTime) {
      infoForm.value.uavName = `${namePrefix}_${infoForm.value.uavTime}_${nameSuffix}`
    }

    infoForm.value.dataType = productType

    if (infoForm.value.dataType === '0206') {
      // 三维模型写死
      infoForm.value.spatialCoverage =
        "{'type':'Polygon','coordinates':[[[111.192262, 39.783428],[111.185369, 39.709064],[111.326146, 39.705931],[111.322859, 39.78152],[111.192262, 39.783428]]]}"
    }

    // infoForm.value.saveType=
  } else if (dataType == 2) {
    infoForm.value.ecologicalId = id
    // 生态参量数据
    infoForm.value.dataCategory = productType
    infoForm.value.dataName = null
    if (infoForm.value.dataTime)
      infoForm.value.dataAutomaticName = `${namePrefix}_${infoForm.value.dataTime}_${nameSuffix}`
  } else if (dataType == 3) {
    infoForm.value.epsgCode = ''
    // 初始化外业调查相关字段
    csvFileds.value = []
    tableData.value = tableData.value.map((item) => ({ ...item, csvKey: '' }))
    // 外业调查数据
    infoForm.value.investigateType = productType
    infoForm.value.investigateName = namePrefix
    if (infoForm.value.investigateTime)
      infoForm.value.investigateAutomatic = `${namePrefix}_${infoForm.value.investigateTime}_${nameSuffix}`
  } else if (dataType == 4) {
    // 矿山生产数据
    infoForm.value.fileType = productType
    infoForm.value.produceType = '04' //先写死
    // debugger
    epsgVisible.value = ['0401', '0402'].includes(productType)
    // 没有epsgCode的默认为0，不然接口会报错
    if (!['0401', '0402'].includes(productType)) infoForm.value.epsgCode = '0'
    // if (infoForm.value.produceTime)
    //   infoForm.value.layerName = `${namePrefix}_${infoForm.value.produceTime}_${nameSuffix}`;
  } else if (dataType == 5) {
    // 矿山文件数据
    infoForm.value.fileType = productType
    infoForm.value.produceType = '05' //先写死
    acceptExtName.value = ['pdf']
  }

  // infoForm.value.productName = `${prefix}_`;
}

const onDateChange = (dateStr) => {
  if (dateStr) {
    // dateStr.replaceAll("-", "");
    let str = dateStr.replaceAll('-', '')
    infoForm.value.productName = `${namePrefix}_${str}_${nameSuffix}`
    infoForm.value.uavName = `${namePrefix}_${str}_${nameSuffix}`
    infoForm.value.dataAutomaticName = `${namePrefix}_${str}_${nameSuffix}`
    infoForm.value.investigateAutomatic = `${namePrefix}_${str}_${nameSuffix}`
    // infoForm.value.layerName = `${namePrefix}_${str}_${nameSuffix}`;
  }
}

const onDataCodeChange = (value) => {
  if (value) {
    const obj = stclOptions.value.find((item) => item.value == value)
    infoForm.value.dataName = obj?.label
  } else {
    infoForm.value.dataName = null
  }
}

const validateForm = () => {
  return new Promise((resolve, reject) => {
    proxy.$refs['infoFormRef'].validate((valid) => {
      if (valid) {
        resolve()
      } else {
        reject(new Error('表单验证失败'))
      }
    })
  })
}

// 修改 startUpload：不再包含验证！
const startUpload = () => {
  // 注意：这里不再 validate！由父组件保证已验证
  return new Promise((resolve, reject) => {
    if (dataTypeValue.value == 3) {
      // 外业调查数据
      if (tableData.value.some((item) => !item.csvKey)) {
        proxy.$modal.msgWarning(`请选择所有的字段映射！`)
        reject(new Error('字段映射未完成'))
        return
      }

      addInvestigate(infoForm.value)
        .then(async (res) => {
          state.uploadState = 4
          emits('upload-complete')
          resolve()
        })
        .catch((error) => {
          emits('upload-error', '提交失败')
          reject(error)
        })
    } else if (dataTypeValue.value == 4) {
      state.isUploading = true
      state.uploadState = 1
      const handleProgress = (progress) => {
        if (state.uploadState !== 3) {
          emits('process', progress)
        }
      }
      const formData = new FormData()
      console.log(state.uploadFile)
      formData.append('file', state.uploadFile.file)
      formData.append('mineFileType', infoForm.value.fileType)
      formData.append('mineId', infoForm.value.mineId)
      formData.append('mineFileName', state.uploadFile.file.name.split('.')[0])
      formData.append('produceTime', infoForm.value.produceTime)
      formData.append('produceNote', infoForm.value.produceNote)
      if (infoForm.value.epsgCode)
        formData.append('epsgCode', infoForm.value.epsgCode)
      uploadMineFile(formData)
        .then((uploadResult) => {
          console.log(uploadResult)
          if (uploadResult.code === 200) {
            state.uploadState = 4
            emits('upload-complete')
            resolve()
          } else {
            state.uploadState = 2
            const msg = uploadResult.error || '上传失败'
            emits('upload-error', msg)
            reject(new Error(msg))
          }
        })
        .catch((error) => {
          state.uploadState = 2
          emits('upload-error', error.message)
          reject(error)
        })
    } else {
      // 其他类型：使用 uploadLargeFile
      state.isUploading = true
      state.uploadState = 1

      const handleProgress = (progress) => {
        if (state.uploadState !== 3) {
          emits('process', progress)
        }
      }
      // const bucket = dataTypeValue.value == 0 ? 'satellite' : 'uav-file'
      let bucket = 'satellite'
      switch (dataTypeValue.value) {
        case '0':
          // 卫星数据
          bucket = 'satellite'
          break
        case '1':
          // 无人机数据
          bucket = 'uav-file'
          break
        case '2':
          bucket = 'inversion'
          break
      }
      console.log(dataTypeValue.value, infoForm.value, bucket)
      let {
        dataType,
        epsgCode,
        mineId,
        saveType,
        spatialCoverage,
        uavName,
        uavTime,
      } = infoForm.value
      let params = {
        dataType,
        epsgCode,
        mineId,
        saveType,
        spatialCoverage,
        uavName,
        uavTime,
      }
      let options = {
        bucketName: bucket,
        chunkSize: 64 * 1024 * 1024,
        onProgress: handleProgress,
      }
      let suffix = state.uploadFile.file.name.split('.').pop()
      console.log(suffix)
      if (bucket == 'uav-file') {
        options.fileName = `${uavMap[dataType]}_${dayjs(uavTime).format('YYYYMMDD')}_${mineId.slice(-4)}.${suffix}`
      }
      console.log(options)
      uploadLargeFile(state.uploadFile.file, options)
        .then(async (uploadResult) => {
          if (uploadResult.success) {
            console.log(bucket)
            // 对于卫星数据，上传文件成功后调用uploadSatelliteData
            if (bucket == 'satellite') {
              try {
                // 构建卫星数据上传参数
                const {
                  fileName,
                  uavName,
                  saveType,
                  dataAutomaticName,
                  dataName,
                  investigateAutomatic,
                  md5,
                  productType,
                  ...rest
                } = infoForm.value
                const satelliteParams = {
                  ...deepClone(rest),
                  productType: `00${productType}`,
                  minioBucketName: 'satellite',
                  minioFileName: uploadResult.fileName,
                }
                // 上传卫星数据属性信息
                await uploadSatelliteData(satelliteParams)
              } catch (satelliteError) {
                console.error('上传卫星数据失败:', satelliteError)
                state.uploadState = 2
                emits('upload-error', '上传卫星数据失败')
                reject(satelliteError)
                return
              }
            } else if (bucket == 'uav-file') {
              // 无人机数据
              try {
                // 构建无人机数据上传参数
                const {
                  dataType,
                  epsgCode,
                  mineId,
                  saveType,
                  spatialCoverage,
                  uavTime,
                  uavId,
                } = infoForm.value
                // 文件后缀
                let name = `${uavMap[dataType]}_${dayjs(uavTime).format('YYYYMMDD')}_${mineId.slice(-4)}`

                const uavParams = {
                  dataType,
                  epsgCode,
                  mineId,
                  saveType,
                  spatialCoverage,
                  uavName: name,
                  uavTime,
                  uavId,
                }
                console.log('无人机数据上传参数', uavParams)
                // 上传无人机数据属性信息
                await uploadUavData(uavParams)
              } catch (uavError) {
                console.error('上传无人机数据失败:', uavError)
                state.uploadState = 2
                emits('upload-error', '上传无人机数据失败')
                reject(uavError)
                return
              }
            } else if (bucket == 'inversion') {
              console.log(123)
              // 生态参量
              try {
                // 构建数据上传参数
                // 上传数据属性信息
                await uploadEcologialData(infoForm.value)
              } catch (inversionError) {
                console.error('上传外业调查数据失败:', inversionError)
                state.uploadState = 2
                emits('upload-error', '上传外业调查数据失败')
                reject(inversionError)
                return
              }
            }
            state.uploadState = 4
            emits('upload-complete')
            resolve()
          } else {
            state.uploadState = 2
            const msg = uploadResult.error || '上传失败'
            emits('upload-error', msg)
            reject(new Error(msg))
          }
        })
        .catch((error) => {
          state.uploadState = 2
          emits('upload-error', error.message)
          reject(error)
        })
        .finally(() => {
          state.isUploading = false
        })
    }
  })
}

const reset = () => {
  // debugger
  uploaderInstance.cancel()
  proxy.$refs['infoFormRef'].resetFields()
  state.uploadFile = null
  infoForm.value.productName = ''
  infoForm.value.uavName = ''
  infoForm.value.dataName = ''
}

const cancelUpload = () => {
  uploaderInstance.cancel()
}

defineExpose({ initForm, validateForm, startUpload, reset, cancelUpload })
</script>

<style lang="scss" scoped>
.upload-tips {
  margin-top: 4px;
  color: rgba($color: #000000, $alpha: 0.55);
  line-height: normal;
}

.uploader-block {
  width: 100%;
}
.file-name {
  max-width: 300px; /* 设置宽度 */
  white-space: nowrap;
  text-overflow: ellipsis;
  -o-text-overflow: ellipsis;
  overflow: hidden;
}
.uploader-drop {
  // height: 80px;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #fafafa;
  border-radius: 4px;

  .el-icon--upload {
    font-size: 54px;
    color: var(--el-text-color-placeholder);
  }

  div {
    text-align: center;
  }

  .uploader-btn {
    border: 0px;
    color: var(--el-color-primary);
  }

  .uploader-btn:hover {
    color: var(--el-color-primary-light-4);
    background-color: transparent;
  }
}
</style>
