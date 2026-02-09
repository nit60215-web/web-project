<template>
  <chart-card-layout class="chart" title="生态参量反演">
    <div>
      <div style="margin-top: 5px; height: 274px; overflow-y: auto;">
        <el-row :align="'middle'">
          <el-col :span="7">
            <div class="task-name">反演时间</div>
          </el-col>
          <el-col :span="17">
            <div class="mb5">
              <el-date-picker 
                v-model="taskForm.startTime" 
                type="date" 
                placeholder="请选择反演时间" 
                style="width: 100%;"
                :disabled-date="disabledDate"
              />
            </div>
          </el-col>
          <el-col :span="7">
            <div class="task-name">执行范围</div>
          </el-col>
          <el-col :span="17">
            <div class="mb5">
              <el-radio-group v-model="taskForm.choiceRange">
                <el-radio-button :label="0" style="width: 50%;">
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
            <div class="task-name">反演精度</div>
          </el-col>
          <el-col :span="17">
            <div class="mb5">
              <el-radio-group v-model="taskForm.precision">
                <el-radio-button :label="true" style="width: 50%;">
                  <div>高精度</div>
                </el-radio-button>
                <el-radio-button :label="false" style="width: 50%;">
                  <div>中低精度</div>
                </el-radio-button>
              </el-radio-group>
            </div>
          </el-col>
          <el-col :span="7">
            <div class="task-name">反演类型<br />选择</div>
          </el-col>
          <el-col :span="17">
            <div class="mb5 type-div">
              <!-- <el-input v-model="taskForm.choiceDataStr" type="textarea" disabled :rows="2" placeholder="反演类型选择" /> -->
              <el-tag v-for="tag in checkedDatas" :key="tag" class="tag-div" type='success' closable
                :disable-transitions="false" @close="handleRemoveTag(tag)">
                {{ tag }}
              </el-tag>
            </div>
          </el-col>
        </el-row>
        <div class="btn-div">
          <div @click="handleClick()">反演类型选择</div>
          <div @click="startInversionProcess()">开始反演</div>
        </div>
      </div>
    </div>
    <!-- 选择数据 -->
    <el-dialog v-model="dialogVisible" width="600px" class="dark-dialog" align-center title="数据选择" :show-close="false">
      <template #header="{ close }">
        <div class="actions">
          <el-button style="margin-top: 10px;" type="primary" size="small" @click="dialogVisible = false">
            <el-icon><SwitchButton /></el-icon>&nbsp; 关闭
          </el-button>
        </div>
        <div class="costom-header">
          <div>数据选择</div>
        </div>
      </template>
      <div>
        <el-tabs v-model="activeName" type="border-card">
          <el-tab-pane v-for="group in dataList.data" :key="group.label" :label="group.label" :name="group.label"
            style="height: 270px;">
            <el-checkbox-group v-model="checkedDatas" size="large">
              <el-checkbox 
                v-for="item in group.options" 
                :key="item.value" 
                v-model="item.checked" 
                :label="item.label"
                :disabled="item.disabled"
                class="checked-div"
                @click="handleCheckboxClick(item)"
              >
                {{ item.label }}
                <el-tooltip
                  v-if="item.precision === 'low'"
                  effect="dark"
                  content="该数据只能进行中低精度反演"
                  placement="top"
                >
                  <i class="el-icon-warning" style="color: #E6A23C; margin-left: 5px;"></i>
                </el-tooltip>
              </el-checkbox>
            </el-checkbox-group>
          </el-tab-pane>
        </el-tabs>
      </div>
      <div class="dialog-footer">
        <el-button type="primary" @click="sureData()">确 定</el-button>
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
import { ref, onUnmounted, onMounted, getCurrentInstance, watch } from "vue";
import { ElMessage, ElMessageBox } from 'element-plus'
import dataGroup from "../utils/dataGroup.json";
import menuList from "../utils/menuList.json";
import * as mars3d from "mars3d";
import { startInversion, getMineArea } from "@/api/home/data-manage.js";
import useMineStore from "@/store/modules/mine";
const { proxy } = getCurrentInstance();
import { emitter } from "@/utils/events";
import mapUtil from "../utils/map";
import WKT from "terraformer-wkt-parser";
const emits = defineEmits(['startDrawScope', 'clearDrawScope']);
// 获取mine store
const mineStore = useMineStore();

// 云平台
const taskForm = ref({
  choiceRange: 0,
  // 任务范围
  taskRange: '',
  // 开始时间
  startTime: '',
  // 数据选择
  choiceDataStr: '',
  isSave: 0,
  // 反演精度
  precision: true
})
const dialogVisible = ref(false)
const activeName = ref('大气参量')
const dataList = ref(JSON.parse(JSON.stringify(dataGroup)))

const checkedDatas = ref([])

