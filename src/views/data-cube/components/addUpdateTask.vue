<template>
  <chart-card-layout class="chart" title="新建自更新任务">
    <div>
      <el-row :gutter="10" :align="'middle'" class="row">
        <el-col :span="7">
          <div class="task-name">任务名称</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5">
            <el-input v-model="taskForm.taskName" placeholder="请输入名称" />
          </div>
        </el-col>
        <el-col :span="7">
          <div class="task-name">触发方式</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5">
            <el-select v-model="taskForm.taskType" placeholder="请选择触发方式">
              <el-option
                v-for="item in taskTypeList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
        </el-col>
        <el-col :span="7">
          <div class="task-name">触发周期</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5">
            <el-select v-model="taskForm.taskCycle" placeholder="请选择触发周期">
              <el-option
                v-for="item in taskCycleList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
        </el-col>
        <el-col :span="7">
          <div class="task-name">执行范围</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5">
            <el-radio-group v-model="taskForm.choiceRange">
              <el-radio-button :label="0" style="width: 50%;" @click="thisMiningRange()">
                <div>矿区范围</div>
              </el-radio-button>
              <el-radio-button :label="1" style="width: 50%;">
                <div>自选范围</div>
              </el-radio-button>
            </el-radio-group>
          </div>
        </el-col>
        <!-- 自选范围 -->
        <el-col :span="7" v-if="taskForm.choiceRange == 1">
          <div class="task-name"></div>
        </el-col>
        <el-col :span="17" v-if="taskForm.choiceRange == 1">
          <div class="mb5 upload-btn">
            <div>
              <el-button 
                :type="isDrawing ? (isDrawingComplete ? 'success' : 'warning') : 'primary'" 
                style="width: 47%;" 
                @click="startDraw()"
                :class="{ 'drawing-button': true }"
              >
                <el-icon>
                  <component :is="isDrawingComplete ? 'Check' : 'EditPen'" />
                </el-icon>
                &nbsp;{{ isDrawingComplete ? '绘制完成' : (isDrawing ? '绘制中...' : '绘制范围') }}
              </el-button>
              <el-button type="danger" style="width: 47%;" @click="clearDraw()">
                <el-icon>
                  <Delete />
                </el-icon>
                &nbsp;清除范围
              </el-button>
            </div>
            <div>
              <el-button type="primary" style="width: 100%;" @click="uploadRange()">
                <el-icon>
                  <UploadFilled />
                </el-icon>
                &nbsp;上传范围矢量文件
              </el-button>
            </div>
          </div>
        </el-col>
        <el-col :span="7">
          <div class="task-name">开始时间</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5">
            <el-date-picker
              v-model="taskForm.startTime"
              type="datetime"
              placeholder="请选择开始时间"
              style="width: 100%;"
            />
          </div>
        </el-col>
        <el-col :span="7">
          <div class="task-name">结束时间</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5">
            <el-date-picker
              v-model="taskForm.endTime"
              type="datetime"
              placeholder="请选择结束时间"
              style="width: 100%;"
            />
          </div>
        </el-col>
        <el-col :span="7">
          <div class="task-name">数据选择</div>
        </el-col>
        <el-col :span="17">
          <div class="mb5 type-div">
            <el-tag 
              v-for="tag in checkedDatas" 
              :key="tag" 
              class="tag-div" 
              type='success' 
              closable
              :disable-transitions="false" 
              @close="handleRemoveTag(tag)"
            >
              {{ tag }}
            </el-tag>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="btn-div">
      <div @click="handleClick()">数据选择</div>
      <div @click="createTask()">创建任务</div>
    </div>
    <el-dialog
      v-model="dialogVisible"
      width="600px"
      class="dark-dialog"
      align-center
      :show-close="false"
    >
      <template #header="{ close }">
        <div class="actions">
          <el-button style="margin-top: 10px;" type="primary" size="small">
            <el-icon><SwitchButton /></el-icon>&nbsp; 关闭
          </el-button>
        </div>
        <div class="costom-header">
          <div>数据选择</div>
        </div>
      </template>
      <div>
        <el-tabs
          v-model="activeName"
          type="border-card"
        >
          <el-tab-pane v-for="group in dataList.data" :key="group.label" :label="group.label" :name="group.label">
            <el-checkbox-group v-model="checkedDatas" size="large">
              <el-checkbox v-for="item in group.options" :key="item.value" :label="item.label" class="checked-div">
                {{ item.label }}
              </el-checkbox>
            </el-checkbox-group>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="dialog-footer">
        <el-button type="primary" @click="sureData">确 定</el-button>
        <el-button @click="dialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>
  </chart-card-layout>
