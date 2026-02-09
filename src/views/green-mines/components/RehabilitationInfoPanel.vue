<template>
  <chart-card-layout class="chart" title="应复未复区">
    <div class="chart-content">
      <div class="top-stat">
        <div class="metric-item">
          <div class="icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#00d8ff" stroke-width="2" />
              <path d="M2 17L12 22L22 17" stroke="#00d8ff" stroke-width="2" />
              <path d="M2 12L12 17L22 12" stroke="#00d8ff" stroke-width="2" />
            </svg>
          </div>
          <div class="text">
<!--            <div class="value">{{ count }} 个</div>-->
            <div class="value">XXX 个</div>
            <div class="label">应复未复区数</div>
          </div>
        </div>

        <div class="metric-item">
          <div class="icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="#00d8ff" stroke-width="2" />
              <path d="M2 17L12 22L22 17" stroke="#00d8ff" stroke-width="2" />
              <path d="M2 12L12 17L22 12" stroke="#00d8ff" stroke-width="2" />
            </svg>
          </div>
          <div class="text">
            <div class="value">XXX km²</div>
<!--            <div class="value">{{ area }} km²</div>-->
            <div class="label">应复未复面积</div>
          </div>
        </div>
      </div>

      <div class="cards-container">
        <div v-for="(item, index) in cards" :key="index" class="card-item">
          <div class="card-field">
            <span class="label">地块编号：</span>
            <span class="value">{{ item.fid }}</span>
          </div>
          <div class="card-field">
            <span class="label">中心坐标：</span>
            <span class="value">{{ item.lonLat }}</span>
          </div>
          <div class="card-field">
            <span class="label">修复面积：</span>
            <span class="value">{{ item.area }} km²</span>
          </div>
          <div class="card-field">
            <span class="label">影像时间：</span>
            <span class="value">{{ item.time }}</span>
          </div>
          <div class="image-placeholder">
            <img style="width: 100%; height: 260px;object-fit: cover" src="@/assets/images/cover.png" />
            <!-- <div class="overlay-text">高分遥感影像</div> -->
          </div>
          <div class="card-button">
            <el-button type="primary" size="small" @click="enterModule(item)">
              进入生态修复工程监理模块
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </chart-card-layout>
</template>

<script setup>
import { ref } from 'vue'
import ChartCardLayout from '@/components/ChartCardLayout.vue'

const count = ref(224543)
const area = ref(466432)

const cards = ref([
  {
    fid: 'FID1',
    lonLat: '116.397, 39.908',
    area: '200',
    time: '2025年09月',
    image: '/assets/images/cover.png',
  },
  // {
  //   fid: 'FID2',
  //   lonLat: '116.400, 39.910',
  //   area: '150',
  //   time: '2021年01月',
  //   image: '/assets/images/video-cover2.png',
  // },
])

const enterModule = (item) => {
  console.log('进入模块:', item.fid)
}
</script>

<style lang="less" scoped>
.chart {
  flex: 1;

  .chart-content {
    box-sizing: border-box;
    padding: 10px 8px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .top-stat {
    height: 80px;
    display: flex;
    gap: 12px;
    background-color: #1e4e7c6e;
    border-radius: 6px;
    padding: 8px 12px;
    color: #fff;
    border-top: 1px solid #4cdff6;

    .metric-item {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
    }

    .icon {
      width: 32px;
      height: 32px;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #00d8ff;
    }

    .text {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;

      .value {
        font-size: 20px;
        font-weight: 500;
        color: #00d8ff;
        text-shadow: 0 0 8px rgba(0, 216, 255, 0.5);
      }

      .label {
        font-size: 12px;
        color: #c1cbea;
      }
    }
  }

  .cards-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .card-item {
    flex: 1;
    border: 1px solid rgba(76, 223, 246, 0.2);
    border-radius: 6px;
    padding: 12px;
    color: #fff;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: 0 0 10px rgba(0, 168, 255, 0.1);
  }

  .card-field {
    display: flex;
    font-size: 12px;
    color: #a8b2d1;

    .label {
      min-width: 80px;
      color: #4cdff6;
    }

    .value {
      color: #fff;
    }
  }

  .image-placeholder {
    position: relative;
    width: 100%;
    height: 100%;
    background: linear-gradient(45deg, #0a1f44, #1a3c6e);
    border-radius: 4px;
    overflow: hidden;
    margin-top: 8px;
  }

  .image-placeholder img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .overlay-text {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: rgba(255, 215, 0, 0.9);
    color: #000;
    font-size: 12px;
    padding: 4px 8px;
    border-radius: 4px;
    white-space: nowrap;
  }

  .card-button {
    margin-top: auto;
    display: flex;
    justify-content: flex-end;
  }

  .el-button {
    background: linear-gradient(90deg, #00d8ff, #00a8ff);
    border: none;
    padding: 6px 16px;
    font-size: 12px;
    color: #fff;

    &:hover {
      background: linear-gradient(90deg, #00ffff, #00d8ff);
    }
  }
}
</style>