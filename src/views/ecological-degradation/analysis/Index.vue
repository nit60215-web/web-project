<template>
  <div class="module">
    <div class="homepage-left">
      <!-- 生态退化分析组件 -->
      <EcologyAnalysis />
    </div>
    <div class="homepage-middle">
      <!-- 底部操作按钮 -->
      <div class="bottom-btn-div">
        <div class="bg" @click="handleOperation('referenceEcosystem')">
          <div class="btn-icon reference-ecosystem"></div>
          <div class="btn-content">
            <div class="btn-title">参照生态系统结果</div>
            <div class="btn-desc">查看参照生态系统识别结果</div>
          </div>
          <div class="btn-eye"></div>
        </div>
        <div class="bg" @click="handleOperation('degradationLevel')">
          <div class="btn-icon degradation-evaluation"></div>
          <div class="btn-content">
            <div class="btn-title">退化评价结果</div>
            <div class="btn-desc">查看退化等级评价诊断结果</div>
          </div>
          <div class="btn-eye"></div>
        </div>
        <div class="bg" @click="handleOperation('mainFactor')">
          <div class="btn-icon degradation-diagnosis"></div>
          <div class="btn-content">
            <div class="btn-title">退化诊断结果</div>
            <div class="btn-desc">查看退化诊断深度分析结果</div>
          </div>
          <div class="btn-eye"></div>
        </div>
      </div>
    </div>

    <!-- 参照生态系统结果弹窗 -->
    <ReferenceEcosystemPopup
      :visible="referenceEcosystemPopupVisible"
      @close="referenceEcosystemPopupVisible = false" />
    <!-- 退化评价结果弹窗 -->
    <DegradationEvaluationPopup
      :visible="degradationEvaluationPopupVisible"
      @close="degradationEvaluationPopupVisible = false" />
    <!-- <div class="homepage-right">
    </div> -->
  </div>
</template>

<script setup>
import { ref, onActivated, onDeactivated } from 'vue'
import { useRoute } from 'vue-router'
// 生态退化分析组件
import EcologyAnalysis from './EcologyAnalysis.vue'
// 参照生态系统结果弹窗组件
import ReferenceEcosystemPopup from './components/ReferenceEcosystemPopup.vue'
// 退化评价结果弹窗组件
import DegradationEvaluationPopup from './components/DegradationEvaluationPopup.vue'
// 导入事件发射器
import { emitter } from '@/utils/events'
// 导入地图工具类
import MapUtil from '../utils/map.js'

const route = useRoute()

// 参照生态系统结果弹窗可见性
const referenceEcosystemPopupVisible = ref(false)
// 退化评价结果弹窗可见性
const degradationEvaluationPopupVisible = ref(false)

// 地图对象获取 proxy.$map3d.mapInstance
let mapInstance, map3dUtil

// 监听地图是否加载完毕 mapOnload-当前页面路由name
emitter.once('mapOnload', (map) => {
  console.log('DataCube地球加载了')
  mapInstance = map
  mapInstance.setCameraView({
    lat: 39.633711,
    lng: 111.19269,
    alt: 24360.5,
    heading: 25,
    pitch: -63,
  })

  // 初始化地图工具类
  map3dUtil = new MapUtil(mapInstance)
  // 渲染边界范围
  map3dUtil.renderBoundaries()
})

// 组件激活时设置相机视角
onActivated(() => {
  console.log('组件被激活')
  if (mapInstance) {
    mapInstance.setCameraView({
      lat: 39.633711,
      lng: 111.19269,
      alt: 24360.5,
      heading: 25,
      pitch: -63,
    })
    map3dUtil.renderBoundaries()
  }
})

// 组件停用时清除边界，避免切换到其他页面时出现重复绘制
onDeactivated(() => {
  console.log('组件被停用')
  // 清除边界
  if (map3dUtil) {
    map3dUtil.clearBoundaries()
  }
})

// 底部操作按钮点击
function handleOperation(type) {
  console.log('点击了操作按钮:', type)
  // 关闭所有弹窗，确保同一时间只显示一个
  referenceEcosystemPopupVisible.value = false
  degradationEvaluationPopupVisible.value = false

  // 这里可以添加操作按钮点击后的逻辑
  switch (type) {
    case 'degradationLevel':
      // 显示退化评价结果弹窗
      degradationEvaluationPopupVisible.value = true
      break
    case 'referenceEcosystem':
      // 显示参照生态系统结果弹窗
      referenceEcosystemPopupVisible.value = true
      break
    case 'mainFactor':
      // 处理主控因素
      break
  }
}
</script>

<style lang="less" scoped>
.module {
  height: 100%;
  display: flex;
  box-sizing: border-box;
  padding: 8px 0px;
  overflow: hidden;

  .homepage-left {
    width: 400px;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: rgba(10, 25, 41, 0.95);
    border-right: 1px solid rgba(0, 211, 97, 0.3);
    box-sizing: border-box;
    overflow-y: auto;
    position: relative;
    z-index: 10;
  }

  .homepage-middle {
    flex: 1;
    position: relative;

    /* 底部操作按钮样式 - 完全参考智能决策页面 */
    .bottom-btn-div {
      position: fixed;
      bottom: 5%;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      z-index: 50;
      width: 100%;
      max-width: 900px;
      padding: 0 20px;
      box-sizing: border-box;

      > div {
        flex: 1;
        background: rgba(26, 47, 74, 0.9);
        border: 2px solid transparent;
        border-radius: 8px;
        padding: 16px 20px;
        margin: 0;
        cursor: pointer;
        pointer-events: auto;
        display: flex;
        align-items: center;
        gap: 12px;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 100%;
          background: linear-gradient(
            135deg,
            rgba(0, 211, 97, 0.1) 0%,
            rgba(0, 176, 80, 0.05) 100%
          );
          z-index: 1;
          pointer-events: none;
        }

        &:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
        }

        &:active {
          transform: translateY(0);
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        }
      }

      /* 参照生态系统按钮样式 */
      .bg:nth-child(1) {
        border-color: #00d361;

        &::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #00d361, #00b853);
        }
      }

      /* 退化评价结果按钮样式 */
      .bg:nth-child(2) {
        border-color: #ff9800;

        &::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #ff9800, #f57c00);
        }
      }

      /* 退化诊断结果按钮样式 */
      .bg:nth-child(3) {
        border-color: #409eff;

        &::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #409eff, #2979ff);
        }
      }

      /* 按钮内部元素样式 */
      .btn-icon {
        width: 48px;
        height: 48px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        z-index: 2;
      }

      .reference-ecosystem {
        background: linear-gradient(135deg, #00d361, #00b853);
      }

      .degradation-evaluation {
        background: linear-gradient(135deg, #ff9800, #f57c00);
      }

      .degradation-diagnosis {
        background: linear-gradient(135deg, #409eff, #2979ff);
      }

      .btn-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;
        z-index: 2;
      }

      .btn-title {
        font-size: 16px;
        font-weight: bold;
        color: #ffffff;
        line-height: 1.2;
      }

      .btn-desc {
        font-size: 12px;
        color: #909399;
        line-height: 1.4;
      }

      .btn-eye {
        width: 20px;
        height: 20px;
        background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23909399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>')
          no-repeat center center;
        background-size: 16px;
        flex-shrink: 0;
        z-index: 2;
      }
    }
  }

  .homepage-right {
    width: 400px;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: rgba(10, 25, 41, 0.95);
    border-right: 1px solid rgba(0, 211, 97, 0.3);
    box-sizing: border-box;
    overflow-y: auto;
    position: relative;
    z-index: 10;
  }
}
</style>
