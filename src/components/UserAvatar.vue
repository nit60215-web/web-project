<template>
  <div class="avatar">
    <el-dropdown trigger="click" @command="onCommand">
      <div style="display: flex; align-items: center" class="el-dropdown-link">
        <el-avatar :size="28" :src="avatar" />
        <div class="name">{{ userName }}</div>
        <el-icon class="el-icon--right">
          <arrow-down />
        </el-icon>
      </div>

      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="manage" :icon="DataAnalysis">
            后台管理
          </el-dropdown-item>
          <el-dropdown-item
            :divided="!isVisitor"
            command="logout"
            :icon="SwitchButton"
          >
            退出系统
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import avatar from "@/assets/images/avatar.jpg";
import { ref } from "vue";
import {
  DataAnalysis,
  Message,
  SwitchButton,
  Refresh,
  Warning,
} from "@element-plus/icons-vue";
import Cookies from "js-cookie";
import { useRouter } from "vue-router";
import useUserStore from "@/store/modules/user";
const router = useRouter();
const userName = ref("admin");
// 是否是游客
const isVisitor = ref(false);
const onCommand = (command) => {
  switch (command) {
    case "logout":
      useUserStore()
        .logOut()
        .then((res) => {
          window.location.reload();
        });
      break;
    case "manage":
      window.open(
        "http://10.100.255.37:8082/#/login-sso?u=YWRtaW4=&p=YWRtaW4xMjM="
      );
      break;
    default:
      break;
  }
};
</script>

<style lang="less" scoped>
.avatar {
  // position: absolute;
  // top: 4px;
  // right: 16px;
  display: flex;
  align-items: center;
  .name {
    color: #ffffff;
    max-width: 100px;
    margin-left: 8px;
    white-space: nowrap; /* 文字不换行 */
    overflow: hidden; /* 溢出部分隐藏 */
    text-overflow: ellipsis; /* 显示省略号 */
  }
  .el-dropdown-link:hover {
    cursor: pointer;
  }

  .name:hover {
    cursor: pointer;
    text-decoration: underline;
  }
}
:deep(.el-badge) {
  --el-badge-font-size: 0.1rem;
  --el-badge-padding: 0.04rem;
  --el-badge-size: 0.14rem;
}

.alarmEarly {
  cursor: pointer;
}
</style>
