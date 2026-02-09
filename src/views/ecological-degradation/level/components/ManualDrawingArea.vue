<template>
  <chart-card-layout class="chart" title="评价区域">
    <div class="manual-drawing-area">
      <!-- 顶部标题和操作按钮 -->
      <div class="drawing-header">
        <h3>手动绘制评价区域</h3>
      </div>

      <!-- 选项卡 -->
      <div class="drawing-tabs">
        <el-button type="primary" class="tab-item active">新增区域</el-button>
        <el-button type="success" class="tab-item">绘制选中区域</el-button>
      </div>

      <!-- 评价区域表格 -->
      <div class="drawing-table">
        <el-table
          :data="tableData"
          stripe
          style="width: 100%; height: 100%"
          size="small">
          <el-table-column
            prop="id"
            label="序号"
            width="60"
            align="center"></el-table-column>
          <el-table-column
            prop="name"
            label="区域名称"
            min-width="120"
            align="left"></el-table-column>
          <el-table-column
            prop="area"
            label="面积(公顷)"
            width="120"
            align="center"></el-table-column>
          <el-table-column
            prop="status"
            label="状态"
            width="120"
            align="center"></el-table-column>
          <el-table-column label="操作" width="120" align="center">
            <template #default="scope">
              <el-button
                type="primary"
                size="small"
                class="table-btn edit-btn"
                @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button
                type="danger"
                size="small"
                class="table-btn delete-btn"
                @click="handleDelete(scope.row)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 底部状态栏 -->
      <div class="drawing-footer">
        <div class="footer-item">
          已绘制区域：{{ drawnCount }} / {{ totalCount }}
        </div>
        <div class="footer-item">总面积：{{ totalArea }} 公顷</div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { ref, computed } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'

// 表格数据
const tableData = ref([
  {
    id: 1,
    name: '评价区域2',
    area: '-',
    status: '未绘制',
  },
])

// 计算已绘制区域数量
const drawnCount = computed(() => {
  return tableData.value.filter((item) => item.status !== '未绘制').length
})

// 计算总区域数量
const totalCount = computed(() => {
  return tableData.value.length
})

// 计算总面积
const totalArea = computed(() => {
  const areas = tableData.value
    .map((item) => parseFloat(item.area) || 0)
    .filter((area) => !isNaN(area))
  return areas.reduce((sum, area) => sum + area, 0).toFixed(1)
})

// 编辑操作
const handleEdit = (row) => {
  console.log('编辑区域:', row)
}

// 删除操作
const handleDelete = (row) => {
  console.log('删除区域:', row)
}
</script>

