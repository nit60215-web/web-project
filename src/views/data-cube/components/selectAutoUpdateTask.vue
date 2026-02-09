<template>
  <chart-card-layout class="chart" title="自更新任务浏览" >
    <div class="statistics">
      <div v-for="(item,index) in statisticsList" :key="index">
        <div>{{ item.name }}</div>
        <div>
          <div>{{ item.num }}</div>
        </div>
      </div>
    </div>
    <div class="carwar" >
      <div class="thead flexTable">
          <span>任务名称</span>
          <span>触发方式</span>
          <span>当前状态</span>
      </div>
      <div class="tbody">
        <div class="scrollAuto">
          <div 
            v-for="(item,val) in list" 
            :key="val" 
            class="flexTable" 
            style="cursor: pointer;"
          >
            <div @click="loadTaskRange(item)">
              {{ item.taskName }}
            </div>
            <div>
              {{ item.taskType }}
            </div>
            <div 
              @click="showTaskDetail(item)"
              :style="{color: item.status == 1 ? 'rgb(103, 194, 58)' : item.status == 2 ? 'rgb(103, 194, 58)' : 'rgb(245, 108, 108)'}"
            >
              {{ item.status == 1 ? '进行中' : item.status == 2 ? '已完成' : '已中断' }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加测试图层按钮 -->
    <!-- <el-button type="primary" @click="addTestLayer">添加测试图层</el-button> -->

    <!-- 添加弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      title="任务详情"
      width="700px"
      :close-on-click-modal="false"
      class="task-dialog"
      :show-close="false"
    >
      <template #header="{ close }">
        <div class="actions">
          <el-button style="margin-top: 10px;" type="primary" size="small">
            <el-icon><SwitchButton /></el-icon>&nbsp; 关闭
          </el-button>
        </div>
        <div class="costom-header">
          <div>任务详情</div>
        </div>
      </template>
      <div class="task-info">
        <div class="info-group">
          <div class="group-title">基本信息</div>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">矿区ID：</span>
              <span class="value">{{ currentTask?.mine_id }}</span>
            </div>
            <div class="info-item">
              <span class="label">任务名称：</span>
              <span class="value">{{ currentTask?.task_name }}</span>
            </div>
            <div class="info-item">
              <span class="label">触发方式：</span>
              <span class="value">{{ currentTask?.taskType }}</span>
            </div>
            <div class="info-item">
              <span class="label">执行周期：</span>
              <span class="value">{{ currentTask?.executionInterval }}天</span>
            </div>
          </div>
        </div>

        <div class="info-group">
          <div class="group-title">监测参量</div>
          <div class="parameter-cards">
            <template v-if="currentTask?.index_names && currentTask.index_names.length > 0">
              <div v-for="(indexName, index) in currentTask.index_names" 
                   :key="index" 
                   class="parameter-card" 
                   :class="getParameterClass(indexName.trim())">
                <div class="parameter-icon" :style="{ background: getLayerColor(indexName.trim()) }">
                  <span :style="{ color: getLayerTextColor(indexName.trim()) }">{{ getLayerAbbr(indexName.trim()) }}</span>
                </div>
                <div class="parameter-content">
                  <div class="parameter-name">{{ indexName.trim() }}</div>
                  <div class="parameter-desc">实时监测数据</div>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="no-parameters">暂无监测参量</div>
            </template>
          </div>
        </div>

        <div class="info-group">
          <div class="group-title">执行周期</div>
          <div class="time-range">
            <div class="time-axis">
              <div class="time-start">{{ formatDate(currentTask?.start_time) }}</div>
              <div class="progress-bar">
                <div class="progress" :style="{ width: progressPercent + '%' }"></div>
                <div class="current-time" :style="{ left: progressPercent + '%' }">
                  <div class="time-dot"></div>
                  <div class="time-text">{{ formatDate(new Date()) }}</div>
                </div>
              </div>
              <div class="time-end">{{ formatDate(currentTask?.end_time) }}</div>
            </div>
            <div class="time-info">
              <div class="time-item">
                <span class="label">已执行：</span>
                <span class="value">{{ formatDuration(executedTime) }}</span>
              </div>
              <div class="time-item">
                <span class="label">剩余时间：</span>
                <span class="value">{{ formatDuration(remainingTime) }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="info-group">
          <div class="group-title">执行状态</div>
          <div class="status-card" :class="getStatusClass(currentTask?.status)">
            <div class="status-content">
              <div class="status-icon">
                <i :class="getStatusIcon(currentTask?.status)"></i>
              </div>
              <div class="status-info">
                <div class="status-text">{{ getStatusText(currentTask?.status) }}</div>
                <div class="status-desc">{{ getStatusDescription(currentTask?.status) }}</div>
              </div>
            </div>
            <div class="status-progress" v-if="currentTask?.status === 1">
              <div class="progress-bar">
                <div class="progress" :style="{ width: progressPercent + '%' }"></div>
              </div>
              <div class="progress-text">{{ Math.round(progressPercent) }}%</div>
            </div>
          </div>
        </div>

        <div class="task-actions">
          <el-button type="primary" @click="handleEditTask">修改任务</el-button>
          <el-button type="danger" @click="handleDeleteTask">删除任务</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 添加修改任务的弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      title="修改任务"
      width="600px"
      :close-on-click-modal="false"
      class="edit-task-dialog"
      :show-close="false"
    >
      <template #header="{ close }">
        <div class="actions">
          <el-button style="margin-top: 10px;" type="primary" size="small">
            <el-icon><SwitchButton /></el-icon>&nbsp; 关闭
          </el-button>
        </div>
        <div class="costom-header">
          <div>修改任务</div>
        </div>
      </template>
      <div>
        <el-row :gutter="20" :align="'middle'" class="row">
          <el-col :span="8">
            <div class="task-name">任务名称</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5">
              <el-input v-model="editForm.taskName" placeholder="请输入名称" />
            </div>
          </el-col>
          <el-col :span="8">
            <div class="task-name">触发方式</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5">
              <el-select v-model="editForm.taskType" placeholder="请选择触发方式">
                <el-option
                  v-for="item in taskTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="task-name">触发周期</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5">
              <el-select v-model="editForm.taskCycle" placeholder="请选择触发周期">
                <el-option
                  v-for="item in taskCycleList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </div>
          </el-col>
          <el-col :span="8">
            <div class="task-name">执行范围</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5">
              <el-radio-group v-model="editForm.choiceRange">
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
          <el-col :span="8" v-if="editForm.choiceRange == 1">
            <div class="task-name"></div>
          </el-col>
          <el-col :span="16" v-if="editForm.choiceRange == 1">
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
          <el-col :span="8">
            <div class="task-name">开始时间</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5">
              <el-date-picker
                v-model="editForm.startTime"
                type="datetime"
                placeholder="请选择开始时间"
                style="width: 100%;"
              />
            </div>
          </el-col>
          <el-col :span="8">
            <div class="task-name">结束时间</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5">
              <el-date-picker
                v-model="editForm.endTime"
                type="datetime"
                placeholder="请选择结束时间"
                style="width: 100%;"
              />
            </div>
          </el-col>
          <el-col :span="8">
            <div class="task-name">数据选择</div>
          </el-col>
          <el-col :span="16">
            <div class="mb5 type-div">
              <el-tag 
                v-for="tag in editForm.indexNames" 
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
        <div @click="submitEditTask()">保存修改</div>
      </div>
      <el-dialog
        v-model="dataSelectDialogVisible"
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
              <el-checkbox-group v-model="editForm.indexNames" size="large">
                <el-checkbox v-for="item in group.options" :key="item.value" :label="item.label" class="checked-div">
                  {{ item.label }}
                </el-checkbox>
              </el-checkbox-group>
            </el-tab-pane>
          </el-tabs>
        </div>
        <div class="dialog-footer">
          <el-button type="primary" @click="sureData">确 定</el-button>
          <el-button @click="dataSelectDialogVisible = false">取 消</el-button>
        </div>
      </el-dialog>
    </el-dialog>
  </chart-card-layout>
</template>

<script setup>
import { watch, reactive, ref, onMounted, onUnmounted, getCurrentInstance, computed } from "vue";
import { VideoPlay, DeleteFilled, EditPen, Check, Delete, UploadFilled } from "@element-plus/icons-vue";
import { useScrollEle } from "@/components/common/scroll";
const { resetScroll } = useScrollEle('.miningSafetyBox3');
// import ChartCardLayout from "@/components/ChartCardLayoutDataCube.vue";
import ChartCardLayout from "@/components/ChartCardLayoutNew.vue";
import { getAutoUpdateTasks, } from "@/api/home/data-manage";
import * as mars3d from "mars3d";
import mapUtil from "../utils/map";
import { emitter } from "@/utils/events";
import dataGroup from "../utils/dataGroup.json";

// 获取组件实例
const { proxy } = getCurrentInstance();

// 地图实例
let mapInstance, map3dUtil;
// 监听地图是否加载完毕
emitter.once("mapOnload", (map) => {
  mapInstance = map;
  map3dUtil = new mapUtil(mapInstance);
  
  // 移除地图图层点击事件监听，由父组件统一处理
  // mapInstance.on(mars3d.EventType.click, (event) => {
  //   // console.log("点击事件完整信息:", event);
  //   const graphic = event.graphic;
  //   // console.log("点击的图形对象:", graphic);
  //   // console.log("图形属性:", graphic?.attr);
  //   
  //   if (graphic) {
  //     // 从图形属性中获取任务ID
  //     const taskId = graphic.attr?.taskId || graphic.attr?.task_id;
  //     console.log("获取到的任务ID:", taskId);
  //     
  //     if (taskId) {
  //       // 从任务列表中查找对应的任务
  //       console.log("当前任务列表:", list.value);
  //       const task = list.value.find(item => item.id === taskId);
  //       console.log("找到的任务:", task);
  //       
  //       if (task) {
  //         showTaskDetail(task);
  //       } else {
  //         console.error("未找到对应任务，任务ID:", taskId);
  //       }
  //     } else {
  //       console.error("图形属性中未找到任务ID");
  //     }
  //   } else {
  //     console.error("未获取到图形对象");
  //   }
  // });
});

// 当前选中的任务范围图层
let currentAreaLayer = null;
// 添加一个变量来跟踪范围是否已加载
let isRangeLoaded = false;

// 统计
const statisticsList = ref([
  {name:'已完成', num: 12 },
  {name:'进行中', num: 2 },
  {name:'已中断', num: 5 },
])

// 任务列表数据
const list = ref([]);

// 获取任务列表
const getTaskList = async () => {
  try {
    const res = await getAutoUpdateTasks();
    if (res.code === 200) {
      const now = new Date();
      let completedCount = 0;
      let inProgressCount = 0;
      let interruptedCount = 0;

      list.value = res.data.map(item => {
    
        
        const startTime = new Date(item.start_time);
        const endTime = new Date(item.end_time);
        let status = 1; // 默认进行中

        if (now > endTime) {
          status = 2; // 已完成
          completedCount++;
        } else if (now < startTime) {
          status = 3; // 已中断
          interruptedCount++;
        } else {
          inProgressCount++;
        }

        // 修改坐标数据的读取方式
        const coordinates = item.executionArea?.coordinates?.[0] || [];
      
        return {
          id: item.id,
          taskName: item.taskName,
          taskType: item.trigger_mode === 0 ? '按阈值触发' : '按时间触发',
          status,
          coordinates: coordinates
        };
      });

      // 更新统计信息
      statisticsList.value = [
        { name: '已完成', num: completedCount },
        { name: '进行中', num: inProgressCount },
        { name: '已中断', num: interruptedCount }
      ];
    }
  } catch (error) {
    console.error('获取任务列表失败:', error);
  }
};

// 添加弹窗相关状态
const dialogVisible = ref(false);
const currentTask = ref(null);

// 获取状态文本
const getStatusText = (status) => {
  switch(status) {
    case 1: return '进行中';
    case 2: return '已完成';
    case 3: return '已中断';
    default: return '未知';
  }
};

// 获取状态颜色
const getStatusColor = (status) => {
  switch(status) {
    case 1: return 'rgb(103, 194, 58)';
    case 2: return 'rgb(103, 194, 58)';
    case 3: return 'rgb(245, 108, 108)';
    default: return '#fff';
  }
};

// 修改点击任务项处理函数
const handleTaskClick = (item) => {
  if (!map3dUtil) {
    console.error('地图工具未初始化');
    return;
  }

  // 准备数据
  const rangeData = {
    position: item.coordinates.map(coord => mars3d.LngLatPoint.fromArray(coord)),
    taskName: item.taskName
  };

  // 使用 addTaskRange 方法添加范围
  map3dUtil.addTaskRange(rangeData);
};

// 获取任务详情的方法
const getTaskDetail = async (taskId) => {
  console.log("开始获取任务详情，任务ID:", taskId);
  
  try {
    const res = await getAutoUpdateTasks();
    console.log("获取到的任务列表响应:", res);
    
    if (res.code === 200) {
      // 首先尝试从列表中查找任务
      const taskFromList = list.value.find(task => task.id === taskId);
      console.log("从列表中查找的任务:", taskFromList);
      
      if (taskFromList) {
        // 处理监测参量，将字符串按逗号分割成数组
        const indexNames = taskFromList.index_name ? taskFromList.index_name.split(',') : [];
        currentTask.value = {
          ...taskFromList,
          mine_id: taskFromList.mineId || taskFromList.mine_id || '未知',
          task_name: taskFromList.taskName || taskFromList.task_name || '未知',
          start_time: taskFromList.startTime || taskFromList.start_time || '',
          end_time: taskFromList.endTime || taskFromList.end_time || '',
          index_names: indexNames,
          status: taskFromList.status,
          taskType: taskFromList.taskType,
          executionInterval: taskFromList.executionInterval || 7, // 设置默认值为7天
          trigger_mode: taskFromList.trigger_mode || 0 // 设置默认触发方式
        };
        console.log("设置当前任务:", currentTask.value);
        dialogVisible.value = true;
        return;
      }

      // 如果列表中找不到，再从API返回的数据中查找
      const taskDetail = res.data.find(task => task.id === taskId);
      console.log("从API数据中查找的任务:", taskDetail);
      
      if (taskDetail) {
        const indexNames = taskDetail.index_name ? taskDetail.index_name.split(',') : [];
        currentTask.value = {
          ...taskDetail,
          mine_id: taskDetail.mineId || taskDetail.mine_id || '未知',
          task_name: taskDetail.taskName || taskDetail.task_name || '未知',
          start_time: taskDetail.startTime || taskDetail.start_time || '',
          end_time: taskDetail.endTime || taskDetail.end_time || '',
          index_names: indexNames,
          status: taskDetail.status,
          taskType: taskDetail.trigger_mode === 0 ? '按阈值触发' : '按时间触发',
          executionInterval: taskDetail.executionInterval || 7, // 设置默认值为7天
          trigger_mode: taskDetail.trigger_mode || 0 // 设置默认触发方式
        };
        console.log("设置当前任务:", currentTask.value);
        dialogVisible.value = true;
      } else {
        console.error("未找到任务详情，任务ID:", taskId);
        proxy.$message.warning('未找到任务详情');
      }
    }
  } catch (error) {
    console.error('获取任务详情失败:', error);
    proxy.$message.error('获取任务详情失败');
  }
};

// 修改加载任务范围函数
const loadTaskRange = (item) => {
  if (!map3dUtil) {
    console.error('地图工具未初始化');
    return;
  }

  console.log("加载任务范围，任务信息:", item);

  // 如果范围已经加载，则先清除
  if (isRangeLoaded) {
    map3dUtil.clearTaskRange();
    isRangeLoaded = false;
  } else {
    // 准备数据
    const rangeData = {
      position: item.coordinates.map(coord => mars3d.LngLatPoint.fromArray(coord)),
      taskName: item.taskName,
      taskId: item.id   // 添加taskId到数据中
    };

    console.log("准备添加的范围数据:", rangeData);

    // 使用 addTaskRange 方法添加范围
    map3dUtil.addTaskRange(rangeData);
    
    // 通过引用获取taskRangeLayer中的图形
    if (map3dUtil.taskRangeLayer) {
      const graphics = map3dUtil.taskRangeLayer.graphics;
      console.log("任务范围图层中的图形:", graphics);
      
      if (graphics && graphics.length > 0) {
        // 为所有图形添加属性
        graphics.forEach(graphic => {
          graphic.attr = {
            taskId: item.id,
            task_id: item.id,
            taskName: item.taskName
          };
          console.log("设置图形属性后:", graphic.attr);
        });
      }
    }
    
    isRangeLoaded = true;
    console.log("任务范围已加载");
  }
};

// 修改显示任务详情函数
const showTaskDetail = (item) => {
  console.log("开始显示任务详情，参数:", item);
  
  if (!item) {
    console.error("任务详情参数为空");
    return;
  }

  if (typeof item === 'object' && item.id) {
    console.log("传入的是任务对象，ID:", item.id);
    getTaskDetail(item.id);
  } else if (typeof item === 'string' || typeof item === 'number') {
    console.log("传入的是任务ID:", item);
    getTaskDetail(item);
  } else {
    console.error("无效的任务详情参数类型:", typeof item);
  }
};

// 修改监听弹窗关闭事件
watch(dialogVisible, (newVal) => {
  if (!newVal) {
    // 关闭弹窗时不清除任务范围
    currentTask.value = null;
  }
});

// 组件卸载时清理
onUnmounted(() => {
  if (map3dUtil) {
    map3dUtil.clearTaskRange();
  }
  // 移除任务创建事件监听
  emitter.off('taskCreated', handleNewTask);
  // 不需要移除地图点击事件监听，因为已经在父组件中处理
});

// 组件挂载时获取任务列表和注册事件监听
onMounted(() => {
  console.log('组件挂载，开始获取任务列表');
  // getTaskList();
  
  // 注册任务创建事件监听
  console.log('注册任务创建事件监听');
  emitter.on('taskCreated', handleNewTask);
});

// 处理新任务创建的函数
const handleNewTask = (newTask) => {
  console.log('收到新任务创建事件:', newTask);
  
  // 处理新任务的状态
  const now = new Date();
  const startTime = new Date(newTask.start_time);
  const endTime = new Date(newTask.end_time);
  
  let status = 1; // 默认进行中
  if (now > endTime) {
    status = 2; // 已完成
  } else if (now < startTime) {
    status = 3; // 已中断
  }

  // 创建新任务对象，保存完整信息
  const taskItem = {
    ...newTask, // 保存所有原始数据
    id: newTask.id || Date.now(), // 确保有ID
    taskName: newTask.taskName || newTask.task_name,
    taskType: newTask.trigger_mode === 0 ? '按阈值触发' : '按时间触发',
    status,
    coordinates: newTask.executionArea?.coordinates?.[0] || [],
    // 确保任务详情所需的字段都存在
    mineId: newTask.mineId || newTask.mine_id,
    startTime: newTask.startTime || newTask.start_time,
    endTime: newTask.endTime || newTask.end_time,
    dataName: newTask.dataName || newTask.index_name,
    executionArea: newTask.executionArea,
    executionInterval: newTask.executionInterval
  };

  console.log('处理后的新任务:', taskItem);

  // 将新任务添加到列表开头
  list.value.unshift(taskItem);

  // 更新统计信息
  const completedCount = list.value.filter(item => item.status === 2).length;
  const inProgressCount = list.value.filter(item => item.status === 1).length;
  const interruptedCount = list.value.filter(item => item.status === 3).length;

  statisticsList.value = [
    { name: '已完成', num: completedCount },
    { name: '进行中', num: inProgressCount },
    { name: '已中断', num: interruptedCount }
  ];
};

const emit = defineEmits(['addTrack','clearTrack']);

// 获取轨迹
const getTrack = (item) => {
  emit('addTrack',item)
}

// 清除轨迹
const removeTrack = (item) => {
  emit('clearTrack',item)
}

// 修改日期格式化函数
const formatDate = (dateString) => {
  if (!dateString) return '未知';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '未知';
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch (error) {
    console.error('日期格式化错误:', error);
    return '未知';
  }
};

// 添加测试图层的函数
const addTestLayer = () => {
  if (!map3dUtil) {
    console.error('地图未初始化');
    return;
  }

  try {
    // 获取图层的能力信息
    fetch('http://10.100.255.37:1909/geoserver/cloudgis/wms?service=WMS&version=1.1.0&request=GetCapabilities', {
      headers: {
        'Authorization': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJhZG1pbiIsInJvbGUiOjEsImVtYWlsIjoiYWRtaW5AYWRtaW4uY29tIiwibmFtZSI6ImFkbWluIiwiaWF0IjoxNzMzOTE4MzYzLCJleHAiOjE3NjU0NTQzNjN9.5xeW7kwzy4Y8gSEgqSJI22rbf6-Fe7at06Bdr7Llj1U'
      }
    })
      .then(response => {
        map3dUtil.addEcologicalData(res.data);
      })
     
      .catch(error => {
        console.error('获取图层信息失败:', error);
        proxy.$modal.alert('获取图层信息失败，请检查网络连接或服务地址');
      });
  } catch (error) {
    console.error('添加图层失败:', error);
    proxy.$modal.alert('添加图层失败，请检查网络连接或服务地址');
  }
};

// 计算任务进度百分比
const progressPercent = computed(() => {
  if (!currentTask.value?.start_time || !currentTask.value?.end_time) return 0;
  
  const start = new Date(currentTask.value.start_time).getTime();
  const end = new Date(currentTask.value.end_time).getTime();
  const now = new Date().getTime();
  
  if (now <= start) return 0;
  if (now >= end) return 100;
  
  return ((now - start) / (end - start)) * 100;
});

// 获取状态图标
const getStatusIcon = (status) => {
  switch(status) {
    case 1: return 'el-icon-loading';
    case 2: return 'el-icon-circle-check';
    case 3: return 'el-icon-warning';
    default: return 'el-icon-question';
  }
};

// 获取状态样式类
const getStatusClass = (status) => {
  switch(status) {
    case 1: return 'status-running';
    case 2: return 'status-completed';
    case 3: return 'status-interrupted';
    case 0: return 'status-not-started';
    default: return 'status-unknown';
  }
};

// 获取状态描述
const getStatusDescription = (status) => {
  switch(status) {
    case 0: return '任务尚未开始执行';
    case 1: return '任务正在执行中，请等待完成';
    case 2: return '任务已成功完成';
    case 3: return '任务执行过程中出现异常，已中断';
    default: return '未知状态';
  }
};

// 计算已执行时间
const executedTime = computed(() => {
  if (!currentTask.value?.start_time) return 0;
  const start = new Date(currentTask.value.start_time).getTime();
  const now = new Date().getTime();
  return Math.max(0, now - start);
});

// 计算剩余时间
const remainingTime = computed(() => {
  if (!currentTask.value?.end_time) return 0;
  const end = new Date(currentTask.value.end_time).getTime();
  const now = new Date().getTime();
  return Math.max(0, end - now);
});

// 格式化时间间隔
const formatDuration = (milliseconds) => {
  if (!milliseconds) return '0分钟';
  const minutes = Math.floor(milliseconds / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) {
    return `${days}天${hours % 24}小时`;
  } else if (hours > 0) {
    return `${hours}小时${minutes % 60}分钟`;
  } else {
    return `${minutes}分钟`;
  }
};

// 获取参量图标
const getParameterIcon = (indexName) => {
  const icons = {
    '温度': 'el-icon-temperature',
    '湿度': 'el-icon-water-drop',
    '压力': 'el-icon-pressure',
    '振动': 'el-icon-vibration',
    '位移': 'el-icon-position',
    '应力': 'el-icon-force',
    '应变': 'el-icon-deformation',
    '声发射': 'el-icon-sound',
    '气体': 'el-icon-gas',
    '水位': 'el-icon-water-level'
  };
  return icons[indexName] || 'el-icon-data-analysis';
};

// 获取参量样式类
const getParameterClass = (indexName) => {
  const classes = {
    '温度': 'temperature',
    '湿度': 'humidity',
    '压力': 'pressure',
    '振动': 'vibration',
    '位移': 'displacement',
    '应力': 'stress',
    '应变': 'strain',
    '声发射': 'acoustic',
    '气体': 'gas',
    '水位': 'water'
  };
  return classes[indexName] || 'default';
};

// 获取参量层级缩写
const getLayerAbbr = (indexName) => {
  const layerMap = {
    // 大气层
    '滞尘量': '气',
    '甲烷含量': '气',
    '气溶胶指数': '气',
    '二氧化氮指数': '气',
    // 生物层
    '土壤调节植被指数': '生',
    'NDVI': '生',
    'EVI': '生',
    '植物多样性': '生',
    '生物量': '生',
    '叶绿素含量': '生',
    '叶黄素含量': '生',
    '叶面积指数': '生',
    '乔灌草均质性指数': '生',
    '短波红外植被指数': '生',
    '植被覆盖度': '生',
    'MSI': '生',
    'NDWI': '生',
    'GCI(绿度指数)': '生',
    '郁闭度': '生',
    '冠层含水率': '生',
    // 水体层
    '水体面积': '水',
    '悬浮物浓度': '水',
    '藻类叶绿素浓度': '水',
    '水体透明度': '水',
    '水体温度': '水',
    '归一化差异水体指数': '水',
    '溶解性有机物': '水',
    // 土壤层
    '粗糙度': '土',
    '地表温度': '土',
    '裸土指数': '土',
    '土壤湿度': '土',
    '土壤PH值': '土',
    '土壤有机质': '土',
    '土壤含水率': '土',
    '土壤紧实度': '土',
    // 双碳层
    '净初级生产力': '碳',
    '总初级生产力': '碳',
    '净生态系统生产力': '碳',
    '地上生物量碳储量': '碳',
    '土壤有机碳': '碳',
    '植被碳吸收': '碳',
    '碳利用效率': '碳',
    '归一化差异碳指数': '碳',
    '土壤碳指数': '碳',
    // 水文地质层
    '大气水汽含量': '地',
    '地形湿度指数': '地',
    '坡度': '地',
    '坡向': '地',
    '地表侵蚀': '地',
    // 其他层
    '土壤类型': '其',
    '剥采排复': '其',
    '边坡形态参数': '其',
    '土地占用指数': '其',
    '土地利用类型': '其'
  };
  return layerMap[indexName] || '其';
};

// 获取层级背景色
const getLayerColor = (indexName) => {
  const layerColors = {
    '气': 'rgba(33, 150, 243, 0.2)',    // 大气层 - 蓝色
    '水': 'rgba(0, 188, 212, 0.2)',     // 水体层 - 青色
    '土': 'rgba(139, 195, 74, 0.2)',    // 土壤层 - 绿色
    '生': 'rgba(76, 175, 80, 0.2)',     // 生物层 - 深绿色
    '碳': 'rgba(156, 39, 176, 0.2)',    // 双碳层 - 紫色
    '地': 'rgba(255, 152, 0, 0.2)',     // 水文地质层 - 橙色
    '其': 'rgba(158, 158, 158, 0.2)'    // 其他层 - 灰色
  };
  return layerColors[getLayerAbbr(indexName)] || 'rgba(158, 158, 158, 0.2)';
};

// 获取层级文字颜色
const getLayerTextColor = (indexName) => {
  const layerTextColors = {
    '气': '#2196f3',    // 大气层 - 蓝色
    '水': '#00bcd4',    // 水体层 - 青色
    '土': '#8bc34a',    // 土壤层 - 绿色
    '生': '#4caf50',    // 生物层 - 深绿色
    '碳': '#9c27b0',    // 双碳层 - 紫色
    '地': '#ff9800',    // 水文地质层 - 橙色
    '其': '#9e9e9e'     // 其他层 - 灰色
  };
  return layerTextColors[getLayerAbbr(indexName)] || '#9e9e9e';
};

// 修改编辑表单相关的状态
const editDialogVisible = ref(false);
const dataSelectDialogVisible = ref(false);
const activeName = ref('大气参量');
const dataList = ref(JSON.parse(JSON.stringify(dataGroup)));
const editForm = reactive({
  id: '',
  taskName: '',
  taskType: 'time',
  taskCycle: 0,
  choiceRange: 0,
  taskRange: '',
  startTime: '',
  endTime: '',
  indexNames: []
});

// 添加任务类型和周期选项
const taskTypeList = ref([
  {label:'按时间触发', value: 'time'},
  {label:'按阈值触发', value: 'threshold'}
]);
const taskCycleList = ref([
  {label:'每7天', value: 7},
  {label:'每14天', value: 14},
  {label:'每30天', value: 30}
]);

// 修改修改任务方法
const handleEditTask = () => {
  if (!currentTask.value) return;
  
  // 填充表单数据
  editForm.id = currentTask.value.id;
  editForm.taskName = currentTask.value.task_name;
  editForm.taskType = currentTask.value.trigger_mode === 0 ? 'time' : 'threshold';
  editForm.taskCycle = currentTask.value.executionInterval || 7;
  editForm.startTime = currentTask.value.start_time;
  editForm.endTime = currentTask.value.end_time;
  editForm.indexNames = currentTask.value.index_names || [];
  editForm.taskRange = currentTask.value.executionArea ? JSON.stringify(currentTask.value.executionArea.coordinates[0]) : '';
  
  // 关闭详情弹窗，打开修改弹窗
  dialogVisible.value = false;
  editDialogVisible.value = true;
};

// 添加数据选择相关方法
const handleClick = () => {
  dataSelectDialogVisible.value = true;
};

const sureData = () => {
  if (editForm.indexNames.length === 0) {
    proxy.$message.warning('请至少选择一个数据');
    return;
  }
  dataSelectDialogVisible.value = false;
};

// 删除选择的数据
const handleRemoveTag = (tag) => {
  editForm.indexNames.splice(editForm.indexNames.indexOf(tag), 1);
};

// 修改提交编辑的方法
const submitEditTask = async () => {
  try {
    // 验证表单
    if (!editForm.taskName) {
      proxy.$message.warning('请输入任务名称');
      return;
    }
    if (!editForm.taskType) {
      proxy.$message.warning('请选择触发方式');
      return;
    }
    if (editForm.choiceRange === 1 && !editForm.taskRange) {
      proxy.$message.warning('请绘制或上传执行范围');
      return;
    }
    if (!editForm.startTime) {
      proxy.$message.warning('请选择开始时间');
      return;
    }
    if (!editForm.endTime) {
      proxy.$message.warning('请选择结束时间');
      return;
    }
    if (editForm.indexNames.length === 0) {
      proxy.$message.warning('请选择数据');
      return;
    }

    // 验证时间
    if (new Date(editForm.endTime) <= new Date(editForm.startTime)) {
      proxy.$message.warning('结束时间必须晚于开始时间');
      return;
    }

    // 模拟修改成功
    proxy.$message.success('任务修改成功');
    
    // 更新当前任务数据
    const index = list.value.findIndex(item => item.id === editForm.id);
    if (index !== -1) {
      list.value[index] = {
        ...list.value[index],
        taskName: editForm.taskName,
        task_name: editForm.taskName,
        trigger_mode: editForm.taskType === 'time' ? 0 : 1,
        executionInterval: editForm.taskCycle,
        start_time: editForm.startTime,
        end_time: editForm.endTime,
        index_name: editForm.indexNames.join(','),
        index_names: editForm.indexNames
      };
    }
    
    // 关闭弹窗
    editDialogVisible.value = false;
    
    // 模拟API调用
    console.log('模拟调用修改任务API，任务数据:', {
      id: editForm.id,
      taskName: editForm.taskName,
      trigger_mode: editForm.taskType === 'time' ? 0 : 1,
      executionInterval: editForm.taskCycle,
      start_time: editForm.startTime,
      end_time: editForm.endTime,
      index_name: editForm.indexNames.join(',')
    });
  } catch (error) {
    console.error('修改任务失败:', error);
    proxy.$message.error('修改任务失败');
  }
};

// 修改删除任务方法
const handleDeleteTask = async () => {
  if (!currentTask.value) return;
  
  try {
    // 显示确认对话框
    await proxy.$modal.confirm('确定要删除该任务吗？此操作不可恢复！');
    
    // 模拟删除成功
    proxy.$message.success('任务删除成功');
    
    // 从列表中移除该任务
    const index = list.value.findIndex(item => item.id === currentTask.value.id);
    if (index !== -1) {
      list.value.splice(index, 1);
    }
    
    // 关闭弹窗
    dialogVisible.value = false;
    
    // 清除地图上的任务范围
    if (map3dUtil) {
      map3dUtil.clearTaskRange();
    }
    
    // 更新统计信息
    updateStatistics();
    
    // 模拟API调用
    console.log('模拟调用删除任务API，任务ID:', currentTask.value.id);
    // 实际API调用时替换为：
    // const res = await deleteAutoUpdateTask(currentTask.value.id);
    // if (res.code === 200) {
    //   proxy.$message.success('任务删除成功');
    //   // ... 其他操作
    // } else {
    //   proxy.$message.error(res.msg || '任务删除失败');
    // }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除任务失败:', error);
      proxy.$message.error('删除任务失败');
    }
  }
};

// 添加更新统计信息的方法
const updateStatistics = () => {
  const now = new Date();
  let completedCount = 0;
  let inProgressCount = 0;
  let interruptedCount = 0;

  list.value.forEach(item => {
    const startTime = new Date(item.start_time);
    const endTime = new Date(item.end_time);
    
    if (now > endTime) {
      completedCount++;
    } else if (now < startTime) {
      interruptedCount++;
    } else {
      inProgressCount++;
    }
  });

  statisticsList.value = [
    { name: '已完成', num: completedCount },
    { name: '进行中', num: inProgressCount },
    { name: '已中断', num: interruptedCount }
  ];
};

// 通过任务ID查找并显示任务详情
function showTaskDetailById(taskId) {
  if (!taskId) {
    console.error("任务ID为空");
    return;
  }
  
  console.log("通过ID显示任务详情:", taskId);
  console.log("当前任务列表:", list.value);
  
  const task = list.value.find(item => item.id === taskId);
  console.log("找到的任务:", task);
  
  if (task) {
    showTaskDetail(task);
  } else {
    console.error("未找到对应任务，任务ID:", taskId);
    proxy.$message.warning('未找到对应任务信息');
  }
}

// 暴露给父组件调用的方法
defineExpose({
  showTaskDetailById
});

</script>

<style lang="less" scoped>
.chart {
  margin-top: 10px;
  flex: 2;
  .statistics {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0px 10px;
    >div {
      width: 114px;
      background-image: url("@/assets/images/bi/bg-iot.png");
      background-size: 100% 100%;
      margin: 10px 0px 0px 0px;
      >div:nth-child(1) {
        margin-top: 5px;
        font-family: PangMen;
        color: #fff;
        text-align: center;
        font-size: 18px;
      }
      >div:nth-child(2) {
        display: flex;
        align-items: center;
        justify-content: center;
        >div {
          font-family: PangMen;
          color: #a4ebf1;
          text-align: center;
          font-size: 22px;
          width: 50px;
        }
      }
    }
  }
  .carwar{
    height: 100%;
    font-size: 16px;
    font-weight: 400;
    flex: 1;
    position: relative;
    .thead{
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
        max-width:170px;
        text-align: center;
      }
      >span:nth-child(2){
        max-width:90px;
        text-align: center;
      }
      >span:nth-child(3){
        max-width:90px;
        text-align: center;
      }
      >div{
        flex:1;
        text-indent: 0px;
        overflow: hidden;
      }
      >div:nth-child(1){
        max-width:170px;
        text-align: center;
        white-space: pre-wrap;
        display: flex;
        justify-content: center;
        align-items: center;
        padding-left: 10px;
        box-sizing: border-box;
      }
      >div:nth-child(2){
        max-width:90px;
        text-align: center;
        line-height: 34px;
      }
      >div:nth-child(3){
        max-width:90px;
        text-align: center;
        line-height: 34px;
      }
    }
  }
}

