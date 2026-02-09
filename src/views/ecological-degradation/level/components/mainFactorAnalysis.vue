<template>
  <el-dialog
    v-model="showIdentifyDialog"
    width="40%"
    class="dark-dialog"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="false">
    <template #header>
      <div class="dialog-title">退化等级评价</div>
    </template>
    <div class="identify-container">
      <!-- 步骤指示器 -->
      <div class="steps-container">
        <el-steps
          :active="currentStepIndex"
          finish-status="success"
          direction="horizontal"
          align-center
          class="custom-steps">
          <el-step
            v-for="(step, index) in steps"
            :key="index"
            :title="step.title">
            <template #title>
              <span style="font-size: 18px !important;">
                {{ step.title }}
              </span>
            </template>
            <template #icon>
              <el-icon
                v-if="index === currentStepIndex && isIdentifying"
                class="step-icon">
                <Loading />
              </el-icon>
            </template>
          </el-step>
        </el-steps>
      </div>

      <!-- 进度条 -->
      <div class="progress-container">
        <el-progress
          :percentage="progressPercentage"
          :color="progressColor"
          :stroke-width="15"
          :show-text="true"
          class="custom-progress"></el-progress>
      </div>

      <!-- 当前步骤文本 -->
      <div class="current-step-text">
        当前步骤：<br />
        <span class="step-description">{{ currentStepDescription }}</span>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { CircleCheck, Loading } from '@element-plus/icons-vue'

// 步骤配置
const steps = [
  { title: '疑似退化区域识别', description: '正在识别疑似退化区域...' },
  { title: '精准识别', description: '正在精准识别...' },
  { title: '聚类导出', description: '正在进行聚类导出...' },
]

// 弹窗控制属性
const showIdentifyDialog = ref(false)

const currentStepIndex = ref(0)
const progressPercentage = ref(0)
const isIdentifying = ref(false)

// 进度条颜色
const progressColor = ref('#ff9800') // 橙色

// 当前步骤描述
const currentStepDescription = computed(() => {
  if (currentStepIndex.value < steps.length) {
    return steps[currentStepIndex.value].description
  }
  return '识别完成'
})

// 定义事件发射器，用于通知父组件评价完成
const emit = defineEmits(['evaluate-completed'])

const startIdentify = () => {
  isIdentifying.value = true
  simulateProcess()
}

const cancelIdentify = () => {
  isIdentifying.value = false
  currentStepIndex.value = 0
  progressPercentage.value = 0
  showIdentifyDialog.value = false
}

const simulateProcess = () => {
  // 重置状态
  currentStepIndex.value = 0
  progressPercentage.value = 0

  const totalSteps = 3
  const targetPercentages = [33, 66, 100] // 每个阶段的目标百分比

  const interval = setInterval(() => {
    const currentTarget = targetPercentages[currentStepIndex.value]

    if (progressPercentage.value < currentTarget) {
      // 继续当前阶段
      progressPercentage.value += 1
    } else {
      // 当前阶段完成
      if (currentStepIndex.value < totalSteps - 1) {
        // 进入下一阶段
        currentStepIndex.value += 1
      } else {
        // 所有阶段完成
        clearInterval(interval)
        setTimeout(() => {
          showIdentifyDialog.value = false
          isIdentifying.value = false
          emit('evaluate-completed')
        }, 1000)
      }
    }
  }, 50)
}

// 暴露方法和属性给父组件
defineExpose({
  showIdentifyDialog,
  startIdentify,
  cancelIdentify,
})
</script>

<style scoped>
.identify-container {
  background-color: #0a1929;
  color: #c8c9cc;
  padding: 40px;
  border-radius: 8px;
  font-family: 'PangMen', Arial, sans-serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
}
.dialog-title {
  font-size: 24px;
  font-weight: bold;
  color: white;
  padding: 0 40px;
}
/* 步骤指示器容器 */
.steps-container {
  width: 100%;
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

/* 自定义步骤样式 */
.custom-steps {
  width: 100%;
  max-width: 700px;
  .step-icon {
    height: 100%;
    width: 100%;
  }
}

:deep(.is-process .el-step__icon svg) {
  animation: rotate 1.5s linear infinite;
}

@keyframes rotate {
  to {
    transform: rotate(360deg);
  }
}

/* 步骤项样式 */
:deep(.el-step__icon) {
  width: 50px;
  height: 50px;
  border-radius: 50%;
}

:deep(.el-step) {
  .el-step__title {
    color: #c8c9cc;
    font-size: 18px !important;
    font-weight: bold;
    margin-top: 10px;
  }

  &.is-process {
    .el-step__title {
      color: #00d361;
      font-size: 18px;
    }

    .el-step__icon {
      background-color: #00d361;
      color: white;
      border-color: #00d361;
      animation: rotate 1.5s linear infinite;
      width: 40px;
      height: 40px;
    }
  }

  &.is-success {
    .el-step__title {
      color: #67c23a;
    }

    .el-step__icon {
      background-color: #67c23a;
      color: white;
      border-color: #67c23a;
      width: 40px;
      height: 40px;
    }
  }

  &.is-wait {
    .el-step__title {
      color: #909399;
    }

    .el-step__icon {
      background-color: rgba(0, 211, 97, 0.1);
      color: #909399;
      border-color: rgba(0, 211, 97, 0.3);
      width: 40px;
      height: 40px;
    }
  }

  /* 步骤线样式 */
  .el-step__line {
    .el-step__line-inner {
      background-color: rgba(0, 211, 97, 0.3);
    }

    &.is-success {
      .el-step__line-inner {
        background-color: #67c23a;
      }
    }

    &.is-process {
      .el-step__line-inner {
        background-color: #00d361;
      }
    }
  }
}

/* 旋转动画 */
@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* 进度条容器 */
.progress-container {
  width: 100%;
  max-width: 600px;
}

/* 自定义进度条样式 */
.custom-progress {
  margin: 20px 0;
}

:deep(.el-progress) {
  .el-progress__text {
    color: #c8c9cc;
    font-size: 16px;
    font-weight: bold;
  }
}

/* 当前步骤文本样式 */
.current-step-text {
  font-size: 18px;
  color: #c8c9cc;
  text-align: center;
  margin-top: 10px;

  .step-description {
    color: #00d361;
    font-weight: bold;
    margin-left: 10px;
  }
}

/* 深色主题弹窗样式 */
.dark-dialog {
  --el-dialog-background-color: rgba(10, 25, 41, 0.98);
  --el-dialog-border-color: rgba(0, 211, 97, 0.6);
  --el-dialog-title-color: #ffffff;
  color: #c8c9cc;
  --el-dialog-header-padding: 20px 40px;
  --el-dialog-body-padding: 0;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(0, 211, 97, 0.3);
  margin-bottom: 0;
}

:deep(.el-dialog__title) {
  font-size: 24px;
  font-weight: bold;
  color: #00d361;
}

:deep(.el-dialog__body) {
  padding: 0;
  background-color: #0a1929;
}
</style>
