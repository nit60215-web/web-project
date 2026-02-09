<template>
  <div class="diagnosis-area">
    <div class="evaluation-area-selector">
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
        <div class="selector-text">评价区域选择</div>
      </div>

      <!-- 手动确定边界下拉选择 -->
      <el-select
        v-model="boundaryType"
        class="dropdown-item select-item"
        @change="handleBoundaryTypeChange"
        placeholder="选择边界类型"
        size="large"
        style="width: 180px;">
        <el-option
          label="使用默认边界"
          value="default"
        />
        <el-option
          label="手动确定边界"
          value="manual"
        />
      </el-select>

      <!-- 手动确定边界时显示的按钮 -->
      <template v-if="boundaryType === 'manual'">
        <!-- 绘制边界按钮 -->
        <div class="selector-item button-item draw-button">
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
            <path d="M12 20h9"></path>
            <path
              d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
          </svg>
          绘制边界
        </div>

        <!-- 上传边界文件按钮 -->
        <div class="selector-item button-item upload-button">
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
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          上传边界文件
        </div>
      </template>

      <!-- 确认评价区域按钮 -->
      <div
        class="selector-item button-item confirm-button"
        @click="handleConfirmEvaluationArea">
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
        确认评价区域
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// 定义emit事件
const emit = defineEmits(['boundary-type-change', 'confirm-evaluation-area'])

// 边界选择方式：default-使用默认边界，manual-手动确定边界
const boundaryType = ref('default')

// 处理下拉菜单选择
const handleBoundaryTypeChange = (command) => {
  boundaryType.value = command
  // 向父组件发送边界类型变化事件
  emit('boundary-type-change', command)
}

// 处理确认评价区域按钮点击
const handleConfirmEvaluationArea = () => {
  // 向父组件发送确认评价区域事件
  emit('confirm-evaluation-area')
}
</script>

<style lang="less" scoped>
.diagnosis-area {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 20px;
  box-sizing: border-box;
}

.evaluation-area-selector {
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

/* 下拉菜单样式 */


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

/* 绘制边界按钮 */
.draw-button {
  background: linear-gradient(135deg, #00d361, #00b853);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #00c853, #00a845);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(0, 211, 97, 0.3);
  }
}

/* 上传边界文件按钮 */
.upload-button {
  background: linear-gradient(135deg, #ff9800, #f57c00);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #fb8c00, #ef6c00);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(255, 152, 0, 0.3);
  }
}

/* 确认评价区域按钮 */
.confirm-button {
  background: linear-gradient(135deg, #00bcd4, #00acc1);
  color: #ffffff;

  &:hover {
    background: linear-gradient(135deg, #00acc1, #0097a7);
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(0, 188, 212, 0.3);
  }
}

/* 下拉菜单样式 */
:deep(.el-dropdown-menu) {
  background: rgba(10, 25, 41, 0.98);
  border: 1px solid rgba(0, 211, 97, 0.4);
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

:deep(.el-dropdown-item) {
  color: rgba(200, 201, 204, 0.9);
  background: transparent;
  transition: all 0.3s ease;
  padding: 10px 16px;

  &:hover {
    background: rgba(0, 211, 97, 0.15);
    color: #00d361;
  }

  &:focus {
    background: rgba(0, 211, 97, 0.2);
    color: #00d361;
  }
}
</style>
