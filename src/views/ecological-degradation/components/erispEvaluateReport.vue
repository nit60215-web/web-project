<template>
  <chart-card-layout class="chart" title="生态质量评价报告" >
    <div class="carwar" >
      <div class="thead flexTable">
          <span>报告名称</span>
          <span>生成时间</span>
      </div>
      <div class="tbody">
        <div class="scrollAuto">
          <div v-for="(item,val) in list" :key="val" class="flexTable" style="cursor: pointer;">
            <div>
              {{ item.projectName }}
            </div>
            <div>
              {{ item.createDate }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="btn-div">
      <div>生成生态质量评价报告</div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import { VideoPlay, DeleteFilled } from "@element-plus/icons-vue";
import { useScrollEle } from "@/components/common/scroll";
const { resetScroll } = useScrollEle('.miningSafetyBox3');
import ChartCardLayout from "@/components/ChartCardLayout.vue";
const list = ref([
  {id: 1, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 1},
  {id: 2, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 2},
  {id: 3, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 3},
  {id: 4, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 4},
  {id: 5, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 1},
  {id: 6, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 4},
  {id: 7, projectName:'黑岱沟边坡修复工程', createDate: '2024-12-15', active: 1},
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
  .carwar{
    height: 100%;
    font-size: 16px;
    font-weight: 400;
    flex: 1;
    position: relative;
    .thead{
      width: 350px;
      height: 40px;
      line-height: 50px;
      color: rgba(213, 219, 219, 1);
      border-bottom: 1px solid rgba(74, 95, 112, 1);
      font-size: 18px;
      font-family: 'PangMen';
    }
    .tbody{
      height: calc(100% - 40px);
      overflow: auto;
      position: absolute;
      left: 0px;
      top: 40px;
      .scrollAuto{
        >div{
          width: 350px;
          height: 34px;
          opacity: 1;
          border-radius: 2px;
          color: rgba(237, 247, 255, 1);
          background: linear-gradient(90deg, rgba(218, 240, 225, 0.08) 0%, rgba(222, 250, 255, 0.2) 99.75%);
          margin-top:10px;
          >span:first-child{
            text-indent: 0px;
          }
        }
      }
    }
    .flexTable{
      display: flex;
      white-space: nowrap;
      >span{
        flex:1;
        text-indent: 0px;
        overflow: hidden;
        text-overflow:ellipsis;
        white-space: nowrap;
      }
      >span:nth-child(1){
        max-width:200px;
        text-align: center;
      }
      >span:nth-child(2){
        max-width:150px;
        text-align: center;
      }
      >div{
        flex:1;
        text-indent: 0px;
        overflow: hidden;
      }
      >div:nth-child(1){
        max-width:200px;
        text-align: center;
        white-space: pre-wrap;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-left: 10px;
        box-sizing: border-box;
      }
      >div:nth-child(2){
        max-width:150px;
        text-align: center;
        line-height: 34px;
      }
    }
  }
  .btn-div {
    width: 100%;
    margin: 20px 0px 40px 0px;
    display: flex;
    align-items: center;
    justify-content: center;
    >div {
      width: 250px;
      height: 50px;
      font-size: 22px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 50px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
      background-size: 100% 100%;
      cursor: pointer;
    }
    >div:active {
      scale: 0.9;
    }
  }
}
</style>
