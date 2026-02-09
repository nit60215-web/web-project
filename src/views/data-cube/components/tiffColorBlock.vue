<template>
  <div class="custom-modal">
    <div class="color-close" @click="colorClose"><el-icon><Close /></el-icon></div>
    <header class="header">
      <span class="title">选择色带</span>
      <!-- <el-button icon="Close" @click="hide" link /> -->
    </header>
    <div class="body">
      <div class="select-color">
        <el-select
          v-model="colorVal"
          placeholder="请选择"
          ref="colorSelect"
          @change="onColorRampChanged"
        >
          <el-option
            v-for="(item, index) in colors"
            :key="index + item.value"
            :value="item.value"
          >
            <div
              class="select-color__tag"
              :style="{
                background: `linear-gradient(to right, ${item.label
                  .map((item) => item.color)
                  .join(',')})`,
              }"
            ></div>
          </el-option>
          <template #label>
            <div
              class="select-color__tag"
              :style="{
                background: `linear-gradient(to right, ${selectColor.label
                  .map((item) => item.color)
                  .join(',')})`,
              }"
            ></div>
          </template>
        </el-select>
        <div class="select-color-lengend">
          <div class="zcolor-postion-left">{{ zmaxVal }}</div>

          <div class="zcolor-postion">{{ zminVal }}</div>
        </div>
      </div>
      <!-- 添加图例展示区域 -->
      <div class="legend-container" v-if="showLegend">
        <div class="legend-title">{{ type === '0505' ? '土地利用类型图例' : '岩土体类型图例' }}</div>
        <div class="legend-items">
          <div v-for="(item, index) in currentLegend" :key="index" class="legend-item">
            <div class="legend-color" :style="{ backgroundColor: item.color }"></div>
            <div class="legend-label">
              <span>{{ item.label }}</span>
              <span class="legend-value">({{ item.value }})</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <header class="header" v-if="!showLegend">
      <span class="title">中断值设置</span>
      <el-button
        v-if="expand"
        type="primary"
        icon="ArrowUpBold"
        @click="onExpand"
        link
      >
        收缩
      </el-button>
      <el-button
        v-else
        type="primary"
        icon="ArrowDownBold"
        @click="onExpand"
        link
      >
        展开
      </el-button>
    </header>
    <template v-if="expand && !showLegend">
      <div class="color-setup">
        <div
          class="item"
          v-for="(item, index) in selectColor.label"
          :key="index"
        >
          <el-input v-model="item.val" placeholder="请输入中断值">
            <template #prepend>
              <div
                class="color-rectangle"
                :style="`background-color:${item.color} ;`"
              ></div>
            </template>
          </el-input>
        </div>
      </div>
      <footer class="el-dialog__footer">
        <div class="dialog-footer">
          <el-button type="primary" size="small" @click="onRender">
            渲染
          </el-button>
        </div>
      </footer>
    </template>
  </div>
</template>

<script setup>
import {ref, computed, onMounted, getCurrentInstance} from "vue";