</template>

<script setup>
// import ChartCardLayout from "@/components/ChartCardLayoutDataCube.vue";
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import { useScrollEle } from "@/components/common/scroll";
const { resetScroll } = useScrollEle('.miningSafetyBox2');
import {ref, onUnmounted, onMounted, getCurrentInstance} from "vue";
import { ElMessage, ElMessageBox } from 'element-plus'
import dataGroup from "../utils/dataGroup.json";
import * as mars3d from "mars3d";
import mapUtil from "../utils/map";
import { emitter } from "@/utils/events";
import { EditPen, Check, Delete, UploadFilled } from '@element-plus/icons-vue'
import useMineStore from "@/store/modules/mine";
import { getMineArea } from "@/api/home/data-manage.js";

// 获取当前实例
const { proxy } = getCurrentInstance();

// 获取mine store
const mineStore = useMineStore();

// 地图实例
let mapInstance, map3dUtil;
// 监听地图是否加载完毕
emitter.once("mapOnload", (map) => {
  console.log("Index地球加载了")
  mapInstance = map;
  map3dUtil = new mapUtil(mapInstance);
});

// 添加绘制状态
const isDrawing = ref(false);
const isDrawingComplete = ref(false);
let drawLayer = null;

// 开始绘制
function startDraw() {
  if (!isDrawing.value) {
    map3dUtil.startDrawGraphic(drawComplete);
    isDrawing.value = true;
    isDrawingComplete.value = false;
  }
}

// 绘制完成的回调
function drawComplete(info) {
  console.log("绘制完成=", info);
  // 保存绘制图层
  drawLayer = info;
  // 设置范围参数
  taskForm.value.taskRange = JSON.stringify(info.getCoordinates());
  isDrawingComplete.value = true;
}

// 清除绘制
function clearDraw() {
  if (drawLayer) {
    map3dUtil.removeDrawGraphic();
    drawLayer = null;
    isDrawing.value = false;
    isDrawingComplete.value = false;
    taskForm.value.taskRange = '';
  }
}

// 获取绘制的范围
function getDrawRange() {
  if (drawLayer) {
    return drawLayer.getCoordinates();
  }
  return null;
}

// 在组件卸载时清理
onUnmounted(() => {
  if (drawLayer) {
    mapInstance.removeLayer(drawLayer);
  }
});

// 给父组件提供调用
const emit = defineEmits(['changeAlarm', 'taskCreated']);
const taskTypeList = ref([
  {label:'按时间触发', value: 'time'},
  {label:'按阈值触发', value: 'threshold'}
])
const taskCycleList = ref([
  {label:'请选择周期', value: ''},
  {label:'每7天', value: 7},
  {label:'每14天', value: 14},
  {label:'每30天', value: 30}
])
const miningAreaList = ref([
  {label:'矿区A', value: 'miningAreaA'},
  {label:'矿区B', value: 'miningAreaB'},
  {label:'矿区C', value: 'miningAreaC'}
]);
const taskForm = ref({
  // 任务名称
  taskName: '',
  // 任务触发方式
  taskType: 'time',
  // 任务触发周期
  taskCycle: '',
  // 执行范围选择方式
  choiceRange: 0,
  // 任务范围
  taskRange: '',
  // 开始时间
  startTime: '',
  // 结束时间
  endTime: '',
  // 数据选择
  choiceDataStr: '',
})
const statisticsList = ref([
  {name:'生态退化个数', num: 12, iconUrl:'/img/bi/finished.png'},
  {name:'待处置个数', num: 2, iconUrl:'/img/bi/incomplete.png'},
  {name:'已处置个数', num: 5, iconUrl:'/img/bi/ycz.png'},
])
const dialogVisible = ref(false)
const activeName = ref('大气参量')
const dataList = ref(JSON.parse(JSON.stringify(dataGroup)))

