<template>
  <el-dialog v-model="dialogVisible" width="900" class="dark-dialog" append-to-body>
    <template #header="{ close }">
      <div class="costom-header">
        <div>{{ title }}</div>
      </div>
    </template>
    <div class="photo" >
      <el-carousel :autoplay="false" type="card" height="400px" v-if="photoList.length > 0">
        <el-carousel-item v-for="item in photoList" :key="item">
          <div class="carousel-div">
            <img :src="item.url" width='100%'></img>
            <div>
              <h2>{{ item.imageDate }}</h2>
              <h2>{{ item.imagePeriod }}</h2>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
      <div v-else>
        <el-empty description="暂无照片"></el-empty>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, defineEmits, nextTick, onMounted } from "vue";
import {getSubProjectPhotos} from '@/api/project-supervision'
const dialogVisible = ref(false);
const title = ref('')
const photoList = ref([
  {url:'https://fuss10.elemecdn.com/3/28/bbf893f792f03a54408b3b7a7ebf0jpeg.jpeg', name: '示范工程建设前' },
  {url:'https://fuss10.elemecdn.com/2/11/6535bcfb26e4c79b48ddde44f4b6fjpeg.jpeg', name: '示范工程建设中'},
  {url:'https://fuss10.elemecdn.com/d/e6/c4d93a3805b3ce3f323f7974e6f78jpeg.jpeg', name: '示范工程建设后'}
])
const show = async(data) => {
  try{
    const res = await getSubProjectPhotos(data.id)
    photoList.value = res.data.map(item=>{
      return {
        url: "http://localhost:9000/"+item.minioBucket + "/" + item.minioObject,
        imageDate: item.imageDate,
        imagePeriod: item.imagePeriod,
      }
    })
  }catch(err){
    console.log(err)
  }
  title.value = data.topicName
  dialogVisible.value = true;
};

defineExpose({
  show,
});


</script>

<style lang="scss" scoped>
.photo {
  height: 400px;
  margin-top: 50px;
  .carousel-div {
    // width: 540px;
    // height: 300px;
    position: relative;
    border: 1px solid orange;
    >div {
      position: absolute;
      bottom: 10px;
      left: 10px;
    }
  }
}
</style>
<style>
.el-carousel__item {
  height: auto;
}
</style>