const { proxy } = getCurrentInstance();
const expand = ref(false);
const colors = ref([
  {
    label: [
      {
        color: "rgba(255, 0, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 132, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 187, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 255, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(38, 226, 225, 1)",
        val: 0,
      },
      {
        color: "rgba(56, 109, 255, 1)",
        val: 0,
      },
      {
        color: "rgba(8, 8, 255, 1)",
        val: 0,
      },
    ],
    value: 0,
  },
  {
    label: [
      {
        color: "rgba(8, 8, 255, 1)",
        val: 0,
      },

      {
        color: "rgba(56, 109, 255, 1)",
        val: 0,
      },

      {
        color: "rgba(38, 226, 225, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 255, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 187, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 132, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(255, 0, 0, 1)",
        val: 0,
      },
    ],
    value: 1,
  },
  {
    label: [
      {
        color: "rgba(66,185,131,1)",
        val: 0,
      },
      {
        color: "rgba(248,176,5,1)",
        val: 0,
      },
      {
        color: "rgba(175,250,40,1)",
        val: 0,
      },
      {
        color: "rgba(17, 249, 29, 1)",
        val: 0,
      },
      {
        color: "rgba(18, 247180, 1)",
        val: 0,
      },
      {
        color: "rgba(10, 172, 238, 1)",
        val: 0,
      },
      {
        color: "rgba(2, 5, 243, 1)",
        val: 0,
      },
    ],
    value: 2,
  },

  {
    label: [
      {
        color: "rgba(245, 20, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(252, 109, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(252, 181, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(222, 247, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(153, 247, 225, 1)",
        val: 0,
      },
      {
        color: "rgba(136, 247, 0, 1)",
        val: 0,
      },
      {
        color: "rgba(29, 245, 0, 1)",
        val: 0,
      },
    ],
    value: 3,
  },
  {
    label: [
      {
        color: "rgba(245, 243, 149,1)",
        val: 0,
      },
      {
        color: "rgba(245, 181, 0,1)",
        val: 0,
      },
      {
        color: "rgba(245, 155, 0,1)",
        val: 0,
      },
      {
        color: "rgba(245, 122, 0,1)",
        val: 0,
      },
      {
        color: "rgba(245, 65, 0,1)",
        val: 0,
      },
      {
        color: "rgba(245, 46, 0,1)",
        val: 0,
      },
      {
        color: "rgba(245, 1, 0,1)",
        val: 0,
      },
    ],
    value: 4,
  },
  {
    label: [
      {
        color: "rgba(33, 204, 24,1)",
        val: 0,
      },
      {
        color: "rgba(49, 222, 128,1)",
        val: 0,
      },
      {
        color: "rgba(42, 232, 183,1)",
        val: 0,
      },
      {
        color: "rgba(5, 239, 242,1)",
        val: 0,
      },
      {
        color: "rgba(46, 175, 240,1)",
        val: 0,
      },
      {
        color: "rgba(42, 87, 135,1)",
        val: 0,
      },
      {
        color: "rgba(22, 48, 223,1)",
        val: 0,
      },
    ],
    value: 5,
  },
  {
    label: [
      {
        color: "rgba(255, 242, 255,1)",
        val: 0,
      },
      {
        color: "rgba(255, 117, 255,1)",
        val: 0,
      },
      {
        color: "rgba(42, 0, 255,1)",
        val: 0,
      },
      {
        color: "rgba(13, 252, 251,1)",
        val: 0,
      },
      {
        color: "rgba(33, 39, 46,1)",
        val: 0,
      },
      {
        color: "rgba(255, 251, 0,1)",
        val: 0,
      },
      {
        color: "rgba(143, 24, 0,1)",
        val: 0,
      },
    ],
    value: 6,
  },
]);

const colorVal = ref(0);
const zmaxVal = ref(0);
const zminVal = ref(0);

const selectColor = computed(() => {
  return colors.value.find((item) => item.value == colorVal.value) || {};
});

// 修改图例数据，移除固定颜色
const showLegend = ref(false);
const landUseLegend = ref([
  { label: '耕地', value: 1 },
  { label: '林地', value: 2 },
  { label: '草地', value: 3 },
  { label: '工矿仓储用地', value: 4 },
  { label: '住宅用地', value: 5 },
  { label: '交通用地', value: 6 },
  { label: '水域', value: 7 },
  { label: '未利用地', value: 8 }
]);

const rockTypeLegend = ref([
  { label: '黄色砂岩', value: 1 },
  { label: '黄土', value: 2 },
  { label: '灰白砂岩', value: 3 },
  { label: '泥岩', value: 4 },
  { label: '煤矸石', value: 5 },
  { label: '砒砂岩', value: 6 },
  { label: '红土', value: 7 }
]);

// 计算当前图例数据
const currentLegend = computed(() => {
  if (type.value === '0505') {
    return landUseLegend.value.map((item, index) => ({
      ...item,
      color: selectColor.value.label[index]?.color || 'rgba(255, 255, 255, 1)'
    }));
  } else if (type.value === '0501') {
    return rockTypeLegend.value.map((item, index) => ({
      ...item,
      color: selectColor.value.label[index]?.color || 'rgba(255, 255, 255, 1)'
    }));
  }
  return [];
});

// 添加type响应式变量
const type = ref('');

// 修改renderColors方法
const renderColors = async (data) => {
  const { zmin, zmax, jenksdatas, classification } = data;
  zmaxVal.value = zmax.toFixed(2);
  zminVal.value = zmin.toFixed(2);
  const rangeNums = jenksdatas || classification;
  console.log("classification==",classification)
  colors.value = colors.value.map((item) => {
    item.label = item.label.map((label, index) => {
      return {
        color: label.color,
        val: rangeNums[index],
      };
    });
    return item;
  });
  
  type.value = data.type;
  showLegend.value = data.type === '0505' || data.type === '0501';
  onColorRampChanged(colorVal.value);
};

const emits = defineEmits(["change", "confirm", 'colorClose']);
const onExpand = () => {
  expand.value = !expand.value;
};
const colorSelect = ref(null);
const onColorRampChanged = (value) => {
  const color = colors.value.find((item) => item.value == value);
  emits("change", color.label);
};

