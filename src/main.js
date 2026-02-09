import { createApp, ref } from "vue";
import "@/style/index.less";
import "mars3d-cesium/Build/Cesium/Widgets/widgets.css";
import "mars3d/mars3d.css";
import "@/style/divGraphic.less";
import "@/style/dark-theme.less"; // global css
import "@/style/home.less"; // global css
import App from "./App.vue";
import router from "./router";
import store from "./store";
import ElementPlus from "element-plus";
import "element-plus/theme-chalk/display.css";
import "element-plus/theme-chalk/index.css";
import "@/utils/rem";
import zhCn from "element-plus/dist/locale/zh-cn.mjs";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import map3d from '@/plugins/map3d'
import plugins from './plugins' // plugins
import uploader from "vue-simple-uploader";
import "vue-simple-uploader/dist/style.css";

import { createPinia } from "pinia";
// 实例化 Pinia
const pinia = createPinia();
const app = createApp(App);
app
  .use(ElementPlus, { size: "default", locale: zhCn })
  .use(router)
  .use(pinia)
  .use(store)
  .use(map3d)
  .use(plugins)
  .use(uploader)
  .mount("#app");
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

console.clear();