const checkedDatas = ref([])

// 显示预警信息
function handleClick() {
  dialogVisible.value = true;
}

// 确定选择的数据
function sureData() {
  if (checkedDatas.value.length === 0) {
    ElMessage.warning('请至少选择一个数据');
    return;
  }
  taskForm.value.choiceDataStr = checkedDatas.value.join(',');
  dialogVisible.value = false;
}

// 获取矿区范围
async function getMineAreaRange(mineId) {
  try {
    const res = await getMineArea({ mine_id: mineId });
    if (res.code === 200 && res.data && res.data.length > 0) {
      const mineData = res.data[0];
      if (mineData && mineData.boundaryPolygon && 
          mineData.boundaryPolygon.coordinates && 
          mineData.boundaryPolygon.coordinates[0] && 
          mineData.boundaryPolygon.coordinates[0].length > 0) {
        console.log("矿区范围=", mineData.boundaryPolygon.coordinates[0]);
        return mineData.boundaryPolygon.coordinates[0];
      } else {
        console.error('矿区数据格式不正确:', mineData);
        return null;
      }
    } else {
      console.error('获取矿区数据失败:', res);
      return null;
    }
  } catch (error) {
    console.error('获取矿区范围失败:', error);
    return null;
  }
}

// 矿区范围
function thisMiningRange() {
  const mineId = mineStore.mineId|| 1506221234; 
  if (!mineId) {
    ElMessage.warning('请先选择矿区');
    return;
  }
  
  getMineAreaRange(mineId).then(coordinates => {
    if (coordinates && coordinates.length > 0) {
      // 设置固定的相机视角
      mapInstance.setCameraView({ 
        lat: 39.640166, 
        lng: 111.206171, 
        alt: 23203.7, 
        heading: 25, 
        pitch: -63 
      });
    } else {
      ElMessage.warning('获取矿区范围失败');
    }
  });
}

// 上传范围矢量文件
function uploadRange() {
  //上传json文件
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.json,.shp';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  fileInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      if (file.name.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const geojson = JSON.parse(e.target.result);
            const graphicLayer = new mars3d.layer.GeoJsonLayer({
              data: geojson,
              style: {
                color: "#1fc6ff",
                opacity: 0.5,
                outline: true,
                outlineColor: "#1fc6ff", 
                outlineWidth: 2,
                clampToGround: true
              }
            });
            mapInstance.addLayer(graphicLayer);
          } catch (err) {
            proxy.$message.error('JSON文件格式错误');
          }
        };
        reader.readAsText(file);
      } else if (file.name.endsWith('.shp')) {
        proxy.$message.warning('暂不支持.shp文件格式,请上传GeoJSON格式');
      }
    } catch (err) {
      proxy.$message.error('文件上传失败');
    } finally {
      fileInput.value = '';
      document.body.removeChild(fileInput);
    }
  };

  fileInput.click();
}