const onRender = () => {
  console.log("selectColor", selectColor.value);

  const arr = selectColor.value.label.map((item) =>
    Number(Number(item.val).toFixed(2))
  );

  if (verifyArray(arr, zmaxVal.value, zminVal.value)) {
    console.log("验证通过！");
    let labels = selectColor.value.label.map((item) => ({
      color: item.color,
      val: Number(item.val),
    }));
    emits("change", labels);
  } else {
    proxy.$modal.alert("中断值设置不符合规范！");
  }
};

function verifyArray(arr, max, min) {
  max = Number(max);
  min = Number(min);
  // 检查传入的是否为数组
  if (!Array.isArray(arr)) {
    return false;
  }
  // 遍历数组
  for (let i = 0; i < arr.length; i++) {
    // arr[i] = Number(arr[i].toFixed(2));
    // 检查元素是否为数字
    if (typeof arr[i] !== "number" || isNaN(arr[i])) {
      return false;
    }
    // 检查元素是否在最大值和最小值之间
    if (arr[i] < min || arr[i] > max) {
      return false;
    }
    // 检查元素是否小于其前一个元素
    if (i > 0 && arr[i] >= arr[i - 1]) {
      return false;
    }
  }
  return true;
} 

// 图例关闭
function colorClose() {
  emits("colorClose");
}

defineExpose({
  renderColors,
});
</script>

<style lang="scss" scoped>
.custom-modal {
  box-sizing: border-box;
  padding: 8px;
  width: 320px;
  background: rgba(1, 1, 1, 0.4);
  border-radius: 5px;
  box-shadow: var(--el-box-shadow);
  overflow-wrap: break-word;
  position: relative;
  // z-index: 10;
  // top: 8px;
  // right: 8px;
  pointer-events: auto;
  .color-close {
    position: absolute;
    right: 5px;
    top: 5px;
    font-weight: 800;
    color: aliceblue;
    font-size: 20px;
    cursor: pointer;
    &:active {
      scale: 0.9;
    }
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .title {
      color: #fff;
      font-size: 16px;
      line-height: var(--el-dialog-font-line-height);
      line-height: 1.8em;
    }
  }

  .body {
    padding: 8px 8px 0px 8px;
    box-sizing: border-box;
    .select-color {
      width: 100%;
      pointer-events: all;
      background: transparent;
      border-radius: 4px;
      color: #fff;
      padding: 0px 0px;
      box-sizing: border-box;
      &-lengend {
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-items: center;
        line-height: 24px;
        font-size: 14px;
      }
    }

    .zcolor-postion-left {
      float: left;
    }
    .zcolor-postion {
      position: relative;
    }

    .zcolor-center {
      position: absolute;
      height: 10px;
      width: 2px;
      background-color: #f00;
      top: 0px;
    }

    .zcolor-center--zero {
      z-index: 100;
      top: 5px;
    }
    .zcolor-center--bar {
      top: -28px;
      height: 25px;
    }

    .select-color-lengend {
      position: relative;
      width: 100%;
    }

    .select-color-div {
      height: 50px;
      width: 100%;
    }
  }
}

.color-setup {
  .item {
    display: flex;
    align-items: center;
    margin: 8px 0px;
    .color-rectangle {
      width: 32px;
      height: 24px;
      border-radius: 4px;
      color: #f00;
    }

    .el-input {
      flex: 1;
    }
  }
}

.select-color__tag {
  height: 32px;
  width: 100%;
}

.el-select-dropdown__item {
  padding: 0;
  height: 32px;
  line-height: 32px;
  margin: 4px 4px;

  &:first-child {
    margin-top: 0px;
  }

  &:hover {
    opacity: 0.85;
  }
}

.legend-container {
  margin-top: 16px;
  padding: 12px;
  background: rgba(1, 1, 1, 0.4);
  border-radius: 4px;
  
  .legend-title {
    color: #fff;
    font-size: 16px;
    margin-bottom: 8px;
    text-align: center;
  }
  
  .legend-items {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  
  .legend-item {
    display: flex;
    align-items: center;
    width: 45%;
    
    .legend-color {
      width: 20px;
      height: 20px;
      border-radius: 2px;
      margin-right: 8px;
    }
    
    .legend-label {
      display: flex;
      flex-direction: column;
      color: #fff;
      font-size: 14px;
      
      .legend-value {
        font-size: 12px;
        color: #999;
      }
    }
  }
}
</style>
