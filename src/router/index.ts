import {
  createRouter,
  createWebHistory,
  RouteRecordRaw,
  createWebHashHistory,
} from "vue-router";
import Cookies from "js-cookie";
import BasicLayout from "@/layouts/BasicLayout.vue";
import { getToken } from "@/utils/auth";
import useUserStore from "@/store/modules/user";
import { isRelogin } from "@/utils/request";
import { ElMessage } from "element-plus";
import useMineStore from "@/store/modules/mine";

const routes: Array<RouteRecordRaw> = [
  {
    //路由初始指向
    path: "/login",
    name: "Login",
    component: () => import("@/views/login.vue"),
    meta: { title: "登录" },
  },
  {
    path: "/",
    component: BasicLayout,
    meta: { title: "首页" },
    redirect: "/index",
    children: [
      {
        path: "/index",
        name: "Index",
        meta: { title: "首页" },
        component: () => import("@/views/home/Index.vue"),
      },
      {
        path: "/data-cube",
        name: "DataCube",
        meta: { title: "海量数据" },
        component: () => import("@/views/data-cube/Index.vue"),
      },
      {
        path: "/benefit-analysis",
        name: "BenefitAnalysis",
        meta: { title: "参量计算" },
        component: () => import("@/views/benefit-analysis/Index.vue"),
      },
      {
        path: "/green-mines",
        name: "GreenMines",
        meta: { title: "开采跟踪" },
        component: () => import("@/views/green-mines/Index.vue"),
      },
      {
        path: "/ecological-degradation",
        name: "EcologicalDDegradation",
        meta: { title: "评价诊断" },
        redirect: "/ecological-degradation/analysis",
        children: [
          {
            path: "/ecological-degradation/analysis",
            name: "EcologicalDegradationDiagnosis",
            meta: { title: "总览" },
            component: () => import("@/views/ecological-degradation/analysis/Index.vue"),
          },
          {
            path: "/ecological-degradation/level",
            name: "EcologicalDegradationLevel",
            meta: { title: "退化等级分析" },
            component: () => import("@/views/ecological-degradation/level/Index.vue"),
          },

        ],
      },
      {
        path: "/intelligent-decision",
        name: "IntelligentDecision",
        meta: { title: "智能决策" },
        component: () => import("@/views/intelligent-decision/Index.vue"),
      },
      
      {
        path: "/project-supervision",
        name: "ProjectSupervision",
        meta: { title: "工程监管" },
        component: () => import("@/views/project-supervision/Index.vue"),
      }
    ],
  },
  // {
  //   path: "/index-old",
  //   name: "IndexOld",
  //   component: () => import("../views/home2/Index.vue"),
  // },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes: routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});
const whiteList = ["/login"];
router.beforeEach((to, from, next) => {
  if (getToken()) {
    if (to.path === "/login") {
      next({ path: "/" });
      NProgress.done();
    } else {
      if (useUserStore().roles.length === 0) {
        isRelogin.show = true;
        // 判断当前用户是否已拉取完user_info信息
        useUserStore()
          .getInfo()
          .then(() => {
            isRelogin.show = false;
            next({ ...to, replace: true }); // hack方法 确保addRoutes已完成
          })
          .catch((err) => {
            useUserStore()
              .logOut()
              .then(() => {
                console.log("error", err);
                ElMessage.error(err);
                next({ path: "/" });
              });
          });
      } else {
        next();
      }
    }
  } else {
    // 没有token
    if (whiteList.indexOf(to.path) !== -1) {
      // 在免登录白名单，直接进入
      next();
    } else {
      next(`/login?redirect=${to.fullPath}`); // 否则全部重定向到登录页
      NProgress.done();
    }
  }
});

export default router;
