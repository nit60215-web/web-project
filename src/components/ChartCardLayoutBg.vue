<template>
  <div class="card">
    <div class="header">
      <div class="title">
        {{ props.title }}
        <span class="remark">{{ props.remark }}</span>
      </div>
      <div class="extra">
        <slot name="extra"></slot>
      </div>
    </div>
    <div class="card-content">
      <slot></slot>
    </div>

    <div class="icon-border left-top__icon"></div>
    <div class="icon-border right-top__icon"></div>
    <div class="icon-border left-bottom__icon"></div>
    <div class="icon-border right-bottom__icon"></div>
  </div>
</template>

<script setup>
import { watch, reactive, ref } from "vue";

const props = defineProps({
  title: {
    type: String,
    default: "统计卡片",
  },
  remark: {
    type: String,
    default: "",
  },
});
</script>

<style lang="less" scoped>
.card {
  display: flex;
  flex-direction: column;
  pointer-events: all;
  padding-top: 10px;
  box-sizing: border-box;
  background: rgba(15, 35, 45, 0.5);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(0, 255, 255, 0.3);
  // border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  .header {
    position: relative;
    height: 30px;
    padding-left: 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;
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

  ::v-deep(.card-content) {
    // background-image: url('@/assets/images/bi/card-bg1.png');
    // background-size: 100% 100%;
    flex: 1;
    .stat-group {
      display: flex;
      width: 100%;
      .item {
        box-sizing: border-box;
        flex: 1;
        text-align: center;
        margin: 8px 0px 0px 0px;

        .label {
          font-size: 14px;
          color: #bbcfff;
          cursor: pointer;
        }

        .value {
          margin-top: 4px;
          font-size: 28px;
          font-weight: 500;
          color: #1fc6ff;
          cursor: pointer;
          font-family: "UnidreamLED";

          .suffix {
            font-size: 14px;
            font-weight: normal;
            margin-left: 4px;
          }
        }
      }
    }
    .sub-title {
      line-height: 32px;
      font-family: "PangMen";
      font-size: 18px;
      background: linear-gradient(90deg, #ffffff 0%, #90deff 100%);
      -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
      -webkit-text-fill-color: transparent; /*给文字设置成透明*/
    }
  }

  :deep(.extra) {
    pointer-events: all;
    padding-right: 8px;
    color: #fff;
    --el-input-placeholder-color: #fff;
    .el-input__wrapper {
      border-radius: 5px;
      background-color: rgba(206, 206, 206, 0.25);
      box-shadow: none;
      input::placeholder {
        color: rgb(31 198 255 / 55%);
      }
    }

    .date-type {
      display: flex;
      align-items: center;
      gap: 12px;

      div {
        padding: 0px 6px;
        color: #bbcfff;
        font-size: 12px;
        line-height: 20px;
        &.selected {
          background-color: #17b0dc;
          border-radius: 2px;
          color: #fff;
        }
      }

      div:hover {
        cursor: pointer;
        border-radius: 2px;
      }
    }
  }
}
</style>
