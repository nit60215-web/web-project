<template>
  <el-dialog
    v-model="visible"
    class="dark-dialog"
    width="750px"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    @close="cancel"
    @opened="opened">
    <template #header="{ close }">
      <div class="actions">
        <el-button style="margin-top: 10px;" type="primary" size="small" @click="cancel">
          <el-icon><SwitchButton /></el-icon>&nbsp; 关闭
        </el-button>
      </div>
      <div class="costom-header">
        <div>上传数据</div>
      </div>
    </template>
    <el-steps :active="active" align-center finish-status="success">
      <el-step title="数据类型" description="选择上传的数据类型" />
      <el-step title="上传数据" description="选择文件及填写数据信息" />
      <el-step title="提交成功" description="查看上传结果" />
    </el-steps>
    <div class="form-block">
      <first-step ref="firstStepRef" v-show="active == 0"></first-step>
      <second-step
        ref="secondStepRef"
        v-show="active == 1"
        @upload-complete="uploadComplete"
        @upload-error="uploadError"
        @process="onProcess"></second-step>
      <upload-progress
        ref="uploadProgressRef"
        v-show="active == 2"
        :upload-state="uploadState"
        :error-msg="errorMsg"
        :percentage="percentage"
        @action="onAction"></upload-progress>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handlePreStep" v-if="active > 0 && active < 2">
          上一步</el-button
        >
        <el-button type="primary" @click="handleNextStep" v-if="active < 2">
          下一步
        </el-button>
        <el-button @click="cancel" v-if="active < 2">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
// import { addData, isDataExist } from "@/api/slope/data-manage";
import { ref, onUnmounted, onMounted, getCurrentInstance } from 'vue'
import FirstStep from './first-step.vue'
import SecondStep from './second-step.vue'
import UploadProgress from './upload-progress.vue'

const { proxy } = getCurrentInstance()
const visible = ref(false)
const loading = ref(false)
const active = ref(0)
// 1 上传中 2 上传成功 3 上传失败
const uploadState = ref(1)
const errorMsg = ref('未知错误，请稍后重试!')
const percentage = ref(0)
const show = () => {
  visible.value = true
}

const cancel = () => {
  active.value = 0
  visible.value = false
  uploadState.value = 1
}

const opened = () => {}
let refreshId
const handleNextStep = async () => {
  if (active.value == 0) {
    proxy.$refs['firstStepRef'].validate().then((data) => {
      refreshId = data.prefix
      active.value++
      proxy.$refs['secondStepRef'].reset()
      proxy.$refs['secondStepRef'].initForm(data)
    })
  } else if (active.value == 1) {
    // 1. 只验证，不上传
    await proxy.$refs["secondStepRef"].validateForm()

    // 2. ✅ 验证通过：立即切换到进度页
    active.value = 2
    uploadState.value = 1 // 上传中
    percentage.value = 0

    // 3. 后台启动上传（不阻塞 UI）
    await proxy.$refs["secondStepRef"].startUpload()
    // 实际上上传结果通过 emits 通知，这里可不做处理
    // proxy.$refs["secondStepRef"].startUpload().then((res) => {
    //   active.value++;
    // });
  }
}

const handlePreStep = () => {
  uploadState.value = 1
  active.value--
}

const uploadComplete = () => {
  uploadState.value = 2
}

const uploadError = (error) => {
  uploadState.value = 3
  errorMsg.value = error
}

const onProcess = (percent) => {
  percentage.value = Number((percent).toFixed(1))
}

const emits = defineEmits(['ok'])
const onAction = (action) => {
  percentage.value = 0
  switch (action) {
    case 'preStep':
      handlePreStep()
      proxy.$refs['secondStepRef'].cancelUpload()
      break
    case 'close':
      emits('ok', refreshId)
      cancel()
      break
    case 'again':
      proxy.$refs['firstStepRef'].reset()
      proxy.$refs['secondStepRef'].reset()
      active.value = 0
      uploadState.value = 1
      break
    default:
      break
  }
}

defineExpose({
  show,
})
</script>

<style lang="less" scoped>
.form-block {
  margin: 24px 16px;
}
.form-sub-title {
  display: flex;
  justify-content: space-between;
  // line-height: 38px;
  margin-bottom: 8px;
  margin-top: 24px;

  .title {
    font-size: 14px;
    color: var(--el-text-color-primary);
    font-weight: 550;
  }
}
</style>
