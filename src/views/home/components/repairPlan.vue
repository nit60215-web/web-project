<template>
  <chart-card-layout class="chart" title="生态修复工程实时进度">
    <div class="carwar">
      <div class="thead flexTable">
        <span>工程名称</span>
        <span>工程进展</span>
      </div>
      <div class="tbody">
        <div class="scrollAuto">
          <div v-for="(item,val) in list" :key="val" class="flexTable" style="cursor: pointer;">
            <div>
              {{ item.projectName }}
            </div>
            <div>
              <el-steps :active="item.active" align-center finish-status="success" class="custom-steps">
                <el-step title="地貌重塑" description="8-1" />
                <el-step title="土壤重构" description="8-5" />
                <el-step title="植被重建" description="8-10" />
                <el-step title="养护" description="9-5" />
              </el-steps>
            </div>
          </div>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import { VideoPlay, DeleteFilled } from "@element-plus/icons-vue";
import { useScrollEle } from "@/components/common/scroll";
const { resetScroll } = useScrollEle('.miningSafetyBox3');
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";

const list = ref([
  {id: 1, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 1},
  {id: 2, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 2},
  {id: 3, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 3},
  {id: 4, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 4},
  {id: 5, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 1},
  {id: 6, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 4},
  {id: 7, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 1},
])

const emit = defineEmits(['addTrack','clearTrack']);

// 获取轨迹
const getTrack = (item) => {
  emit('addTrack',item)
}

// 清除轨迹
const removeTrack = (item) => {
  emit('clearTrack',item)
}
</script>

<style lang="less" scoped>
.chart {
  margin-top: 10px;
  flex: 2;
  .carwar {
    height: 100%;
    font-size: 16px;
    font-weight: 400;
    padding: 0 0 0 10px;
    flex: 1;
    position: relative;

    .thead {
      width: 360px;
      height: 40px;
      line-height: 50px;
      color: rgba(213, 219, 219, 1);
      border-bottom: 1px solid rgba(74, 95, 112, 1);
      font-size: 20px;
      font-family: 'PangMen';
      background: rgba(255, 255, 255, 0.05);
    }

    .tbody {
      height: calc(100% - 50px);
      overflow: auto;
      position: absolute;
      left: 10px;
      top: 40px;
      width: 360px;

      &::-webkit-scrollbar {
        width: 6px;
      }

      &::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
      }

      .scrollAuto {
        > div {
          width: 350px;
          height: 80px;
          opacity: 1;
          border-radius: 4px;
          color: rgba(237, 247, 255, 1);
          background: linear-gradient(90deg, rgba(218, 240, 225, 0.08) 0%, rgba(222, 250, 255, 0.2) 99.75%);
          margin-top: 10px;
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);

          &:hover {
            background: linear-gradient(90deg, rgba(218, 240, 225, 0.15) 0%, rgba(222, 250, 255, 0.25) 99.75%);
          }
        }
      }
    }

    .flexTable {
      display: flex;
      white-space: nowrap;
      > span {
        flex: 1;
        text-indent: 0px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      > span:nth-child(1) {
        max-width: 100px;
        text-align: center;
      }
      > span:nth-child(2) {
        min-width: 120px;
        text-align: center;
      }
      > div {
        flex: 1;
        text-indent: 0px;
        overflow: hidden;
      }
      > div:nth-child(1) {
        max-width: 100px;
        text-align: center;
        white-space: pre-wrap;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-left: 10px;
        box-sizing: border-box;
        font-size: 16px;
        font-weight: 500;
        color: #fff;
        font-family: 'PangMen';
      }
      > div:nth-child(2) {
        min-width: 120px;
        text-align: center;
        font-size: 10px;
        padding-top: 12px;
        box-sizing: border-box;
        white-space: nowrap;
      }
    }
  }
}

:deep(.custom-steps) {
  .el-step__title {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.8);
  }

  .el-step__description {
    font-size: 10px;
    color: rgba(255, 255, 255, 0.6);
  }

  .el-step__head {
    &.is-process {
      color: #00d2ff;
      border-color: #00d2ff;
    }

    &.is-finish {
      color: #67c23a;
      border-color: #67c23a;
    }
  }

  .el-step__line {
    background-color: rgba(255, 255, 255, 0.2);
  }
}
</style>