// 添加绘制状态
const isDrawing = ref(false);
const isDrawingComplete = ref(false);
let drawLayer = null;
const eventSource = ref(null)
// 初始化sse
onMounted(() => {
  
});
// 开始绘制
function startDraw() {
  if (!isDrawing.value) {
    emits('startDrawScope');
    isDrawing.value = true;
    isDrawingComplete.value = false;
  }
}

// 绘制完成的回调
function drawCompleteSave(info) {
  // 保存绘制图层
  drawLayer = info;
  // 设置范围参数
  taskForm.value.taskRange = JSON.stringify(info.getCoordinates());
  isDrawingComplete.value = true;
  console.log(info.getCoordinates())
}

// 清除绘制
function clearDraw() {
  if (drawLayer) {
    emits('clearDrawScope');
    drawLayer = null;
    isDrawing.value = false;
    isDrawingComplete.value = false;
    taskForm.value.taskRange = '';
  }
}

// 获取绘制的范围
function getDrawRange() {
  if (drawLayer) {
    const list2d = drawLayer.getCoordinates()
    list2d.forEach(item=>{
      item.pop()
    })
    return list2d;
  }
  return null;
}

// 上传范围矢量文件
function uploadRange() {
 //上传json文件
  // 创建隐藏的文件输入框
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.json,.shp';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);

  // 监听文件选择
  fileInput.onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      if (file.name.endsWith('.json')) {
        // 处理JSON文件
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const geojson = JSON.parse(e.target.result);
            // 添加GeoJSON到地图
            // const graphicLayer = new mars3d.layer.GeoJsonLayer({
            //   data: geojson,
            //   style: {
            //     color: "#1fc6ff",
            //     opacity: 0.5,
            //     outline: true,
            //     outlineColor: "#1fc6ff", 
            //     outlineWidth: 2,
            //     clampToGround: true
            //   }
            // });
            // mapInstance.addLayer(graphicLayer);
          } catch (err) {
            proxy.$message.error('JSON文件格式错误');
          }
        };
        reader.readAsText(file);
      } else if (file.name.endsWith('.shp')) {
        // 处理Shapefile文件
        proxy.$message.warning('暂不支持.shp文件格式,请上传GeoJSON格式');
      }
    } catch (err) {
      proxy.$message.error('文件上传失败');
    } finally {
      // 清理文件输入框
      fileInput.value = '';
      document.body.removeChild(fileInput);
    }
  };

  // 触发文件选择
  fileInput.click();
}

// 显示类型信息选择框
function handleClick() {
  dialogVisible.value = true;
}

// 监听精度变化
watch(() => taskForm.value.precision, (newVal) => {
  // 更新数据列表的禁用状态
  dataList.value.data.forEach(group => {
    group.options.forEach(option => {
      option.disabled = newVal && option.precision === 'low';
    });
  });
  
  // 如果切换到高精度，检查并移除已选择的低精度数据
  if (newVal) {
    const lowPrecisionData = checkedDatas.value.filter(tag => {
      const item = dataList.value.data.flatMap(group => group.options)
        .find(opt => opt.label === tag && opt.precision === 'low');
      return item;
    });
    
    if (lowPrecisionData.length > 0) {
      proxy.$message.warning('高精度模式下不能选择低精度数据，已自动移除');
      lowPrecisionData.forEach(tag => {
        handleRemoveTag(tag);
      });
    }
  }
}, { immediate: true }); // 添加 immediate: true 确保初始化时也执行

// 确定选择的数据
function sureData() {
  taskForm.value.choiceDataStr = checkedDatas.value.join(',')
  dialogVisible.value = false;
}

// 删除选择的数据
function handleRemoveTag(tag) {
  checkedDatas.value.splice(checkedDatas.value.indexOf(tag), 1)
}

// 处理复选框点击
function handleCheckboxClick(item) {
  if (item.disabled) {
    proxy.$message.warning('该数据只能进行中低精度反演');
  }
}

// 将坐标数组转换为WKT格式
// function coordinatesToWKT(coordinates) {
//   if (!coordinates || coordinates.length === 0) return '';
//   let geojsonPolygon = {  
//     "type": "Polygon",  
//     "coordinates": [coordinates] 
//   };  
//   const wktStr = WKT.convert(geojsonPolygon);
//   return wktStr;
// }

// // 将坐标数组转换为WKB格式
// function coordinatesToWKB(coordinates) {
//   if (!coordinates || coordinates.length === 0) return '';
  
//   // WKB头部信息
//   const byteOrder = 1; // 1表示小端序
//   const wkbType = 3; // 3表示POLYGON
//   const numRings = 1; // 只有一个环
//   const numPoints = coordinates.length;
  
//   // 创建缓冲区
//   const buffer = new ArrayBuffer(9 + numPoints * 16);
//   const view = new DataView(buffer);
  
//   // 写入头部信息
//   view.setUint8(0, byteOrder);
//   view.setUint32(1, wkbType, true);
//   view.setUint32(5, numRings, true);
  