// 创建任务
const createTask = async () => {
  // 验证表单
  if (!taskForm.value.taskName) {
    ElMessage.warning('请输入任务名称');
    return;
  }
  if (!taskForm.value.taskType) {
    ElMessage.warning('请选择触发方式');
    return;
  }
  if (taskForm.value.choiceRange === 1 && !taskForm.value.taskRange) {
    ElMessage.warning('请绘制或上传执行范围');
    return;
  }
  if (!taskForm.value.startTime) {
    ElMessage.warning('请选择开始时间');
    return;
  }
  if (!taskForm.value.endTime) {
    ElMessage.warning('请选择结束时间');
    return;
  }
  if (!taskForm.value.choiceDataStr) {
    ElMessage.warning('请选择数据');
    return;
  }

  try {
    // 获取范围数据
    let rangeData = null;
    if (taskForm.value.choiceRange === 0) {
      // 矿区范围
      const mineId = mineStore.mineId|| 1506221234; 
      if (!mineId) {
        ElMessage.warning('请先选择矿区');
        return;
      }
      rangeData = await getMineAreaRange(mineId);
      if (!rangeData) {
        ElMessage.warning('获取矿区范围失败');
        return;
      }
    } else {
      // 自选范围
      const drawRange = getDrawRange();
      if (!drawRange) {
        ElMessage.warning('请先绘制或上传范围');
        return;
      }
      rangeData = drawRange;
    }

    // 创建新任务对象
    const newTask = {
      id: Date.now(),
      taskName: taskForm.value.taskName,
      task_name: taskForm.value.taskName,
      mineId: mineStore.mineId,
      mine_id: mineStore.mineId,
      trigger_mode: taskForm.value.taskType === 'time' ? 0 : 1,
      startTime: taskForm.value.startTime,
      start_time: taskForm.value.startTime,
      endTime: taskForm.value.endTime,
      end_time: taskForm.value.endTime,
      dataName: taskForm.value.choiceDataStr,
      index_name: taskForm.value.choiceDataStr,
      executionArea: {
        type: "Polygon",
        coordinates: [rangeData]
      },
      selectedData: taskForm.value.choiceDataStr.split(',')
    };

    console.log('准备触发任务创建事件:', newTask);
    // 使用全局事件发射器触发事件
    emitter.emit('taskCreated', newTask);
    console.log('任务创建事件已触发');
    
    // 重置表单
    resetForm();
    
    ElMessage.success('创建任务成功');
  } catch (error) {
    console.error('创建任务失败:', error);
    ElMessage.error('创建任务失败');
  }
};

// 添加重置表单方法
const resetForm = () => {
  taskForm.value = {
    taskName: '',
    taskType: 'time',
    taskCycle: '',
    choiceRange: 0,
    taskRange: '',
    startTime: '',
    endTime: '',
    choiceDataStr: ''
  };
  checkedDatas.value = [];
  if (drawLayer) {
    clearDraw();
  }
};

// 删除选择的数据
function handleRemoveTag(tag) {
  checkedDatas.value.splice(checkedDatas.value.indexOf(tag), 1)
}

</script>
<style lang="less" scoped>
.chart {
  .mb5 {
    margin: 5px 0px; 
    width: 250px;
  }
  .task-name {
    padding-left: 15px;
    box-sizing: border-box;
    font-size: 18px;
    color: #fff;
    font-family: 'PangMen';
  }
  .btn-div {
    width: 99%;
    margin-top: 10px;
    margin-bottom: 10px;
    padding: 0px 20px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: space-between;

    >div {
      width: 150px;
      height: 40px;
      font-size: 18px;
      color: #fff;
      font-family: 'PangMen';
      text-align: center;
      line-height: 40px;
      background-image: url(@/assets/images/bi/bg-btn.png);
      background-size: 100% 100%;
      cursor: pointer;
      margin-left: 11px;
    }

    >div:active {
      scale: 0.9;
    }
  }
  .checked-div {
    width: 230px;
    margin: 10px 0;
  }
  .dialog-footer {
    text-align: right;
    margin-top: 20px;
  }
  .selected-data {
    margin-top: 10px;
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    align-items: center;
    
    span {
      color: #fff;
      font-size: 14px;
    }
    
    .data-tag {
      margin-right: 5px;
    }
  }
  .upload-btn {
    >div:nth-child(1) {
      width: 100%;
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      
      .el-button {
        transition: all 0.3s;
        
        &.drawing-button {
          &.is-primary {
            background-color: #409eff;
            border-color: #409eff;
            color: #fff;
            
            &:hover {
              background-color: #66b1ff;
              border-color: #66b1ff;
            }
          }
          
          &.is-warning {
            background-color: #e6a23c;
            border-color: #e6a23c;
            color: #fff;
            
            &:hover {
              background-color: #e6a23c;
              border-color: #e6a23c;
              opacity: 0.8;
            }
          }
          
          &.is-success {
            background-color: #67c23a;
            border-color: #67c23a;
            color: #fff;
            
            &:hover {
              background-color: #85ce61;
              border-color: #85ce61;
            }
          }
        }
      }
    }

    >div:nth-child(2) {
      width: 100%;
    }
  }
  .type-div {
    border: 1px solid #508b91;
    height: 68px;
    border-radius: 5px;
    padding: 5px;
    box-sizing: border-box;
    overflow-y: auto;
  }

  .tag-div {
    margin: 2px;
  }
}
</style>
