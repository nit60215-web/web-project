<template>
  <chart-card-layout class="chart" title="工程实施计划" >
    <div class="mt">
      <el-radio-group v-model="choiceData">
        <el-radio-button :label="2021" style="width: 20%;"><div>2021</div></el-radio-button>
        <el-radio-button :label="2022" style="width: 20%;"><div>2022</div></el-radio-button>
        <el-radio-button :label="2023" style="width: 20%;"><div>2023</div></el-radio-button>
        <el-radio-button :label="2024" style="width: 20%;"><div>2024</div></el-radio-button>
        <el-radio-button :label="2025" style="width: 20%;"><div>2025</div></el-radio-button>
      </el-radio-group>
    </div>
    <div class="plan">
      <el-row :gutter="10" :align="'middle'" class="row">
        <el-col :span="12" v-for="(item,index) in planList" :key="index">
          <div class="plan-div">
            <div><el-icon size="16" style="color: orange;"><StarFilled /></el-icon> {{ item.name }}</div>
            <div>
              <el-button type="primary">{{ item.planName }}</el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="btn-div">
      <div>查看完整工程实施计划</div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import ChartCardLayout from "@/components/ChartCardLayout.vue";
const choiceData = ref(2021)
const planList = ref([
  {name:'地貌整治', planName:'地貌重塑'},
  {name:'土壤改良', planName:'土壤重构'},
  {name:'水土保持', planName:'防水控蚀'},
  {name:'植被恢复', planName:'植被重建'},
  {name:'地貌整治', planName:'地貌重塑'},
  {name:'土壤改良', planName:'土壤重构'},
])
</script>

<style lang="less" scoped>
.chart {
  flex: 1;
  .mt {
    margin-top: 10px;
    text-align: center;
  }
  .plan {
    padding: 0px 6px;
    box-sizing: border-box;
    height: 260px;
    overflow: auto;
    margin-top: 10px;
  }
  .plan-div {
    width: 100%;
    height: 100px;
    // border: 1px solid orange;
    margin-bottom: 10px;
    background: linear-gradient(90deg, rgba(218, 240, 225, 0.08) 0%, rgba(222, 250, 255, 0.2) 99.75%);
    border-radius: 5px;
    >div:nth-child(1) {
      color: #a8b2d1;
      font-size: 20px;
      font-family: 'PangMen';
      height: 50px;
      line-height: 50px;
      padding-left: 10px;
    }
    >div:nth-child(2) {
      margin-top: 5px;
      text-align: center;
    }
  }
  .btn-div {
    width: 100%;
    margin: 20px 0px 20px 0px;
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
  