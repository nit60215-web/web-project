<template>
  <div class="parameter-selector">
    <!-- Selection trigger -->
    <div class="selector-header">
      <div class="selector-input" @click="toggleModal">
        <div>{{ selectedItems.length > 0 ? `已选 ${selectedItems.length} 项` : '当前选中' }}</div>
        <div class="selector-actions">
          <button v-if="selectedItems.length > 0" class="clear-btn" @click.stop="clearSelections">×</button>
          <span>▼</span>
        </div>
      </div>
    </div>

    <!-- Selected items display -->
    <div v-if="selectedItems.length > 0" class="selected-items">
      <div v-for="item in selectedItems" :key="item" 
           :class="['selected-tag', `category-${getCategoryForItem(item)}`]">
        {{ item }}
        <button class="tag-remove" @click="toggleItem(item)">×</button>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <!-- Backdrop -->
      <div v-if="isModalOpen" class="modal-backdrop" @click="toggleModal"></div>
      
      <!-- Selection panel -->
      <div v-if="isModalOpen" class="selector-panel">
        <!-- Category tabs -->
        <div class="category-tabs">
          <button 
            v-for="category in Object.keys(parameters)" 
            :key="category"
            :class="['category-tab', activeCategory === category ? 'active' : '', `category-${category}`]"
            @click="activeCategory = category"
          >
            {{ category }}
          </button>
        </div>
        
        <!-- Parameters grid -->
        <div class="parameters-container">
          <div class="parameters-grid">
            <div 
              v-for="item in parameters[activeCategory]" 
              :key="item"
              :class="['parameter-item', selectedItems.includes(item) ? 'selected' : '', `category-${activeCategory}`]"
              @click="toggleItem(item)"
            >
              <input 
                type="checkbox" 
                :id="item" 
                :checked="selectedItems.includes(item)"
                @click.stop
              >
              <label :for="item">{{ item }}</label>
            </div>
          </div>
        </div>
        
        <!-- Action buttons -->
        <div class="action-buttons">
          <button class="cancel-btn" @click="cancelSelection">取消</button>
          <button class="confirm-btn" @click="confirmSelection">确定</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script>
export default {
  name: 'ParameterSelector',
  data() {
    return {
      // Parameter categories and items
            parameters: {
              '大气参量': ['滞尘量', '甲烷含量', '气溶胶指数', '二氧化氮指数'],
              '生物参量': ['土壤调节植被指数', '归一化植被指数', '增强型植被指数', '植物多样性', '生物量', '叶绿素含量', 
                        '叶黄素含量', '叶面积指数', '乔灌草均质性指数', '短波红外植被指数', 
                        '植被覆盖度', '水分胁迫指数', '归一化差异水分指数', '绿度指数', '郁闭度', '冠层含水率'],
              '水体参量': ['水体面积', '悬浮物浓度', '藻类叶绿素浓度', '水体透明度', '水体温度', 
                        '归一化差异水体指数', '溶解性有机物'],
              '土壤参量': ['粗糙度', '地表温度', '裸土指数', '土壤湿度', '土壤PH值', '土壤有机质', 
                        '土壤含水率', '土壤紧实度'],
              '双碳指数': ['净初级生产力', '总初级生产力', '净生态系统生产力', '地上生物量碳储量', '土壤有机碳', 
                        '植被碳吸收', '碳利用效率', '归一化差异碳指数', '土壤碳指数'],
              '水文地质参量': ['大气水汽含量', '地形湿度指数', '坡度', '坡向', '土壤侵蚀量', '水力联系指数'],
              '其他': ['岩土体类型', '剥采排复', '边坡形态参数', '土地占用指数', '土地利用类型', '归一化差异煤矿指数']
            },
      selectedItems: [],
      isModalOpen: false,
      activeCategory: '大气参量',
      tempSelectedItems: []
    };
  },
  methods: {
    toggleModal() {
      this.isModalOpen = !this.isModalOpen;
      
      if (this.isModalOpen) {
        // Store current selections temporarily
        this.tempSelectedItems = [...this.selectedItems];
        // Prevent body scrolling when modal is open
        document.body.style.overflow = 'hidden';
      } else {
        // Restore body scrolling when modal is closed
        document.body.style.overflow = '';
      }
    },
    
    toggleItem(item) {
      if (this.isModalOpen) {
        // When modal is open, modify tempSelectedItems
        if (this.tempSelectedItems.includes(item)) {
          this.tempSelectedItems = this.tempSelectedItems.filter(i => i !== item);
        } else {
          this.tempSelectedItems.push(item);
        }
      } else {
        // When modal is closed, modify actual selectedItems
        if (this.selectedItems.includes(item)) {
          this.selectedItems = this.selectedItems.filter(i => i !== item);
        } else {
          this.selectedItems.push(item);
        }
      }
    },
    
    clearSelections() {
      this.selectedItems = [];
    },
    
    cancelSelection() {
      // Discard changes
      this.toggleModal();
    },
    
    confirmSelection() {
      // Apply changes
      this.selectedItems = [...this.tempSelectedItems];
      this.toggleModal();
      console.log('Selected items:', this.selectedItems);
    },
    
    getCategoryForItem(item) {
      for (const [category, items] of Object.entries(this.parameters)) {
        if (items.includes(item)) {
          return category;
        }
      }
      return '';
    }
  }
};
</script>

