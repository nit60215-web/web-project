import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { resolve } from "path";
import postCssPxToRem from "postcss-pxtorem";
const CWD = process.cwd();
const version = new Date().getTime();
import { mars3dPlugin } from "vite-plugin-mars3d";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue(), mars3dPlugin()],
  base: "./", //不加打包后白屏
  css: {
    modules: {
      localsConvention: "camelCase", // 默认只支持驼峰，修改为同时支持横线和驼峰
    },
    // 全局变量+全局引入less+配置antdv主题色
    preprocessorOptions: {
      less: {
        importStyle: "less",
        javascriptEnabled: true,
        // 全局变量使用：@primary-color
        modifyVars: {
          hack: 'true; @import "@/style/theme.less"',
        },
      },
    },
    postcss: {
      plugins: [
        postCssPxToRem({
          rootValue: 100, // 结果为：设计稿元素尺寸/100，比如元素宽1920px,最终页面会换算成 19.2rem 需要与utils/rem中的baseSize一致
          propList: ["*"],
          minPixelValue: 1,
          selectorBlackList: [".el", ".base-div"], // 过滤掉.norem-开头的class，不进行rem转换
        }),
      ],
    },
  },

  resolve: {
    //别名配置，引用src路径下的东西可以通过@如：import Layout from '@/layout/index.vue'
    alias: [
      {
        find: "@",
        replacement: resolve(__dirname, "src"),
      },
    ],
  },
  build: {
    cssCodeSplit: true, // 如果设置为false，整个项目中的所有 CSS 将被提取到一个 CSS 文件中
    sourcemap: false, // 构建后是否生成 source map 文件。如果为 true，将会创建一个独立的 source map 文件
    target: "modules", // 设置最终构建的浏览器兼容目标。默认值是一个 Vite 特有的值——'modules'  还可设置为 'es2015' 'es2016'等
    //chunkSizeWarningLimit: 550, // 单位kb  打包后文件大小警告的限制 (文件大于此此值会出现警告)
    assetsInlineLimit: 4096, // 单位字节（1024等于1kb） 小于此阈值的导入或引用资源将内联为 base64 编码，以避免额外的 http 请求。设置为 0 可以完全禁用此项。
    minify: "terser", // 'terser' 相对较慢，但大多数情况下构建后的文件体积更小，需要安装terser依赖，打包时容易出现warn。'esbuild' 最小化混淆更快但构建后的文件相对更大。
    cssTarget: "chrome61", //防止 vite 将 rgba() 颜色转化为 #RGBA 十六进制符号的形式  (要兼容的场景是安卓微信中的 webview 时,它不支持 CSS 中的 #RGBA 十六进制颜色符号)
    assetsDir: "assets", //生成静态资源的存放路径
    terserOptions: {
      compress: {
        drop_console: false, // 生产环境去除console
        drop_debugger: true, // 生产环境去除debugger
      },
      output: {
        comments: true, //去掉注释内容
      },
    },
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
      },
      external: ["turf"],
      output: {
        // 最小化拆分包
        manualChunks: (id) => {
          if (id.includes("node_modules")) {
            return id
              .toString()
              .split("node_modules/")[1]
              .split("/")[0]
              .toString();
          }
        },
        // 用于从入口点创建的块的打包输出格式[name]表示文件名,[hash]表示该文件内容hash值
        entryFileNames: `js/[name].${version}.js`,
        // 用于命名代码拆分时创建的共享块的输出命名
        chunkFileNames: `js/[name].${version}.js`,
        // 用于输出静态资源的命名，[ext]表示文件扩展名
        assetFileNames: `[ext]/[name].${version}.[ext]`,
      },
    },
  },
  server: {
    host: true,
    port: 9888,
    open: false,
    cors: true, // 允许跨域
    // 设置代理，根据项目实际情况配置
    proxy: {
      '/api': {
        // target: 'http://10.100.255.37',
        // target: "http://5bfbe64d.r5.cpolar.top",
        // target: "http://127.0.0.1:8088",
        target:"https://www.cumthuance.top:444/api",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/api/, '')
      },
      // "/api": {
      //   target: "http://192.168.6.123:10001",
      //   changeOrigin: true,
      //   rewrite: (p) => p.replace(/^\/api/, ""),
      // },
    },
  },
});
