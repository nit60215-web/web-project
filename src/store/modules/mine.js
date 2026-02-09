import { defineStore } from 'pinia'
const useMineStore = defineStore("mineStore", {
  state: () => ({
    mineId: '',
    // 当前选中的矿山信息
    mineInfo: {}
  }),
  actions: {
    setMineId(id) {
      this.mineId = id;
    },
    setMineInfo(data) {
      this.mineInfo = data
    }
  },
});

export default useMineStore
