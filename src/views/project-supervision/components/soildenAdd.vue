<template>
  <div class="soil-content" v-loading="loading">
    <img @click="addfirst" class="soil-t1" src="../../../assets/images/engine/jia.png" alt="">
    <div class="w100 flex-cc" v-if="savefirst">
      <div class="soil-t2 soil-t21">
        <img v-if="cailist.length == 1 && !firstopen" @click="addsecond" class="soil-t3" src="../../../assets/images/engine/addbig.png" alt="">
          <div class="soil-tovl">
            <el-form
                label-width="auto"
                :model="profrom"
                style="max-width: 600px"
                label-position="top"
                popper-class="soilform"
            >
              <el-form-item label="采样点名称">
                <el-input v-model="profrom.measureName" />
              </el-form-item>
              <el-form-item label="采样点坐标">
                <el-col :span="11">
                  <el-input v-model="profrom.measureLongitude" />
                </el-col>
                <el-col :span="2" class="text-center">
                  <span class="text-gray-500"></span>
                </el-col>
                <el-col :span="11">
                  <el-input v-model="profrom.measureLatitude" />
                </el-col>
              </el-form-item>
              <div class="soil-t4 flex-hlc" @click="choosepoint" v-if="firstopen">
                <span>地图选点</span>
                <img src="../../../assets/images/engine/lbs_fill.png" alt="">
              </div>
              <el-form-item label="时期" v-if="firstopen || profrom.measurePeriod">
                <el-select v-model="profrom.measurePeriod" placeholder="请选择">
                  <el-option
                      v-for="item in prooptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="采样时间" class="inwidth-100" v-if="firstopen || profrom.measureDate">
                <el-date-picker
                    v-model="profrom.measureDate"
                    type="date"
                    popper-class="custom-date-picker"
                    placeholder="选择时间"
                    size="large"
                />
              </el-form-item>
              <el-form-item label="测试值" v-if="firstopen || profrom.measureValue">
                <el-input v-model="profrom.measureValue" />
              </el-form-item>
              <div class="flex-scl" v-if="firstopen || imageUrl">
                <div class="flex-hlc soil-t5">
                  <span>测试报告</span>
                  <el-upload
                      class="avatar-uploader"
                      :auto-upload="false"
                      :show-file-list="false"
                      accept=".pdf"
                      :limit = "1"
                      :on-exceed="handleExceed"
                      :on-change="handleFileChange"
                      :before-upload="beforeAvatarUpload"
                  >
                    <img v-if="firstopen" class="avatar-uploader-icon soil-t6" src="../../../assets/images/engine/tianjia.png" alt="">
                  </el-upload>
                </div>
                <div class="flex-scl pdf-new1" >
                  <div class="flex-hlc soil-t7" v-for="(item,idx) in imageUrl">
                    <div @click="lookpdf(item)" class="flex-1 overs1 cur">{{item.name}}</div>
                    <img v-if="firstopen" @click="beforeRemove(item)" src="../../../assets/images/engine/shanchu.png" alt="">
                  </div>
                  <!--              <img v-for="item in imageUrl" :src="item.url" class="avatar" />-->
                </div>
              </div>
            </el-form>
          </div>
        <div class="w100 flex-cc soil-t22">
          <div @click="clearfirst" class="soil-t9">取消</div>
          <div v-if="!firstopen" @click="deletept()" class="soil-t11">删除</div>
          <div v-if="firstopen" class="soil-t10" @click="saveproform()">保存</div>
        </div>
      </div>
<!--      没有值就不用显示，有值说明是点击了-->
      <div class="soil-t2 soil-t21" v-if="savesecond || cailist.length > 1 ">
        <el-form
            label-width="auto"
            :model="profromtwo"
            style="max-width: 600px"
            label-position="top"
            popper-class="soilform"
        >
