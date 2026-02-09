<template>
  <div class="upload-progress">
    <template v-if="uploadState == 1">
      <!-- <el-progress type="circle" :percentage="state.progress" /> -->
      <el-progress
        :percentage="props.percentage"
        :stroke-width="24"
        style="width: 600px"
        :text-inside="true"
      />

      <div class="upload-progress-txt">正在上传，请稍后...</div>
      <div class="upload-progress-memo">
        提示：上传过程中请勿关闭页面！上传的时长取决于您的文件大小和网络带宽。
        <!-- <el-link type="primary" @click="cancelUpload">取消上传</el-link> -->
      </div>
    </template>
    <template v-else-if="uploadState == 2">
      <el-icon :size="64" color="#67C23A">
        <CircleCheckFilled />
      </el-icon>
      <div class="upload-progress-txt">上传成功</div>
      <div class="upload-progress-memo">
        <el-button type="primary" plain @click="uploadAgain">
          继续上传
        </el-button>
        <el-button @click="cancel">关闭</el-button>
      </div>
    </template>

    <template v-else-if="uploadState == 3">
      <el-icon :size="64" color="#F56C6C">
        <CircleCloseFilled />
      </el-icon>
      <div class="upload-progress-txt">上传失败</div>
      <div class="upload-progress-memo">
        失败原因：
        <el-tooltip :content="props.errorMsg || '未知错误！'" placement="top">
          <div class="upload-progress-memo-msg">
            {{ props.errorMsg || "未知错误！" }}
          </div>
        </el-tooltip>
        &nbsp;&nbsp;

        <el-link type="primary" @click="handlePreStep">上一步</el-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import {ref, onUnmounted, onMounted, getCurrentInstance} from "vue";
const props = defineProps({
  uploadState: {
    type: [Number, String],
    default: 1,
  },
  errorMsg: {
    type: String,
    default: "未知错误，请稍后重试！",
  },
  percentage: {
    type: Number,
    default: 0,
  },
});

const { proxy } = getCurrentInstance();
const loading = ref(false);

const emits = defineEmits(["action"]);
const uploadAgain = () => {
  emits("action", "again");
};
const cancel = () => {
  emits("action", "close");
};
const cancelUpload = () => {};
const handlePreStep = () => {
  emits("action", "preStep");
};
</script>

<style lang="scss" scoped>
.upload-progress {
  display: flex;
  flex-direction: column;
  align-items: center;

  &-txt {
    margin-top: 12px;
    font-size: 16px;
    color: var(--el-text-color-primary);
  }

  &-memo {
    margin-top: 16px;
    font-size: var(--el-font-size-base);
    color: #909399;
    display: flex;
    align-items: center;

    a {
      margin: 0px 4px;
    }

    &-msg {
      max-width: 300px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
