<template>
  <div class="reference-ecosystem">
    <div class="reference-ecosystem-selector">
      <div class="selector-item location">
        <div class="selector-icon">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
        </div>
        <div class="selector-text">参照生态系统识别</div>
      </div>

      <!-- 上一步按钮 -->
      <div
        class="selector-item button-item prev-button"
        @click="handlePrevStep">
        <svg
          class="button-icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        上一步
      </div>

      <!-- 开始识别按钮 -->
      <div
        v-if="!isIdentifyCompleted"
        class="selector-item button-item start-button"
        @click="handleStartIdentify">
        <svg
          class="button-icon"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        开始识别
      </div>

      <!-- 识别完成后的按钮组 -->
      <template v-else>
        <div
          class="selector-item button-item complete-button"
          @click="handleIdentifyComplete">
          <svg
            class="button-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          识别完成
        </div>
        <div
          class="selector-item button-item reidentify-button"
          @click="handleReidentify">
          <svg
            class="button-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path
              d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
          重新识别
        </div>
        <div
          class="selector-item button-item adjust-button"
          @click="handleAdjustParams">
          <svg
            class="button-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          调整参数
        </div>
        <div
          class="selector-item button-item confirm-button"
          @click="handleConfirmIdentify">
          <svg
            class="button-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          确认识别结果
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 定义emit事件
const emit = defineEmits([
  'prev-step',
  'start-identify',
  'identify-complete',
  'reidentify',
  'adjust-params',
  'confirm-identify',
])

// 识别完成状态
const isIdentifyCompleted = ref(false)

// 处理上一步按钮点击
const handlePrevStep = () => {
  emit('prev-step')
}

// 处理开始识别按钮点击
const handleStartIdentify = () => {
  emit('start-identify')
}

// 处理识别完成按钮点击
const handleIdentifyComplete = () => {
  emit('identify-complete')
}

// 处理重新识别按钮点击
const handleReidentify = () => {
  isIdentifyCompleted.value = false
  emit('reidentify')
}

// 处理调整参数按钮点击
const handleAdjustParams = () => {
  emit('adjust-params')
}

// 处理确认识别结果按钮点击
const handleConfirmIdentify = () => {
  emit('confirm-identify')
}

// 暴露方法给父组件
defineExpose({
  setIdentifyCompleted: (value) => {
    isIdentifyCompleted.value = value
  },
})
</script>

<style lang="less" scoped>
.reference-ecosystem {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 20px;
  box-sizing: border-box;
}

.reference-ecosystem-selector {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(10, 25, 41, 0.95);
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid rgba(0, 211, 97, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.selector-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
}

/* 位置选择器样式 */
.location {
  background: linear-gradient(
    135deg,
    rgba(0, 211, 97, 0.15),
    rgba(0, 176, 80, 0.1)
  );
  border: 1px solid rgba(0, 211, 97, 0.4);
  gap: 8px;
  font-weight: bold;

  .selector-icon {
    color: #00d361;
  }

  .selector-text {
    color: #00d361;
  }
}

/* 按钮样式 */
.button-item {
  gap: 8px;
  font-weight: bold;
  border: none;
  padding: 10px 20px;

  .button-icon {
    width: 18px;
    height: 18px;
  }
}

/* 上一步按钮 */
.prev-button {
  background: linear-gradient(135deg, #6c757d, #5a6268);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #5a6268, #495057);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(108, 117, 125, 0.3);
  }
}

/* 开始识别按钮 */
.start-button {
  background: linear-gradient(135deg, #00d361, #00b853);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #00b853, #00a045);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(0, 211, 97, 0.3);
  }
}

/* 识别完成按钮 */
.complete-button {
  background: linear-gradient(135deg, #00d361, #00b853);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #00b853, #00a045);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(0, 211, 97, 0.3);
  }
}

/* 重新识别按钮 */
.reidentify-button {
  background: linear-gradient(135deg, #ff9800, #f57c00);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #f57c00, #ef6c00);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(255, 152, 0, 0.3);
  }
}

/* 调整参数按钮 */
.adjust-button {
  background: linear-gradient(135deg, #2196f3, #1976d2);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #1976d2, #1565c0);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(33, 150, 243, 0.3);
  }
}

/* 确认识别结果按钮 */
.confirm-button {
  background: linear-gradient(135deg, #9c27b0, #7b1fa2);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #7b1fa2, #6a1b9a);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(156, 39, 176, 0.3);
  }
}
</style>