<style scoped>
.parameter-selector {
  width: 500px;
  margin: 0 auto;
  background-color: #1a1a2e;
  border-radius: 10px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  border: 1px solid #2a2a40;
  color: white;
  font-family: 'Arial', sans-serif;
}

.selector-header {
  margin-bottom: 15px;
}

.selector-input {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #16213e;
  border: 1px solid #2a2a40;
  border-radius: 6px;
  padding: 10px 15px;
  cursor: pointer;
  color: #4d9de0;
}

.selector-actions {
  display: flex;
  align-items: center;
}

.clear-btn {
  background: none;
  border: none;
  color: #6c7293;
  margin-right: 10px;
  font-size: 18px;
  cursor: pointer;
}

.clear-btn:hover {
  color: white;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 999;
}

.selector-panel {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 500px;
  max-width: 90vw;
  max-height: 80vh;
  background-color: #16213e;
  border: 1px solid #2a2a40;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  background-color: #1a1a2e;
  border-bottom: 1px solid #2a2a40;
  font-size: 14px;
}

.category-tab {
  padding: 8px 10px;
  white-space: nowrap;
  background: none;
  border: none;
  color: #6c7293;
  cursor: pointer;
  font-size: 13px;
}

.category-tab:hover {
  color: white;
}

.category-tab.active {
  color: white;
  background-image: linear-gradient(to right, var(--start-color), var(--end-color));
}

.parameters-container {
  overflow-y: auto;
  max-height: 50vh;
}

.parameters-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 20px;
}

.parameter-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  background-color: #212240;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.parameter-item:hover {
  background-color: #2a2a50;
}

.parameter-item.selected {
  background-color: rgba(var(--rgb-start), 0.2);
  background-image: linear-gradient(to right, rgba(var(--rgb-start), 0.2), rgba(var(--rgb-end), 0.2));
}

.parameter-item input {
  margin-right: 8px;
  accent-color: #4d9de0;
}

.parameter-item label {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  padding: 12px 20px;
  background-color: #1a1a2e;
  border-top: 1px solid #2a2a40;
}

.cancel-btn {
  padding: 8px 20px;
  margin-right: 10px;
  background-color: #212240;
  border: 1px solid #2a2a40;
  border-radius: 6px;
  color: #d1d1e0;
  cursor: pointer;
}

.cancel-btn:hover {
  background-color: #2a2a50;
}

.confirm-btn {
  padding: 8px 20px;
  background-image: linear-gradient(to right, #4361ee, #3a0ca3);
  border: none;
  border-radius: 6px;
  color: white;
  cursor: pointer;
}

.confirm-btn:hover {
  background-image: linear-gradient(to right, #3a56e8, #2f0a87);
}

.selected-items {
  margin-top: 15px;
  padding: 15px;
  background-color: #16213e;
  border: 1px solid #2a2a40;
  border-radius: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.selected-tag {
  display: flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 14px;
  background-image: linear-gradient(to right, var(--start-color), var(--end-color));
}

.tag-remove {
  margin-left: 8px;
  height: 20px;
  width: 20px;
  background-color: #16213e;
  border: none;
  border-radius: 50%;
  color: white;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

/* Category Colors */
.category-大气参量 {
  --start-color: #3498db;
  --end-color: #2980b9;
  --rgb-start: 52, 152, 219;
  --rgb-end: 41, 128, 185;
}

.category-生物参量 {
  --start-color: #2ecc71;
  --end-color: #27ae60;
  --rgb-start: 46, 204, 113;
  --rgb-end: 39, 174, 96;
}

.category-水体参量 {
  --start-color: #00cec9;
  --end-color: #00a8a8;
  --rgb-start: 0, 206, 201;
  --rgb-end: 0, 168, 168;
}

.category-土壤参量 {
  --start-color: #f39c12;
  --end-color: #e67e22;
  --rgb-start: 243, 156, 18;
  --rgb-end: 230, 126, 34;
}

.category-双碳指数 {
  --start-color: #9b59b6;
  --end-color: #8e44ad;
  --rgb-start: 155, 89, 182;
  --rgb-end: 142, 68, 173;
}

.category-水文地质参量 {
  --start-color: #3a0ca3;
  --end-color: #4361ee;
  --rgb-start: 58, 12, 163;
  --rgb-end: 67, 97, 238;
}
</style>