<!--          <el-form-item label="时期">-->
<!--            <el-select v-model="profromtwo.measurePeriod" placeholder="请选择">-->
<!--              <el-option-->
<!--                  v-for="item in prooptions"-->
<!--                  :key="item.value"-->
<!--                  :label="item.label"-->
<!--                  :value="item.value"-->
<!--              />-->
<!--            </el-select>-->
<!--          </el-form-item>-->
          <el-form-item label="采样时间" class="inwidth-100">
            <el-date-picker
                v-model="profromtwo.measureDate"
                type="date"
                popper-class="custom-date-picker"
                placeholder="选择时间"
                size="large"
            />
          </el-form-item>
          <el-form-item label="测试值">
            <el-input v-model="profromtwo.measureValue" />
          </el-form-item>
          <div class="flex-scl">
            <div class="flex-hlc soil-t5">
              <span>测试报告</span>
              <el-upload
                  class="avatar-uploader"
                  :auto-upload="false"
                  :show-file-list="false"
                  accept=".pdf"
                  :limit = "1"
                  :on-exceed="handleExceed"
                  :on-change="handleFileChangetwo"
                  :before-upload="beforeAvatarUpload"
              >
                <img v-if="savesecond" class="avatar-uploader-icon soil-t6" src="../../../assets/images/engine/tianjia.png" alt="">
              </el-upload>
            </div>
            <div class="flex-scl">
              <div class="flex-hlc soil-t7" v-for="item in imageUrltwo">
                <div @click="lookpdf(item)" class="flex-1 overs1 cur">{{item.name}}</div>
                <img v-if="savesecond" @click="beforeRemovetwo(item)" src="../../../assets/images/engine/shanchu.png" alt="">
              </div>
              <!--              <img v-for="item in imageUrl" :src="item.url" class="avatar" />-->
            </div>
          </div>
        </el-form>
        <div class="w100 flex-cc soil-t22" v-if="savesecond">
          <div @click="clearsecond" class="soil-t9">取消</div>
          <div @click="saveproformtwo()" class="soil-t10">保存</div>
        </div>
      </div>
      <div class="soil-t2" v-if="lookfirst && cailist.length > 1">
        <div id="zhubar"></div>
      </div>
    </div>
    <!--      地图选点-->
    <el-dialog
        v-model="chooselook"
        title="地图选点"
        width="600"
    >
      <div class="mapdiv">
        <chooseMap @getlnglat="getlnglat"></chooseMap>
      </div>
    </el-dialog>
    <!--      地图选点-->
    <el-dialog
        v-model="pdflookdia"
        title="采样报告"
        width="60%"
    >
      <div class="mappdf">
       <iframe
           width="100%"
        height="600px"
        frameborder="0" :src="pdfurl"></iframe>
      </div>
    </el-dialog>
  </div>
</template>
<!--11-->
<script setup>
import { watch, reactive, ref, onMounted, onUnmounted } from "vue";
import { SetUp, StarFilled,  Operation, CircleCheck } from '@element-plus/icons-vue'
import {deletepoint,getPonlist,addproform, addproformfirst} from '@/api/ai-intel.js'
import chooseMap from './chooseMap.vue' // 地图选点
import { ElMessage, ElMessageBox } from 'element-plus'
const labelPosition = ref('right')

const profrom = ref({
  measureName: '',
  measureLongitude: '',
  measureLatitude: '',
  measurePeriod: '',
  measureDate: '',
  measureValue: '',
})
const profromtwo = ref({
  measureName: '',
  measureLongitude: '',
  measureLatitude: '',
  measurePeriod: '',
  measureDate: '',
  measureValue: '',
})
const prooptions = [
  {
    value: 'beforeProject',
    label: '项目建设前',
  },
  {
    value: 'duringProject',
    label: '项目进行中',
  },
  {
    value: 'afterProject',
    label: '项目结束后',
  }
]
const emit = defineEmits(['closeTopics', 'viewDetail','loadPoint','deleteloadPoint']);
const tifDataList = ref([])
const listLoading = ref(false)
const loading = ref(false)
const savefirst = ref(false)//显示总框-点击标记点也显示
const firstopen = ref(false)//第一次添加的时候
const lookfirst = ref(false)//显示echasrt-说明是点击点了
const savesecond = ref(false)
const chooselook = ref(false)//是否显示地图选点
const pdflookdia = ref(false)//是否显示地图选点
const marinfo=ref({})//子工程信息
const pdfurl=ref('')
import { Plus } from '@element-plus/icons-vue'
import * as echarts from "echarts";
// 父组件传值
const props = defineProps({
  childTopics: {
    type: Object,
    required: true,
    default: {}
  },
  monitorIndexId: {
    type:[String, Object, Array, Number],
    default: ''
  },
  ponintinfo: {
    type:[String, Object, Array, Number],
    default: ''
  },
  lnglatninfo: {
    type:[String, Object, Array, Number],
    default: ''
  },
});
// www
watch(
    () => props.ponintinfo,
    (newVal, oldVal) => {
      console.log('点击坐标')
      echopoint()
    },
    { deep: true }
)
watch(
    () => props.lnglatninfo,
    (newVal, oldVal) => {
      console.log('坐标选择完了')
      backlnglat()
    },
    { deep: true }
)

