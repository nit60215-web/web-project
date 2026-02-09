import { defineStore } from 'pinia';
const useCompareStore = defineStore("compare", {
  state: () => ({
    compareName: ''
  }),
  actions: {
    setCompareName(name) {
      this.compareName = name;
    }
  },
});

export default useCompareStore;
  