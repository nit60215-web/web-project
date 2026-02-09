<template>
  <div class="card">
    <div class="header">
      <div class="title">
        历史修复方案
        <!--        <span class="remark">备注</span>-->
      </div>
    </div>
    <div class="content">
      <div class="table-div">
        <div class="flex-hlc his-repair">
          <div class="hisre1 overs1">1号修复方案</div>
          <div class="hisre2">2026-01-09</div>
<!--          <div class="hisre3 cur" @click="$emit('selectPlan',6)">查看方案</div>-->
          <div class="hisre3 cur" @click="openscheme">查看方案</div>
        </div>
      </div>
    </div>
    <div class="btn-div flex-cc">
<!--      <div @click="$emit('selectPlan',6)">生成生态修复方案</div>-->
      <div @click="openscheme">生成生态修复方案</div>
    </div>
    <div class="icon-border left-top__icon"></div>
    <div class="icon-border right-top__icon"></div>
    <div class="icon-border left-bottom__icon"></div>
    <div class="icon-border right-bottom__icon"></div>
    <el-dialog
        v-model="pdflookdia"
        title="修复方案"
        width="41%"
        class="xiutop"
    >
      <div class="mappdf">
        <iframe
            width="100%"
            height="700px"
            frameborder="0" :src="pdfurl"></iframe>
      </div>
    </el-dialog>
  </div>
</template>


<script setup>
import {watch, reactive, ref, onMounted, onUnmounted, computed, getCurrentInstance, nextTick} from "vue";
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import {ElMessage} from "element-plus";

const {proxy} = getCurrentInstance()
const pdflookdia = ref(false)
const pdfurl=ref('https://www.cumthuance.top:444/eg-supervision/黑岱沟露天煤矿生态修复方案(智能决策模块).pdf')

const planList = ref([
  {planName: '1号修复方案', planDate: '2024-12-15'},
  {planName: '2号修复方案', planDate: '2024-12-21'},
  {planName: '3号修复方案', planDate: '2024-12-15'},
  {planName: '4号修复方案', planDate: '2024-12-21'},
  {planName: '5号修复方案', planDate: '2024-12-15'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
  {planName: '6号修复方案', planDate: '2024-12-21'},
])
const openscheme=()=>{
  pdflookdia.value = true
}
onMounted(() => {

});
</script>

<style lang="less" scoped>
:deep(.el-overlay-dialog){
  top: -40px;
}
.mappdf{
  box-sizing: border-box;
  padding:0 10px 10px 10px;
  //min-height:40vh;
  //max-height: 60vh;
}
.his-repair {
  width: 100%;
  height: 40px;
  line-height: 40px;
  color: white;
  font-size: 17px;
  text-align: center;
  margin-bottom: 8px;

  .hisre1 {
    width: 35%;
    height: 100%;
    background: #074542;
    text-align: center;
    border: 1px solid #074542;
    box-sizing: border-box;
  }

  .hisre2 {
    width: 35%;
    height: 100%;
    border-top: 1px solid #074542;
    border-bottom: 1px solid #074542;
    box-sizing: border-box;
  }

  .hisre3 {
    width: 30%;
    height: 100%;
    background: #079B8D;
    text-align: center;
    border: 1px solid #079B8D;
    box-sizing: border-box;
  }
}

.card {
  pointer-events: all;
  height: calc(100vh - 395px);
  //background: pink;
  background-image: url("@/assets/images/bi/ab3.png");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  padding-top: 10px;
  box-sizing: border-box;
  margin-top: 10px;

  .content {
    box-sizing: border-box;
    padding: 10px 10px 0 10px;
    height: calc(100% - 88px);
    overflow-y: auto;
  }
  .btn-div {
    height: 56px;
    width: 99%;
    border-top: 1px solid #069c8e;
    >div {
      width: 180px;
      height: 40px;
      font-size: 20px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 40px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
      background-size: 100% 100%;
      cursor: pointer;
      // margin-right: 10px;
    }

    >div:active {
      scale: 0.9;
    }
  }
  .header {
    position: relative;
    height: 30px;
    line-height: 30px;
    padding-left: 30px;
    background-image: url("@/assets/images/bi/newCardHeader.png");
    background-size: 98% 100%;
    background-repeat: no-repeat;
    background-position: bottom;

    .title {
      font-family: PangMen;
      margin-left: 8px;
      color: #fff;
      font-size: 22px;
      font-style: normal;
      font-weight: 500;
      // line-height: 40px;
      background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
      -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent; /*给文字设置成透明*/
    }

    .remark {
      font-size: 16px;
    }
  }

}
</style>