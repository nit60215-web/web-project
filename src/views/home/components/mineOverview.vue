<template>
  <ChartCardLayout class="chart" title="矿山概况">
    <div class="chart-content">
      <div class="mine-select">
        <div @click="showModel">{{ mineInfo.mineName }}</div>
        <div>
          <el-select
            v-model="mineValue"
            placeholder=""
            style="width: 160px"
            @change="changeMineInfo">
            <el-option
              v-for="item in mineOptions.mineList"
              :key="item.mineId"
              :label="item.mineName"
              :value="item.mineId" />
          </el-select>
        </div>
      </div>
      <div class="mine-info" @click="showModel">
        <div class="mine-bg-div">
          <div class="mine-type">
            {{
              mineInfo.mineType === 1
                ? '煤矿'
                : mineInfo.mineType === 2
                ? '金属矿山'
                : mineInfo.mineType === 3
                ? '非金属矿山'
                : mineInfo.mineType === 4
                ? '其他'
                : ''
            }}
          </div>
        </div>
        <div>
          <div class="mine-info-div">
            <div>面积</div>
            <div>30km²</div>
          </div>
          <div class="mine-info-div">
            <div>产量</div>
            <div style="color: #e3e7be">3000万吨/年</div>
          </div>
          <div class="mine-info-div">
            <div>绿色矿山等级</div>
            <div
              :style="{
                color:
                  mineInfo.mineStatus === 1
                    ? '#79cd8f'
                    : mineInfo.mineStatus === 2
                    ? 'blue'
                    : mineInfo.mineStatus === 3
                    ? 'yellow'
                    : mineInfo.mineStatus === 4
                    ? 'orange'
                    : '',
              }">
              {{
                mineInfo.mineStatus === 1
                  ? '国家级'
                  : mineInfo.mineStatus === 2
                  ? '省级'
                  : mineInfo.mineStatus === 3
                  ? '市级'
                  : '县级'
              }}
            </div>
          </div>
        </div>
      </div>
      <div>
        <el-carousel height="80px" indicator-position="outside">
          <el-carousel-item class="carousel-div">
            <div>
              <div class="title-div">
                <div></div>
                <div>复垦率</div>
              </div>
              <div class="value-div">
                <div>12%</div>
              </div>
            </div>
            <div>
              <div class="title-div">
                <div></div>
                <div>生态质量</div>
              </div>
              <div class="value-div">
                <div>82</div>
              </div>
            </div>
          </el-carousel-item>
          <el-carousel-item class="carousel-div">
            <div>
              <div class="title-div">
                <div></div>
                <div>退化率</div>
              </div>
              <div class="value-div">
                <div>8%</div>
              </div>
            </div>
            <div>
              <div class="title-div">
                <div></div>
                <div>土地利用</div>
              </div>
              <div class="value-div">
                <div>72%</div>
              </div>
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      class="dark-dialog"
      width="600px"
      :show-close="false"
      align-center>
      <template #header="{ close }">
        <div class="actions">
          <el-button
            style="margin-top: 10px"
            type="primary"
            size="small"
            @click="closeModel">
            <el-icon><SwitchButton /></el-icon>&nbsp; 关闭
          </el-button>
        </div>
        <div class="costom-header">
          <div>{{ mineInfo.mineName }}</div>
        </div>
      </template>
      <div class="base-div">
        <div class="base-title">基本信息</div>
        <div class="base-body">
          <el-row>
            <el-col :span="12">
              <div class="base-item">
                <div></div>
                <div>露天矿山类型</div>
                <div>
                  {{
                    mineInfo.mineType === 1
                      ? '煤矿'
                      : mineInfo.mineType === 2
                      ? '金属矿山'
                      : mineInfo.mineType === 3
                      ? '非金属矿山'
                      : '其他'
                  }}
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="base-item">
                <div></div>
                <div>运行状态</div>
                <div>
                  {{
                    mineInfo.mineStatus === 1
                      ? '生产'
                      : mineInfo.mineStatus === 2
                      ? '建设'
                      : mineInfo.mineStatus === 3
                      ? '停产'
                      : '停建'
                  }}
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="base-item">
                <div></div>
                <div>矿山所在地</div>
                <div>
                  {{
                    mineInfo.mineProvince +
                    mineInfo.mineMarket +
                    mineInfo.mineCounty
                  }}
                </div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="base-item">
                <div></div>
                <div>开采标高(下限)</div>
                <div>{{ mineInfo.mineElevationLower }} m</div>
              </div>
            </el-col>
            <el-col :span="12">
              <div class="base-item">
                <div></div>
                <div>开采标高(上限)</div>
                <div>{{ mineInfo.mineElevationUpper }} m</div>
              </div>
            </el-col>
          </el-row>
        </div>
        <div class="base-title">联系信息</div>
        <div class="contact-body">
          <div>
            <div class="contact-icon"></div>
            <div class="contact-info">
              <div>主要联系人</div>
              <div>{{ mineInfo.primaryContactName }}</div>
              <div>
                <el-icon><Phone /></el-icon> {{ mineInfo.primaryContactPhone }}
              </div>
            </div>
          </div>
          <div>
            <div class="contact-icon"></div>
            <div class="contact-info">
              <div>调度室联系人</div>
              <div>{{ mineInfo.primaryContactName }}</div>
              <div>
                <el-icon><Phone /></el-icon> {{ mineInfo.dispatchOfficePhone }}
              </div>
            </div>
          </div>
        </div>
        <div class="base-title">矿山指标</div>
        <div class="index-body">
          <el-row :gutter="20">
            <el-col :span="11" v-for="(item, index) in indexData" :key="index">
              <div class="index-item">
                <div>
                  <img :src="item.iconUrl" width="40px" />
                </div>
                <div>
                  <div class="index-title">{{ item.title }}</div>
                  <div class="index-val">{{ item.value }}{{ item.unit }}</div>
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
        <div class="base-title">矿山文件</div>
        <div class="file-body">
          <el-tabs
            v-model="activeName"
            class="demo-tabs"
            @tab-click="handleClick">
            <el-tab-pane label="采矿证" name="采矿证"></el-tab-pane>
            <el-tab-pane label="开采进度图" name="开采进度图"></el-tab-pane>
            <el-tab-pane label="环评报告" name="环评报告"></el-tab-pane>
            <el-tab-pane label="水土保持报告" name="水土保持报告"></el-tab-pane>
          </el-tabs>
          <el-table
            :data="fileDataList"
            style="width: 100%"
            v-loading="loading">
            <el-table-column
              label="文件名"
              show-overflow-tooltip
              align="center"
              width="150"
              prop="mineFileName" />
            <el-table-column label="上传日期" align="center" prop="createdAt">
              <template #default="scope">
                <div>{{ formatDate(scope.row.createTime) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="操作" align="center" width="100">
              <template #default="scope">
                <el-button
                  link
                  type="primary"
                  icon="View"
                  @click="onPreview(scope.row)"
                  >预览</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-dialog>
    <el-dialog v-model="pdfDialogVisible" class="dark-dialog" width="600px">
      <template #header="{ close }">
        <div class="costom-header">
          <div>{{ activePdfName }}</div>
        </div>
      </template>
      <div style="text-align: center">
        <canvas
          ref="pdfCanvas"
          style="border: 1px solid #ccc; max-width: 100%"></canvas>
      </div>
      <template #footer>
        <div
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
          ">
          <el-pagination
            layout="prev, pager, next"
            :total="totalPages"
            :page-size="1"
            :pager-count="5"
            @current-change="handlePageChange"
            v-model="currentPage" />
          <el-button @click="clearPdf">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </ChartCardLayout>
</template>

<script setup>
import { watch, reactive, ref, onBeforeMount } from 'vue'
import { useTransition } from '@vueuse/core'
import ChartCardLayout from '@/components/ChartCardLayoutNew.vue'
// import ChartCardLayout from '@/components/ChartCardLayout.vue'
import { getMineAll, getMineById, getMineFile } from '@/api/home/index'
import useMineStore from '@/store/modules/mine'
import { CircleCloseFilled, Phone } from '@element-plus/icons-vue'
import { formatDate } from '@/utils'
import * as pdfjsLib from 'pdfjs-dist'
import workerSrc from 'pdfjs-dist/build/pdf.worker.mjs?raw'
// 创建 Blob URL
const workerBlob = new Blob([workerSrc], { type: 'application/javascript' })
const workerUrl = URL.createObjectURL(workerBlob)

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

const emit = defineEmits(['changeMine'])
const mineStore = useMineStore()
const mineOptions = reactive({ mineList: [] })
const mineValue = ref('1506221234')
const mineInfo = ref({
  mineId: '',
  mineStatus: 1,
  mineProvince: '',
  mineMarket: '',
  mineName: '',
})
const dialogVisible = ref(false)
const indexData = [
  { iconUrl: '/img/bi/wsmj.png', title: '挖损面积', value: 2, unit: 'km²' },
  { iconUrl: '/img/bi/zymj.png', title: '占压面积', value: 3, unit: 'km²' },
  { iconUrl: '/img/bi/fkl.png', title: '万吨损毁率', value: 20, unit: '%' },
  { iconUrl: '/img/bi/fkl.png', title: '复垦率', value: 30, unit: '%' },
]
const loading = ref(false)
const activeName = ref('采矿证')
const fileDataList = ref([])
const pdfCanvas = ref(null)
let pdfDoc = null
const pdfDialogVisible = ref(false)
let renderTask = null

const currentPage = ref(1)
const totalPages = ref(0)
const pages = ref([]) // 存储所有页面的 renderTask
const activePdfName = ref('')

onBeforeMount(async () => {
  getMineList()
})

// 获取所有矿山列表
const getMineList = () => {
  getMineAll().then((res) => {
    if (res.code == 200) {
      mineOptions.mineList = res.data
      mineValue.value = res.data[0].mineId
      mineInfo.value = res.data[0]
      changeMineInfo(mineValue.value)
    }
  })
}

// 改变矿山
const changeMineInfo = (id) => {
  mineStore.setMineId(id)
  localStorage.setItem('mineId', id)
  getMineById({ mineId: id }).then((res) => {
    if (res.code == 200) {
      mineInfo.value = res.data[0]
      mineStore.setMineInfo(mineInfo.value)
      emit('changeMine', mineInfo.value)
    }
  })
}

// 查看矿山详情
function showModel() {
  getFileList()
  dialogVisible.value = true
}

// 关闭矿山详情
function closeModel() {
  dialogVisible.value = false
}

// 获取文件信息
function getFileList() {
  const params = {
    fileType: activeName.value,
    mineId: mineInfo.value.mineId,
    mineFileName: '',
  }
  loading.value = true
  getMineFile(params)
    .then((res) => {
      if (res.code == 200) {
        fileDataList.value = res.data
        console.log(fileDataList.value)
      }
    })
    .finally(() => {
      loading.value = false
    })
}

// 切换taps
function handleClick(tab) {
  activeName.value = tab.paneName
  getFileList()
}

// 分页切换
const handlePageChange = (page) => {
  currentPage.value = page
  renderCurrentPage()
}

// 渲染 PDF（在 dialog 打开后调用）
const renderPdf = async (file) => {
  const url = 'http://localhost:9000/mine-file/' + file.minioFileName

  try {
    pdfDoc = await pdfjsLib.getDocument(url).promise
    totalPages.value = pdfDoc.numPages
    console.log(totalPages.value)
    currentPage.value = 1

    // 清空之前的任务
    if (pages.value.length > 0) {
      pages.value.forEach((task) => task.cancel())
      pages.value = []
    }

    // 渲染第一页
    await renderCurrentPage()
  } catch (error) {
    console.error('PDF 加载失败:', error)
  }
}

// 渲染指定页
const renderCurrentPage = async () => {
  if (!pdfDoc) return

  const canvas = pdfCanvas.value
  if (!canvas) return

  const ctx = canvas.getContext('2d')
  const page = await pdfDoc.getPage(currentPage.value)

  const viewport = page.getViewport({ scale: 1.5 })
  canvas.width = viewport.width
  canvas.height = viewport.height

  if (renderTask) {
    renderTask.cancel()
  }

  renderTask = page.render({
    canvasContext: ctx,
    viewport: viewport,
  })

  try {
    await renderTask.promise
  } catch (error) {
    if (error.name !== 'RenderingCancelledException') {
      console.error('渲染出错:', error)
    }
  }
}

// 清理（可选）
const clearPdf = () => {
  if (pdfCanvas.value) {
    const ctx = pdfCanvas.value.getContext('2d')
    ctx.clearRect(0, 0, pdfCanvas.value.width, pdfCanvas.value.height)
  }
  renderTask = null
  pdfDialogVisible.value = false
}
// 预览文件
function onPreview(row) {
  pdfDialogVisible.value = true
  activePdfName.value = row.minioFileName
  renderPdf(row)
}
</script>

<style lang="less" scoped>
.chart {
  .chart-content {
    .mine-select {
      font-family: PangMen;
      color: #fff;
      font-size: 22px;
      margin: 10px 0px 0px 10px;
      display: flex;
      align-items: center;
      > div:nth-child(1) {
        width: 180px;
        color: #9de7e5;
        cursor: pointer;
      }
    }
    .mine-info {
      display: flex;
      align-items: center;
      cursor: pointer;
      height: 130px;
      .mine-bg-div {
        margin-left: 15px;
        margin-right: 20px;
        width: 110px;
        height: 114px;
        background-image: url('@/assets/images/bi/mine.png');
        background-size: 100% 100%;
        position: relative;
        .mine-type {
          position: absolute;
          font-family: PangMen;
          color: #fff;
          font-size: 26px;
          right: 10px;
          top: 30px;
        }
      }
      .mine-info-div {
        display: flex;
        align-items: center;
        margin: 15px 0px;
        font-family: PangMen;
        color: #fff;
        font-size: 22px;
        > div:nth-child(1) {
          margin-right: 20px;
        }
        > div:nth-child(2) {
        }
      }
    }
  }
  .base-div {
    height: 580px;
    padding: 0px 10px;
    overflow-y: auto;
    .base-title {
      width: 315px;
      height: 40px;
      background-image: url('@/assets/images/bi/title-bg1.png');
      background-size: 100% 100%;
      font-size: 18px;
      line-height: 40px;
      padding-left: 50px;
      font-family: PangMen;
      box-sizing: border-box;
    }
    .base-body {
      padding-left: 30px;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      .base-item {
        height: 36px;
        display: flex;
        align-items: center;
        font-size: 14px;
        font-weight: 600;
        color: #edf7ff;
        > div:nth-child(1) {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background-color: #edf7ff;
        }
        > div:nth-child(2) {
          max-width: 120px;
          margin-left: 10px;
          margin-right: 20px;
        }
        > div:nth-child(3) {
          color: #90fab3;
        }
      }
    }
    .contact-body {
      padding-left: 35px;
      display: flex;
      align-items: center;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      > div {
        display: flex;
        align-items: center;
        width: 250px;
        height: 120px;
        background-image: url('@/assets/images/bi/card-bg.png');
        background-size: 100% 100%;
        .contact-icon {
          width: 86px;
          height: 70px;
          background-image: url('@/assets/images/bi/contact.png');
          background-size: 100% 100%;
          margin-left: 20px;
          margin-right: 10px;
        }
        .contact-info {
          text-align: center;
          font-size: 14px;
          font-weight: 600;
          color: #edf7ff;
          > div {
            margin: 5px 0px;
          }
          > div:nth-child(2) {
            color: #90fab3;
          }
          > div:nth-child(3) {
            color: #90fab3;
          }
        }
      }
    }
    .index-body {
      padding: 10px 0px 0px 40px;
      // width: 100%;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      .index-item {
        display: flex;
        align-items: center;
        width: 240px;
        height: 110px;
        background-image: url('@/assets/images/bi/bg-content1.png');
        background-size: 100% 100%;
        margin-bottom: 10px;
        > div:nth-child(1) {
          width: 70px;
          height: 70px;
          background-image: url('@/assets/images/bi/icon-bg.png');
          background-size: 100% 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-left: 20px;
        }
        .index-title {
          background-image: url('@/assets/images/bi/ba-btn1.png');
          background-size: 100% 100%;
          width: 120px;
          height: 36px;
          font-family: PangMen;
          color: #fff;
          font-size: 20px;
          line-height: 36px;
          text-align: center;
          margin-bottom: 10px;
        }
        .index-val {
          text-align: center;
          color: #fff;
          font-family: PangMen;
          width: 120px;
          font-size: 20px;
          line-height: 30px;
          color: #90fab3;
        }
      }
    }
    .file-body {
      padding: 10px 40px 10px 40px;
      background: linear-gradient(
        90deg,
        rgba(218, 240, 225, 0.08) 0%,
        rgba(222, 250, 255, 0.2) 99.75%
      );
      .demo-tabs > .el-tabs__item {
        padding: 10px;
        color: #edf7ff;
        font-size: 32px;
        font-weight: 600;
      }
    }
  }
  .carousel-div {
    display: flex;
    justify-content: center;
    align-items: center;
    > div {
      margin: 5px;
      .title-div {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20;
        margin-bottom: 5px;
        > div:nth-child(1) {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: linear-gradient(180deg, #e7fff9 20%, #a9ffeb 100%);
        }
        > div:nth-child(2) {
          margin-left: 10px;
          font-family: PangMen;
          font-size: 24px;
          text-align: center;
          background: linear-gradient(180deg, #e7fff9 20%, #a9ffeb 100%);
          -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
          -webkit-text-fill-color: transparent; /*给文字设置成透明*/
        }
      }
      .value-div {
        width: 170px;
        height: 50px;
        text-align: center;
        background-image: url('@/assets/images/bi/card-bg.png');
        background-size: 100% 100%;
        > div {
          font-family: PangMen;
          font-size: 30px;
          font-weight: 600;
          line-height: 50px;
          background: linear-gradient(180deg, #dcffe3 20%, #98ff94 100%);
          -webkit-background-clip: text; /*将设置的背景颜色限制在文字中*/
          -webkit-text-fill-color: transparent; /*给文字设置成透明*/
        }
      }
    }
  }
}
</style>
