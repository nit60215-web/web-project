<template>
  <el-dialog v-model="dialogVisible" width="600" class="dark-dialog">
    <template #header="{ close }">
      <div class="costom-header">
        <div>文件空间信息</div>
      </div>
    </template>
    <el-alert
      v-if="!isValidEpsg"
      style="margin-bottom: 12px"
      title="不支持的空间参考系"
      type="error"
    />
    <div class="info-container">
      <div class="info-section">
        <div class="info-grid">
          <div class="info-item">
            <label>文件名：</label>
            <span class="info-value">{{ fileInfo.fileName }}</span>
          </div>

          <div class="info-item">
            <label>坐标系：</label>
            <div class="coord-system">
              <span v-if="fileInfo.coordSystem" class="system-name">
                {{ fileInfo.coordSystem }}
                <span v-if="fileInfo.epsgCode" class="epsg-code">
                  (EPSG:{{ fileInfo.epsgCode }})
                </span>
              </span>
              <span v-else class="warning-text">未识别坐标系</span>
            </div>
          </div>

          <div class="info-item">
            <label>空间范围：</label>
            <div v-if="fileInfo.bbox" class="bbox-info">
              <div class="bbox-row">
                <span class="bbox-label">西 → 东：</span>
                {{ fileInfo.bbox[0].toFixed(4) }} -
                {{ fileInfo.bbox[2].toFixed(4) }}
              </div>
              <div class="bbox-row">
                <span class="bbox-label">南 → 北：</span>
                {{ fileInfo.bbox[1].toFixed(4) }} -
                {{ fileInfo.bbox[3].toFixed(4) }}
              </div>
            </div>
            <span v-else class="warning-text">无空间范围信息</span>
          </div>
        </div>
      </div>
    </div>
    <!-- <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" @click="dialogVisible = false">
          确定
        </el-button>
      </div>
    </template> -->
  </el-dialog>
</template>

<script setup>
import {ref, onUnmounted, onMounted, getCurrentInstance, computed} from "vue";
import { epsgs } from "@/utils/options";

const isValidEpsg = computed(() => {
  return epsgs.some((epsg) => epsg.value === fileInfo.value.epsgCode);
});

const epsgsInfo = computed(() => {
  return epsgs.map((epsg) => `${epsg.label}`).toString();
});

const dialogVisible = ref(false);
const fileInfo = ref({});
const show = (data) => {
  dialogVisible.value = true;
  fileInfo.value = data;
};

defineExpose({
  show,
});
</script>

<style lang="scss" scoped>
.info-container {
  border-radius: 6px;
}

.info-section {
  margin-bottom: 15px;
  h3 {
    color: #2c3e50;
    margin-bottom: 10px;
  }
}

.info-grid {
  // display: grid;
  // grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  // gap: 10px;
}

.info-item {
  background: #2c3e50;
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #2c3e50;
  box-shadow: 0 1px 3px rgba(255, 255, 255, 0.05);
  margin-bottom: 20px;
  label {
    display: block;
    color: #fff;
    font-weight: 500;
    margin-bottom: 5px;
  }
}

.system-name {
  color: orange;
  font-weight: 500;
}

.epsg-code {
  color: #718096;
  font-size: 14px;
  margin-left: 10px;
}

.warning-text {
  color: #e53e3e;
  font-style: italic;
}

.bbox-info {
  line-height: 1.6;
  .bbox-row {
    display: flex;
    justify-content: space-between;
  }
  .bbox-label {
    color: #718096;
    margin-right: 10px;
  }
}

.metadata-section {
  margin-top: 15px;
}

.toggle-btn {
  background: none;
  border: none;
  color: #4a5568;
  cursor: pointer;
  padding: 5px 10px;
  &:hover {
    text-decoration: underline;
  }
}

.metadata-content {
  background: white;
  padding: 10px;
  border-radius: 4px;
  max-height: 400px;
  overflow: auto;
  margin-top: 10px;
  font-family: monospace;
  font-size: 14px;
  line-height: 1.4;
}
</style>