//   // 写入坐标点
//   let offset = 9;
//   coordinates.forEach(coord => {
//     view.setFloat64(offset, coord[0], true);
//     view.setFloat64(offset + 8, coord[1], true);
//     offset += 16;
//   });
  
//   // 转换为十六进制字符串
//   const hexArray = [];
//   for (let i = 0; i < buffer.byteLength; i++) {
//     const hex = view.getUint8(i).toString(16).padStart(2, '0');
//     hexArray.push(hex);
//   }
  
//   return hexArray.join('');
// }

// 添加日期格式化函数，避免时区问题
function formatDate(date) {
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 禁用未来日期
function disabledDate(time) {
  return time.getTime() > Date.now();
}

// 获取反演参量类型编号
function getInversionTypeCodes(types) {
  const codes = [];
  types.forEach(type => {
    // 遍历menuList中的每个菜单组
    for (const group of menuList.menu) {
      // 在子项中查找匹配的类型
      const found = group.children.find(child => child.childName === type);
      if (found) {
        // 使用menuList中的value作为编号
        codes.push(found.value);
        break;
      }
    }
  });
  return codes.join(',');
}

// 开始反演
async function startInversionProcess() {
  try {
    // 表单验证
    if (!taskForm.value.startTime) {
      ElMessage.warning('请选择反演时间');
      return;
    }
    
    if (checkedDatas.value.length === 0) {
      ElMessage.warning('请选择反演类型');
      return;
    }
    // 获取范围数据
    let rangeData = {
        "type": "Polygon",
        "crs": {
            "type": "name",
            "properties": {
                "name": "urn:ogc:def:crs:EPSG::4326"
            }
        },
        "coordinates": [
          [
            [111.25143994213533, 39.722923123793464],
            [111.25143994213533, 39.72724327958567],
            [111.26133117778171, 39.72724327958567],
            [111.26133117778171, 39.722923123793464],
            [111.25143994213533, 39.722923123793464]
          ]
        ]
    };
    if (taskForm.value.choiceRange === 0) {
      // 矿区范围
      const boundary = localStorage.getItem('boundary')
      if (!boundary) {
        ElMessage.warning('获取矿区范围失败');
        return;
      }
      rangeData.coordinates = JSON.parse(boundary).coordinates
    } else {
      // 自选范围
      const drawRange = getDrawRange();
      const pos = drawRange[0]
      drawRange.push(pos)
      if (!drawRange) {
        ElMessage.warning('请先绘制或上传范围');
        return;
      }
      rangeData.coordinates = [drawRange];
    }
    // 显示确认对话框
    ElMessageBox.confirm('确定开始反演吗？','生态参量反演',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).then(() => {
      // 显示加载提示
      ElMessage({
        message: '反演进行中，请稍候查看反演结果！',
        type: 'info',
      });
      // 构建请求参数
      let formData = new FormData();
      // formData.append("mineId",localStorage.getItem('mineId'))
      formData.append("mineId",'1506221234')
      formData.append("dateTime",formatDate(taskForm.value.startTime))
      formData.append("spatialCoverage",JSON.stringify(rangeData))
      formData.append("is",taskForm.value.precision ? '01' : '00')
      formData.append("ecologicalIds",getInversionTypeCodes(checkedDatas.value))
      formData.append("sseId",(new Date().getTime()).toString())
      // 发送请求
      startInversion(formData).then(res=>{
        // if (res) {
        //   ElMessage.success('反演完成');
        //   // 刷新反演结果列表
          
        //   // 使用事件总线通知 inversionResult 组件刷新列表
        //   emitter.emit('refresh-inversion-results');
          
        //   // 处理反演结果
        //   if (res.data) {
        //     console.log('反演结果:', res.data);
        //   }
        // } else {
        //   ElMessage.error(res.msg || '反演失败');
        // }
      })
    }).catch(() => {
      ElMessage({
        type: 'info',
        message: 'Delete canceled',
      })
    })
  } catch (error) {
    console.error('反演错误:', error);
    if (error !== 'cancel') {  // 如果不是用户取消操作
      ElMessage.error('反演失败：' + (error.message || '未知错误'));
    }
  }
}

// 在组件卸载时清理
onUnmounted(() => {
  if (drawTool) {
    drawTool.destroy();
  }
});

// 暴露给父组件调用的方法
defineExpose({
  drawCompleteSave
});
</script>
<style lang="less" scoped>
.chart {
  flex: 1;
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

  .btn-div {
    width: 99%;
    margin-top: 10px;
    margin-bottom: 20px;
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
    }

    >div:active {
      scale: 0.9;
    }

    .start-div {
      margin-top: 20px;
      width: 200px;
      background-image: url(@/assets/images/bi/bg-btn1.png);
    }
  }

  .checked-div {
    width: 230px;
  }

  .dialog-footer {
    text-align: right;
    margin-top: 20px;
  }
}
</style>
