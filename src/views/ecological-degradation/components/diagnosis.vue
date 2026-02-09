<template>
  <chart-card-layout class="chart" title="生态退化诊断" >
    <div class="carwar" >
      <div class="thead flexTable">
          <span>已生成报告</span>
      </div>
      <div class="tbody">
        <div class="scrollAuto">
          <div v-for="(item,val) in list" :key="val" @click="changeChoice(item)">
            <div class="flexTable" :class="choiceId == item.id?'bg1':'bg'">
              <div>
                {{ item.projectName }}
              </div>
              <div>
                {{ item.createDate }}
              </div>
              <div>
                <el-button type="primary" size="small">查看报告</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="option-title">操作流程</div>
    <!-- Step 1 Button -->
    <div id="step1" class="workflow-btn btn-step1" :class="{ 'active-btn': step1Completed }" @click="completeStep1" >
      <div id="step1-number" class="btn-number step1-number":class="{ 'active-number-step1': step1Completed }">
        1
        <div v-if="step1Completed" class="glow-effect"></div>
      </div>
      <div class="btn-text">生成参照生态系统</div>
    </div>
    <!-- Connector -->
    <div class="connector-container" style="width: 346px; position: relative; height: 35px;">
      <div id="connector" class="connector" :class="{ 'active-connector': step1Completed }"></div>
      <div id="arrow" class="arrow" :class="{ 'active-arrow': step1Completed }"></div>
    </div>
    <!-- Step 2 Button -->
    <div id="step2" class="workflow-btn btn-step2" 
      :class="{'active-btn': step2Completed, 'step2-interactive': step1Completed}"
      :style="{opacity: step1Completed ? '1' : '0.7', cursor: step1Completed ? 'pointer' : 'default'}"
      @click="completeStep2"
    >
      <div 
        id="step2-number" 
        class="btn-number step2-number"
        :class="{ 
          'step2-number': !step1Completed, 
          'active-number-step2': step2Completed 
        }"
      >
        2
        <div v-if="step2Completed" class="glow-effect"></div>
      </div>
      <div class="btn-text">生成生态退化诊断报告</div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
const list = ref([
  {id: 1, projectName:'诊断报告', createDate: '2024-12-15', active: 1},
  {id: 2, projectName:'诊断报告', createDate: '2024-12-15', active: 2},
  {id: 3, projectName:'诊断报告', createDate: '2024-12-15', active: 3},
  {id: 4, projectName:'诊断报告', createDate: '2024-12-15', active: 4},
  {id: 5, projectName:'诊断报告', createDate: '2024-12-15', active: 1},
  {id: 6, projectName:'诊断报告', createDate: '2024-12-15', active: 4},
])
const choiceId = ref(null)
const step1Completed = ref(false)
const step2Completed = ref(false)

onMounted(() => {
});

// 选中状态
function changeChoice(item) {
  choiceId.value = item.id
}

// 点击第一步
function completeStep1() {
  if (!step1Completed.value) {
    step1Completed.value = true
  }
}

// 点击第二步
function completeStep2() {
  if (step1Completed.value && !step2Completed.value) {
    step2Completed.value = true
  }
}

onUnmounted(() => {
})
</script>

<style lang="less" scoped>
.chart {
  flex: 2;
  .carwar{
    font-size: 16px;
    font-weight: 400;
    padding-right: 10px;
    box-sizing: border-box;
    .thead{
      width: 380px;
      height: 40px;
      line-height: 50px;
      color: rgba(213, 219, 219, 1);
      border-bottom: 1px solid rgba(74, 95, 112, 1);
      font-size: 20px;
      font-family: 'PangMen';
    }
    .tbody{
      height: 90px;
      overflow: auto;
      left: 0px;
      top: 40px;
      .scrollAuto{
        >div{
          width: 380px;
          height: 40px;
          opacity: 1;
          border-radius: 2px;
          color: rgba(237, 247, 255, 1);
          margin-top:5px;
          cursor: pointer;
          >span:first-child{
            text-indent: 0px;
          }
        }
        .bg {
          background: linear-gradient(90deg, rgba(218, 240, 225, 0.08) 0%, rgba(222, 250, 255, 0.2) 99.75%);
        }
        .bg1 {
          background: rgba(255, 140, 0, 0.59)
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
        max-width:370px;
        text-align: left;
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
        min-width:100px;
        text-align: center;
        line-height: 42px;
      }
      >div:nth-child(3){
        min-width:70px;
        text-align: center;
        line-height: 36px;
      }
    }
  }
  .option-title {
    width: 380px;
    height: 40px;
    line-height: 50px;
    color: rgba(213, 219, 219, 1);
    border-bottom: 1px solid rgba(74, 95, 112, 1);
    font-size: 20px;
    font-family: 'PangMen';
    margin-bottom: 20px;
  }
  .workflow-btn {
    height: 46px;
    width: 320px;
    border-radius: 5px;
    margin-bottom: 10px;
    position: relative;
    cursor: pointer;
    display: flex;
    align-items: center;
    transition: all 0.3s ease;
    margin-left: 30px;
  }

  .btn-step1 {
    background-color: rgba(89, 185, 189, 0.2);
    border: 1px solid #59b9bd;
  }

  .btn-step2 {
    background-color: rgba(89, 185, 189, 0.1);
    border: 1px solid rgba(89, 185, 189, 0.5);
    opacity: 0.7;
  }

  .btn-number {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-left: 15px;
    font-weight: bold;
    font-size: 24px;
  }

  .step1-number {
    background-color: #59b9bd;
    color: white;
  }

  .step2-number {
    background-color: transparent;
    border: 1px solid #59b9bd;
    color: #59b9bd;
  }

  .btn-text {
    margin-left: 15px;
    color: rgba(213, 219, 219, 1);
    font-size: 24px;
    font-family: 'PangMen';
  }

  .connector {
    width: 4px;
    height: 20px;
    background-color: #59b9bd;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    opacity: 0.6;
  }

  .arrow {
    width: 0;
    height: 0;
    border-left: 12px solid transparent;
    border-right: 12px solid transparent;
    border-top: 14px solid #59b9bd;
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    top: 20px;
    opacity: 0.6;
  }

  /* Active state classes */
  .active-btn {
    background: linear-gradient(to bottom, #59b9bd, #3d7c7f);
    border: 2px solid #59b9bd;
    box-shadow: 0 0 10px rgba(89, 185, 189, 0.5);
  }

  .active-number-step1 {
    background-color: white;
    color: #59b9bd;
  }

  .active-number-step2 {
    background-color: #59b9bd;
    color: white;
  }

  .active-connector {
    opacity: 1;
    animation: pulseOpacity 1.5s infinite;
  }

  .active-arrow {
    opacity: 1;
    animation: pulseOpacity 1.5s infinite;
  }

  /* Pulse animation */
  @keyframes pulseOpacity {
    0% { opacity: 0.6; }
    50% { opacity: 1; }
    100% { opacity: 0.6; }
  }

  /* Glow animation for active button */
  .glow-effect {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border-radius: 6px;
    border: 1px solid rgba(255, 255, 255, 0.3);
    animation: glowPulse 2s infinite;
    pointer-events: none;
  }

  @keyframes glowPulse {
    0% { opacity: 0.1; }
    50% { opacity: 0.3; }
    100% { opacity: 0.1; }
  }
}
</style>