const backlnglat=()=>{
  console.log('props.lnglatninfo',props.lnglatninfo)
  profrom.value.measureLongitude = props.lnglatninfo.lng
  profrom.value.measureLatitude = props.lnglatninfo.lat
  savefirst.value = true
}
const imageUrl = ref([])
const imageUrltwo = ref([])
// 初始化长连接
onMounted(() => {
  marinfo.value = props.childTopics.detail.subTopicList&&props.childTopics.detail.subTopicList.length > 0?props.childTopics.detail.subTopicList[0]:{}
})
const choosepoint=()=>{
  savefirst.value = false
  emit('addpointn','')

  // chooselook.value = true
}
const lookpdf=(item)=>{
  if(item.uid){
    pdfurl.value = URL.createObjectURL(item.raw)
  }else{
    pdfurl.value = item.url
  }
  pdflookdia.value = true
}
// const handleAvatarSuccess = (
//     response,
//     uploadFile
// ) => {
//   console.log(response,uploadFile)
//   if(response.data){
//     imageUrl.value.push({name:'res.data',url:response.data})
//   }
//   // imageUrl.value = URL.createObjectURL(!uploadFile.raw)
// }
// 二次或者多次添加
const addsecond=()=>{
  savesecond.value = true
}
const addfirst=()=>{
  firstopen.value = true
  profrom.value = {
    measureName: '',
    measureLongitude: '',
    measureLatitude: '',
    measurePeriod: '',
    measureDate: '',
    measureValue: '',
  }
  imageUrl.value = []
  profromtwo.value = {
    measureName: '',
    measureLongitude: '',
    measureLatitude: '',
    measurePeriod: '',
    measureDate: '',
    measureValue: '',
  }
  imageUrltwo.value = []
  cailist.value = []
  savefirst.value = savefirst.value?false:true

}
// 点击回显回显数据
const echopoint=()=>{
  firstopen.value = false
  profrom.value = props.ponintinfo//这里没有采样数据-只有点的数据
  lookfirst.value = true//显示echarts
  cailist.value = []
  profromtwo.value = {
    measureName: '',
    measureLongitude: '',
    measureLatitude: '',
    measurePeriod: '',
    measureDate: '',
    measureValue: '',
  }
  imageUrltwo.value = []
  // 获取echarts数据-采样数据
  getecharts(profrom.value.measurePointId)
  // loading.value = true
}
const cailist=ref([])//采样数据集合-不大于两条不显示echarts
const getecharts=(id)=>{
  let myChartbar;
// 定义一组渐变色
  const colorList = [
    new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(0, 229, 208, 1)' },
      { offset: 1, color: 'rgba(0, 229, 208, 0.1)' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(229, 162, 2, 1)' },
      { offset: 1, color: 'rgba(229, 162, 2, 0.1)' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(184, 130, 48, 1)' },
      { offset: 1, color: 'rgba(184, 130, 48, 0)' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(160, 207, 255, 1)' },
      { offset: 1, color: 'rgba(160, 207, 255, 0)' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(243, 209, 158, 1)' },
      { offset: 1, color: 'rgba(243, 209, 158, 0)' }
    ]),
    new echarts.graphic.LinearGradient(0, 0, 0, 1, [
      { offset: 0, color: 'rgba(103, 194, 58, 1)' },
      { offset: 1, color: 'rgba(103, 194, 58, 0)' }
    ]),
  ];
  let params = {
    measurePointId:id
  }
  const data =ref([]);
  const xdata =ref([]);
  // 获取采样点采样数据，回显第一个
  getPonlist(params).then(res=>{
    if(res.data){
      cailist.value = res.data
      res.data.forEach((item,idx)=>{
        if(idx == 0){
          profrom.value.measureDate = item.measureDate
          profrom.value.measurePeriod = item.measurePeriod
          profrom.value.measureValue = item.measureValue
          // imageUrl.value= [{name:'测试报告',url:('https://www.cumthuance.top:444/api'+item.minioObject)}]
          imageUrl.value= [{name:'土壤样品检测报告',url:('https://www.cumthuance.top:444/eg-supervision'+item.minioObject)}]
        }
        if(res.data.length > 1 && idx == 1){
          profromtwo.value.measureDate = item.measureDate
          profromtwo.value.measurePeriod = item.measurePeriod
          profromtwo.value.measureValue = item.measureValue
          // imageUrl.value= [{name:'测试报告',url:('https://www.cumthuance.top:444/api'+item.minioObject)}]
          imageUrltwo.value= [{name:'土壤样品检测报告',url:('https://www.cumthuance.top:444/eg-supervision'+item.minioObject)}]
        }
        data.value.push(item.measureValue)
        xdata.value.push(item.measureDate.toString())
      })
      loading.value = false
      savefirst.value = true
      if(res.data.length<2){
        return false
      }
      setTimeout(()=>{
        let optionbar = {
          // legend: {
          //   show: true,
          //   left: 'center',
          //   top: 10,
          // },
          title: {
            text:data.value[0]>data.value[1]?'同比下降20%':'同比增长20%',
            left: 'center', // 标题水平位置
            top: '0%', // 标题垂直位置
            textStyle: {
              fontSize: 18,
              fontWeight: 'bold',
              color: '#fff'
            },
            subtextStyle: {
              fontSize: 14,
              color: '#999'
            }
          },
          tooltip: {
            trigger: 'axis',
            axisPointer: {
              type: 'shadow'
            }
          },
          grid: {
            left: '18%',
            right: '10%',
            top: '14%',
            bottom: '6%'
          },
          // 顶部标签配置
          label: {
            show: true,              // 显示标签
            position: 'top',         // 位置：top, bottom, inside, left, right
            color: '#fff',           // 文字颜色
            // fontSize: 12,
            // fontWeight: 'bold',
            // // 格式化显示内容
            // formatter: function(params) {
            //   // params.value 是数值
            //   return params.value + '万';
            //   // 或者使用模板
            //   // return `{a|${params.value}}\n{b|万元}`;
            // },
            // 距离柱子的距离
            distance: 5              // 标签与柱子的距离
          },
          xAxis: {
            type: 'category',
            data: xdata.value,
            // axisTick: {
            //   show: false
            // },
            // 隐藏刻度标签
            // axisLabel: {
            //   show: false
            // },
            axisLabel: {
              show: true, // 改为true
              color: '#fff', // 设置文字颜色
              fontSize: 12, // 可选：设置字体大小
              // 如果文字太长，可以旋转或换行
              // rotate: 45, // 旋转45度
              // interval: 0 // 显示所有标签，0表示全部显示
            },
          },
          yAxis: {
            type: 'value',
            // 修改 Y 轴标签字体颜色
            axisLabel: {
              color: '#fff',           // 字体颜色
            },
            // 只取消Y轴方向的网格线
            splitLine: {
              show: false
            }
          },
          series: [
            {
              // data: [120, 200, 150],
              // name:'111',
              type: 'bar',
              data: data.value.map((value, index) => ({
                value: value,
                itemStyle: {
                  color: colorList[index % colorList.length]
                }
              })),
              barWidth: 20,
            }
          ]
        }
        if(document.getElementById("zhubar")){
          myChartbar = echarts.init(document.getElementById("zhubar"), null, {
            locale: "ZH",
          });
          myChartbar.setOption(optionbar, true);
        }
      },800);
    }
  }).catch(err=>{
    loading.value = false
  })

}
// 取消弹窗
const clearsecond = ()=>{
  savesecond.value = false
  imageUrltwo.value = []
}
const getlnglat=(lng,lat)=>{
  console.log('lat,lng',lng,lat)
  chooselook.value = false
  profrom.value.measureLongitude = lng
  profrom.value.measureLatitude = lat
}
// 关闭添加
const clearfirst = ()=>{
  savefirst.value = false
  savesecond.value = false
  lookfirst.value = false
  imageUrl.value = []
  imageUrltwo.value = []
}
const beforeAvatarUpload = (rawFile) => {
  // if (rawFile.type !== 'pdf') {
  //   ElMessage.error('Avatar picture must be JPG format!')
  //   return false
  // } else if (rawFile.size / 1024 / 1024 > 2) {
  //   ElMessage.error('Avatar picture size can not exceed 2MB!')
  //   return false
  // }
  return true
}

const handleExceed=()=>{
  ElMessage({
    message: '只能上传1个文件！',
    type: 'warning',
  })
}
const handleFileChange = (file, fileList) => {
  imageUrl.value = fileList
  console.log('imageUrl.value',imageUrl.value)
}
const handleFileChangetwo = (file, fileList) => {
  imageUrltwo.value = fileList
}
const beforeRemove=(file)=>{
 const imgidc =  imageUrl.value.findIndex(item => {
    return item.uid === file.uid
  })
  imgidc === -1 ? '' : imageUrl.value.splice(imgidc, 1);
}
const beforeRemovetwo=(file)=>{
 const imgidc =  imageUrltwo.value.findIndex(item => {
    return item.uid === file.uid
  })
  imgidc === -1 ? '' : imageUrltwo.value.splice(imgidc, 1);
}
// 222
const deletept=()=>{
  console.log('profrom.value',profrom.value)
  // emit('deleteloadPoint',profrom.value.subTopicId,profrom.value.measurePointId)
  // return false
  ElMessageBox.confirm(
      '确认删除吗?',
      '提示',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
  )
      .then(() => {
        emit('deleteloadPoint',profrom.value.subTopicId,profrom.value.measurePointId)
        let data={
          samplePointId:profrom.value.measurePointId
        }
        setTimeout(()=>{
          deletepoint(data).then(res=>{
            ElMessage({
              type: 'success',
              message: '删除成功！',
            })
            emit('loadPoint')
            savefirst.value = false
          })
        },1000)

      })
      .catch(() => {

      })
}
// 保存内容
const saveproform = ()=>{
  const formData = new FormData()
  if(imageUrl.value.length>0){
    formData.append('file', imageUrl.value[0].raw)
  }
  formData.append('measureName', profrom.value.measureName)
  formData.append('subTopicId',marinfo.value.subTopicId)
  formData.append('indexId', props.monitorIndexId)
  formData.append('measureLongitude', profrom.value.measureLongitude)
  formData.append('measureLatitude', profrom.value.measureLatitude)
  formData.append('measurePeriod', profrom.value.measurePeriod)
  formData.append('measureDate', profrom.value.measureDate?timefilter(profrom.value.measureDate):'')
  formData.append('measureValue', profrom.value.measureValue)
  // formData.append('measureHeight', 10)
  addproformfirst(formData).then(res=>{
    if(res.code == 200){
      savefirst.value = false
      ElMessage({
        message: res.msg,
        type: 'success',
      })
      emit('loadPoint','')
    }
  })
}
// 保存内容-二次添加
const saveproformtwo = ()=>{
  const formData = new FormData()
  if(imageUrltwo.value.length>0){
    formData.append('file', imageUrltwo.value[0].raw)
  }
  formData.append('measurePointId', profrom.value.measurePointId)
  formData.append('measurePeriod', profromtwo.value.measurePeriod)
  formData.append('measureDate', profromtwo.value.measureDate?timefilter(profromtwo.value.measureDate):'')
  formData.append('measureValue', profromtwo.value.measureValue)
  // formData.append('measureHeight', 10)
  addproform(formData).then(res=>{
    if(res.code == 200){
      ElMessage({
        message: res.msg,
        type: 'success',
      })
      savesecond.value = false
      getecharts(profrom.value.measurePointId)
    }
  })
}
const timefilter = (time,num)=>{
  var date = new Date(time);
  var y = date.getFullYear();
  var m = date.getMonth() + 1;
  m = m < 10 ? "0" + m : m;
  var d = date.getDate();
  d = d < 10 ? "0" + d : d;
  var h = date.getHours();
  h = h < 10 ? "0" + h : h;
  var minute = date.getMinutes();
  minute = minute < 10 ? "0" + minute : minute;
  var s = date.getSeconds();
  s = s < 10 ? "0" + s : s;
  if(num == 1){
    return y + "-" + m + "-" + d+ ' ' + h + ':' + minute + ':' + s;
  }else if(num == 2){
    return y + "-" + m
  }else{
    return y + "-" + m + "-" + d
  }
}


// 初始化生态参量-植物多样性


// 点击详情
function choiceThreeMenu(item, index) {
  
}

// 关闭参量反演
function closeEcological() {
  
}

</script>

<style lang="less" scoped>
:deep(.el-form-item--default){
    margin-bottom: 5px;
}
:deep(.el-form-item--label-top .el-form-item__label){
   font-size: 16px;
}
.soilform{

}
.pdf-new1{
  min-height: 28PX;
}
.mapdiv{
  box-sizing: border-box;
  padding:0 10px 10px 10px;
}
.mappdf{
  box-sizing: border-box;
  padding:0 10px 10px 10px;
  //min-height:40vh;
  //max-height: 60vh;
}
#zhubar{
  width: 100%;
  height: 100%;
}
.soil-content{
  width:100%;
  min-height: 200px;
  position: absolute;
  //background: pink;
  left: 0;
  bottom: 0;
  box-sizing: border-box;
  padding-bottom: 150px;
  //left: 50%;
  //bottom: 50px;
  //transform: translate(-50%, -20%);
  pointer-events: all;
  .soil-t1{
    width: 100px;
    height: 100px;
    position:absolute;
    left: 20px;
    bottom: 20px;
    cursor: pointer;
  }
  .soil-t21{
    box-sizing: border-box;
    padding:18px 10px 60px 10px !important;
    .soil-t22{
      width: 100%;
      position: absolute;
      bottom: 10px;
      left: 0;
    }
    .soil-t9{
      width: 80px;
      height: 40px;
      line-height: 40px;
      background: #516D9D;
      border-radius: 5px;
      color: white;
      text-align: center;
      margin-right: 10px;
      cursor: pointer;
    }
    .soil-t10{
      width: 80px;
      height: 40px;
      line-height: 40px;
      background: #079B8D;
      border-radius: 5px;
      color: white;
      text-align: center;
      cursor: pointer;
    }
    .soil-t11{
      width: 80px;
      height: 40px;
      line-height: 40px;
      background: #F56C6C;
      border-radius: 5px;
      color: white;
      text-align: center;
      cursor: pointer;
    }
  }
  .soil-t2{
    width: 28%;
    margin-right: 1%;
    height: 515px;
    //overflow-y: auto;
    overflow: hidden;
    background-image: url("../../../assets/images/engine/tk.png");
    background-size: 100% 100%;
    background-repeat: no-repeat;
    box-sizing: border-box;
    padding:18px 10px 15px 10px;
    position: relative;
    .soil-tovl{
      height: 100%;
      //background: pink;
      overflow-y: auto;
    }
    .soil-t3{
      width: 22px;
      height: 22px;
      position: absolute;
      top: 10px;
      right: 10px;
      cursor: pointer;
    }
    .soil-t4{
      color: #00E5D0;
      font-size: 16px;
      cursor: pointer;
      margin-bottom: 5px;
      img{
        width: 23px;
        height: 23px;
      }
    }
    .soil-t5{
      font-size:16px;
      color: white;
      .soil-t6{
        width: 20px;
        height: 20px;
        margin-left: 5px;
        margin-top: 4px;
      }
    }
    .soil-t7{
      color: #00E5D0;
      font-size: 16px;
      margin-bottom: 5px;
      img{
        cursor: pointer;
        width: 20px;
        height: 20px;
        margin-left: 10px;
      }
    }
  }
}
</style>
  