<template>
  <el-select
    clearable
    v-model="valueId"
    filterable
    :multiple="props.multiple"
    placeholder="请选择煤矿"
    style="width: 100%"
    :loading="loading"
  >
    <el-option
      v-for="item in options"
      :key="item.mineId"
      :label="item.mineName"
      :value="item.mineId"
    >
    </el-option>
  </el-select>
</template>

<script setup>
import { searchMine } from "@/api/home/index";
import {ref, onUnmounted, onMounted, getCurrentInstance, computed} from "vue";
const { proxy } = getCurrentInstance();

const props = defineProps({
  /**当前双向数据绑定的值 */
  value: {
    type: [String, Number],
    default: "",
  },
});

const options = ref([]);
const loading = ref(false);

const emit = defineEmits(["update:value"]);
const valueId = computed({
  get: () => {
    return props.value;
  },
  set: (val) => {
    emit("update:value", val);
  },
});

const getList = () => {
  searchMine({}).then((res) => {
    options.value = res.data;
    loading.value = false;
  });
};
getList();
</script>

<style lang="less" scoped>
.value-text {
  display: flex;
  justify-content: space-between;
  .value {
    color: rgb(200 201 204 / 65%);
  }
}
</style>