<style lang="less" scoped>
.chart{
  height: 100%;
}
.manual-drawing-area {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(10, 25, 41, 0.95);
  color: #ffffff;
  padding: 10px;
  box-sizing: border-box;
  position: relative;

  /* 左侧操作栏 */
  .left-actions {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 0 10px;
    z-index: 10;

    .action-item {
      width: 30px;
      height: 30px;
      background: rgba(0, 211, 97, 0.3);
      border: 1px solid rgba(0, 211, 97, 0.6);
      border-radius: 4px;
      color: #00d361;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;

      &:hover {
        background: rgba(0, 211, 97, 0.5);
        transform: scale(1.1);
      }
    }
  }

  /* 顶部标题和操作 */
  .drawing-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 15px;
    background: rgba(0, 211, 97, 0.1);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 6px;
    margin-bottom: 15px;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: bold;
      color: #00d361;
    }

    .header-actions {
      display: flex;
      gap: 10px;

      .action-btn {
        padding: 6px 12px;
        background: rgba(0, 211, 97, 0.2);
        border: 1px solid rgba(0, 211, 97, 0.4);
        border-radius: 4px;
        color: #00d361;
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background: rgba(0, 211, 97, 0.3);
        }

        &.prev-btn {
          background: rgba(0, 211, 97, 0.1);
          color: rgba(0, 211, 97, 0.7);
        }
      }
    }
  }

  /* 选项卡 */
  .drawing-tabs {
    display: flex;
    gap: 2px;
    margin-bottom: 15px;
    background: rgba(26, 47, 74, 0.8);
    padding: 4px;
    border-radius: 6px;

    .tab-item {
      flex: 1;
      padding: 8px;
      text-align: center;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s ease;
      color: rgba(200, 201, 204, 0.7);

      &.active {
        background: rgba(0, 211, 97, 0.2);
        color: #00d361;
        font-weight: bold;
      }

      &:hover {
        color: #00d361;
      }
    }
  }

  /* 表格区域 */
  .drawing-table {
    flex: 1;
    background: rgba(26, 47, 74, 0.8);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 15px;
    height: calc(100% - 140px);

    /* Element Plus Table 样式适配 */
    :deep(.el-table) {
      background: transparent;
      color: rgba(200, 201, 204, 0.9);
      height: 100%;
    }

    :deep(.el-table__header-wrapper) {
      background: rgba(0, 211, 97, 0.1);
    }

    :deep(.el-table__header tr) {
      background: transparent;
    }

    :deep(.el-table__header th) {
      background: transparent;
      border-bottom: 1px solid rgba(0, 211, 97, 0.3);
      color: rgba(0, 211, 97, 0.8);
      font-weight: bold;
      padding: 10px 0;
    }

    :deep(.el-table__body tr) {
      background: rgba(26, 47, 74, 0.8);
      border-bottom: 1px solid rgba(0, 211, 97, 0.2);
      transition: all 0.3s ease;
    }

    :deep(.el-table__body tr:hover) {
      background: rgba(0, 211, 97, 0.1);
    }

    :deep(.el-table__body td) {
      background: transparent;
      border-bottom: 1px solid rgba(0, 211, 97, 0.2);
      color: rgba(200, 201, 204, 0.9);
      padding: 12px 0;
    }

    /* 斑马纹样式 */
    :deep(.el-table--striped .el-table__body tr.el-table__row--striped) {
      background: rgba(0, 211, 97, 0.05);
    }

    /* 表格边框 */
    :deep(.el-table__inner-wrapper) {
      border-right: 1px solid rgba(0, 211, 97, 0.2);
    }

    /* 表格滚动条 */
    :deep(.el-table__body-wrapper) {
      overflow-y: auto;
    }

    :deep(.el-table__body-wrapper::-webkit-scrollbar) {
      width: 8px;
      background: rgba(0, 211, 97, 0.1);
    }

    :deep(.el-table__body-wrapper::-webkit-scrollbar-track) {
      background: rgba(0, 211, 97, 0.1);
    }

    :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb) {
      background: rgba(0, 211, 97, 0.5);
      border-radius: 4px;
    }

    :deep(.el-table__body-wrapper::-webkit-scrollbar-thumb:hover) {
      background: rgba(0, 211, 97, 0.7);
    }

    /* 表格按钮样式 */
    .table-btn {
      margin: 0 2px;
      padding: 4px 8px;
      font-size: 12px;
      transition: all 0.3s ease;
    }

    .edit-btn {
      background: rgba(33, 150, 243, 0.3);
      border: 1px solid rgba(33, 150, 243, 0.5);
      color: #64b5f6;

      &:hover {
        background: rgba(33, 150, 243, 0.4);
      }
    }

    .delete-btn {
      background: rgba(244, 67, 54, 0.3);
      border: 1px solid rgba(244, 67, 54, 0.5);
      color: #ef9a9a;

      &:hover {
        background: rgba(244, 67, 54, 0.4);
      }
    }
  }

  /* 底部状态栏 */
  .drawing-footer {
    display: flex;
    justify-content: space-between;
    padding: 12px 15px;
    background: rgba(0, 211, 97, 0.1);
    border: 1px solid rgba(0, 211, 97, 0.3);
    border-radius: 6px;

    .footer-item {
      font-size: 14px;
      color: rgba(200, 201, 204, 0.9);
      font-weight: 500;

      span {
        color: #00d361;
      }
    }
  }
}
</style>