.task-dialog {
  :deep(.el-dialog__body) {
    padding: 30px;
    background: rgba(7, 22, 60, 0.8);
  }
  :deep(.el-dialog__title) {
    color: #fff;
    font-size: 20px;
    font-weight: bold;
  }
  :deep(.el-dialog__header) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 20px;
  }
}

.task-info {
  .info-group {
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);

    &:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    .group-title {
      font-size: 18px;
      font-weight: bold;
      color: #fff;
      margin-bottom: 20px;
      padding-left: 10px;
      border-left: 4px solid #00d8ff;
    }
  }

  .info-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .info-item {
    display: flex;
    align-items: center;
    min-height: 32px;
    
    .label {
      width: 180px;
      color: rgba(255, 255, 255, 0.8);
      text-align: right;
      margin-right: 10px;
      flex-shrink: 0;
    }
    
    .value {
      flex: 1;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .parameter-cards {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    min-height: 100px;
  }

  .parameter-card {
    display: flex;
    align-items: center;
    border-radius: 8px;
    padding: 15px;
    position: relative;
    overflow: hidden;
    min-width: 200px;
    max-width: 300px;
    flex: 1;
    background: rgba(255, 255, 255, 0.05);
    transition: all 0.3s ease;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    &.temperature {
      background: linear-gradient(135deg, rgba(255, 87, 34, 0.1), rgba(255, 152, 0, 0.1));
      .parameter-icon {
        background: rgba(255, 87, 34, 0.2);
        i { color: #ff5722; }
      }
      .parameter-name {
        background: linear-gradient(90deg, #ff5722, #ff9800);
        -webkit-background-clip: text;
      }
    }

    &.humidity {
      background: linear-gradient(135deg, rgba(33, 150, 243, 0.1), rgba(0, 188, 212, 0.1));
      .parameter-icon {
        background: rgba(33, 150, 243, 0.2);
        i { color: #2196f3; }
      }
      .parameter-name {
        background: linear-gradient(90deg, #2196f3, #00bcd4);
        -webkit-background-clip: text;
      }
    }

    &.pressure {
      background: linear-gradient(135deg, rgba(156, 39, 176, 0.1), rgba(103, 58, 183, 0.1));
      .parameter-icon {
        background: rgba(156, 39, 176, 0.2);
        i { color: #9c27b0; }
      }
      .parameter-name {
        background: linear-gradient(90deg, #9c27b0, #673ab7);
        -webkit-background-clip: text;
      }
    }

    &.vibration {
      background: linear-gradient(135deg, rgba(76, 175, 80, 0.1), rgba(139, 195, 74, 0.1));
      .parameter-icon {
        background: rgba(76, 175, 80, 0.2);
        i { color: #4caf50; }
      }
      .parameter-name {
        background: linear-gradient(90deg, #4caf50, #8bc34a);
        -webkit-background-clip: text;
      }
    }

    &.displacement {
      background: linear-gradient(135deg, rgba(233, 30, 99, 0.1), rgba(244, 67, 54, 0.1));
      .parameter-icon {
        background: rgba(233, 30, 99, 0.2);
        i { color: #e91e63; }
      }
      .parameter-name {
        background: linear-gradient(90deg, #e91e63, #f44336);
        -webkit-background-clip: text;
      }
    }

    &.default {
      background: linear-gradient(135deg, rgba(0, 216, 255, 0.1), rgba(0, 168, 255, 0.1));
      .parameter-icon {
        background: rgba(0, 216, 255, 0.2);
        i { color: #00d8ff; }
      }
      .parameter-name {
        background: linear-gradient(90deg, #00d8ff, #00a8ff);
        -webkit-background-clip: text;
      }
    }

    .parameter-icon {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      transition: all 0.3s ease;

      span {
        font-size: 20px;
        font-weight: bold;
      }
    }

    .parameter-content {
      flex: 1;
      min-width: 0;

      .parameter-name {
        font-size: 20px;
        font-weight: bold;
        margin-bottom: 5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        -webkit-text-fill-color: transparent;
      }

      .parameter-desc {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
      }
    }
  }

  .time-range {
    display: flex;
    flex-direction: column;
    gap: 15px;
    padding: 0 20px;

    .time-axis {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;

      .time-start,
      .time-end {
        color: #fff;
        font-size: 14px;
        min-width: 150px;
        text-align: center;
      }

      .progress-bar {
        flex: 1;
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        position: relative;
        margin: 10px 0;

        .progress {
          height: 100%;
          background: linear-gradient(90deg, #00d8ff, #00a8ff);
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .current-time {
          position: absolute;
          top: 0;
          transform: translateX(-50%);
          transition: left 0.3s ease;

          .time-dot {
            width: 8px;
            height: 8px;
            background: #fff;
            border-radius: 50%;
            margin: 0 auto;
          }

          .time-text {
            font-size: 12px;
            color: rgba(255, 255, 255, 0.8);
            margin-top: 5px;
            text-align: center;
            white-space: nowrap;
          }
        }
      }
    }

    .time-info {
      display: flex;
      justify-content: space-around;
      margin-top: 10px;

      .time-item {
        display: flex;
        align-items: center;
        gap: 5px;

        .label {
          color: rgba(255, 255, 255, 0.8);
        }

        .value {
          color: #fff;
          font-weight: 500;
        }
      }
    }
  }

  .status-card {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 8px;
    padding: 20px;
    transition: all 0.3s ease;

    &.status-not-started {
      border-left: 4px solid #0678db;
      .status-icon {
        background: rgba(6, 120, 219, 0.2);
        color: #0678db;
      }
    }

    &.status-running {
      border-left: 4px solid rgb(103, 194, 58);
      .status-icon {
        background: rgba(103, 194, 58, 0.2);
        color: rgb(103, 194, 58);
      }
    }

    &.status-completed {
      border-left: 4px solid rgb(103, 194, 58);
      .status-icon {
        background: rgba(103, 194, 58, 0.2);
        color: rgb(103, 194, 58);
      }
    }

    &.status-interrupted {
      border-left: 4px solid rgb(245, 108, 108);
      .status-icon {
        background: rgba(245, 108, 108, 0.2);
        color: rgb(245, 108, 108);
      }
    }

    .status-content {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 15px;
    }

    .status-icon {
      width: 50px;
      height: 50px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
    }

    .status-info {
      flex: 1;

      .status-text {
        font-size: 18px;
        font-weight: bold;
        color: #fff;
        margin-bottom: 5px;
      }

      .status-desc {
        font-size: 14px;
        color: rgba(255, 255, 255, 0.8);
      }
    }

    .status-progress {
      .progress-bar {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        margin-bottom: 5px;
        overflow: hidden;

        .progress {
          height: 100%;
          background: rgb(103, 194, 58);
          border-radius: 2px;
          transition: width 0.3s ease;
        }
      }

      .progress-text {
        text-align: right;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.8);
      }
    }
  }
}

.no-parameters {
  width: 100%;
  text-align: center;
  color: rgba(255, 255, 255, 0.6);
  font-size: 14px;
  padding: 20px;
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes wave {
  0% {
    transform: scale(0.5);
    opacity: 0.5;
  }
  50% {
    transform: scale(1);
    opacity: 0.2;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

.task-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  
  .el-button {
    min-width: 100px;
  }
}

.edit-task-dialog {
  :deep(.el-dialog__body) {
    padding: 30px;
    background: rgba(7, 22, 60, 0.8);
  }
  :deep(.el-dialog__title) {
    color: #fff;
    font-size: 20px;
    font-weight: bold;
  }
  :deep(.el-dialog__header) {
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    padding-bottom: 20px;
  }
  
  .mb5 {
    margin: 5px 0px; 
    width: 220px;
  }
  
  .task-name {
    padding-left: 10px;
    box-sizing: border-box;
    font-size: 18px;
    color: #fff;
    font-family: 'PangMen';
  }
  
  .btn-div {
    width: 98%;
    margin-top: 20px;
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
}
</style>
