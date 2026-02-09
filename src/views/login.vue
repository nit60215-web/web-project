<template>
  <div class="login-container" :class="{ 'blur-active': isBlur }">
    <!-- 动态背景 -->
    <div class="bg-animation">
      <div class="bg-bubbles">
        <div v-for="i in 10" :key="i" class="bubble"></div>
      </div>
    </div>
    
    <!-- 登录框 -->
    <div class="login-box" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
      <div class="login-header">
        <div class="title">露天矿生态退化与动态修复智能监管平台</div>
        <div class="subtitle">Open-pit Mine Ecological Degradation and Dynamic Restoration Intelligent Supervision Platform</div>
      </div>
      
      <el-form
        ref="loginRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
      >
        <div class="form-group">
          <el-form-item prop="username">
            <el-input
              v-model="loginForm.username"
              type="text"
              size="large"
              placeholder="请输入账号"
              :prefix-icon="User"
            >
            </el-input>
          </el-form-item>
          
          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              size="large"
              placeholder="请输入密码"
              :prefix-icon="Lock"
              show-password
              @keyup.enter="handleLogin"
            >
            </el-input>
          </el-form-item>
        </div>

        <el-form-item class="btn-group">
          <el-button
            :loading="loading"
            class="login-btn"
            type="primary"
            @click="handleLogin"
          >
            登 录
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 版权信息 -->
    <div class="copyright">
      Copyright@中国矿业大学
    </div>
  </div>
</template>

<script setup>
import { ref, getCurrentInstance, watch } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import { User, Lock } from '@element-plus/icons-vue';
import Cookies from "js-cookie";
import useUserStore from '@/store/modules/user'
import { encrypt, decrypt } from "@/utils/jsencrypt";
import { getCodeImg } from "@/api/login";

const { proxy } = getCurrentInstance();
const userStore = useUserStore()
const route = useRoute();
const router = useRouter();
const loading = ref(false);
const isBlur = ref(false);
const redirect = ref(undefined);
// 验证码开关
const captchaEnabled = ref(false);

watch(route, (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect;
}, { immediate: true });

const loginForm = ref({
  username: "",
  password: "",
  rememberMe: false,
  code: "",
  uuid: "",
});

const loginRules = {
  username: [{ required: true, trigger: "blur", message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
};

const handleMouseEnter = () => {
  isBlur.value = true;
};

const handleMouseLeave = () => {
  isBlur.value = false;
};

const handleLogin = () => {
  // if (loginForm.value.username == 'admin' && loginForm.value.password == 'fszk@123') {
  //   loading.value = true;
  //   setTimeout(() => {
  //     Cookies.set('cookie_token', 'cookie_value_password');
  //     router.push({ path: '/' });
  //     loading.value = false;
  //   }, 1000);
  // } else {
  //   ElMessage({
  //     message: "用户名或密码错误，请重新输入！",
  //     type: "warning",
  //   });
  // }
  proxy.$refs.loginRef.validate(valid => {
    if (valid) {
      loading.value = true;
      // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码
      if (loginForm.value.rememberMe) {
        Cookies.set("username", loginForm.value.username, { expires: 30 });
        Cookies.set("password", encrypt(loginForm.value.password), {
          expires: 30,
        });
        Cookies.set("rememberMe", loginForm.value.rememberMe, { expires: 30 });
      } else {
        // 否则移除
        Cookies.remove("username");
        Cookies.remove("password");
        Cookies.remove("rememberMe");
      }
      // 调用action的登录方法
      userStore.login(loginForm.value).then(() => {
        console.log("zouleeee")
        const query = route.query;
        const otherQueryParams = Object.keys(query).reduce((acc, cur) => {
          if (cur !== "redirect") {
            acc[cur] = query[cur];
          }
          return acc;
        }, {});
        // router.push({ path: '/' });
        router.push({ path: redirect.value || "/", query: otherQueryParams });
      }).catch(() => {
        loading.value = false;
      });
    }
  });
}

function getCode() {
  getCodeImg().then(res => {
    captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled;
    if (captchaEnabled.value) {
      codeUrl.value = "data:image/gif;base64," + res.img;
      loginForm.value.uuid = res.uuid;
    }
  });
}
function getCookie() {
  const username = Cookies.get("username");
  const password = Cookies.get("password");
  const rememberMe = Cookies.get("rememberMe");
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password:
      password === undefined ? loginForm.value.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe),
  };
}

getCode();
getCookie();
</script>

<style lang="less" scoped>
.login-container {
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  background: url('@/assets/images/login-bg1.jpg') no-repeat center center;
  background-size: cover;
  position: relative;
  overflow: hidden;
  transition: all 0.6s ease;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: inherit;
    filter: blur(0);
    transform: scale(1);
    z-index: 1;
    transition: all 1.0s ease;
    opacity: 0;
  }

  &.blur-active {
    &::before {
      filter: blur(12px);
      transform: scale(1.1);
      opacity: 1;
    }
  }
}

.bg-animation {
  position: absolute;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.3);
  z-index: 2;
}

.bg-bubbles {
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.bubble {
  position: absolute;
  bottom: -100px;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  animation: bubble 15s infinite;
}

.generate-bubbles(@n, @i: 1) when (@i =< @n) {
  .bubble:nth-child(@{i}) {
    left: calc(@i * 10%);
    width: calc(20px + (@i * 3px));
    height: calc(20px + (@i * 3px));
    animation-delay: calc(@i * 1s);
    animation-duration: calc(10s + (@i * 2s));
  }
  .generate-bubbles(@n, (@i + 1));
}

.generate-bubbles(10);

@keyframes bubble {
  0% {
    bottom: -100px;
    transform: translateX(0);
  }
  50% {
    transform: translateX(100px);
  }
  100% {
    bottom: 1080px;
    transform: translateX(-200px);
  }
}

.login-box {
  position: relative;
  z-index: 3;
  width: 600px;
  padding: 50px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
  transform: scale(1);
  
  &:hover {
    transform: scale(1.05);
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.3);
  }
}

.login-header {
  text-align: center;
  margin-bottom: 50px;
  
  .title {
    font-size: 32px;
    color: #fff;
    font-weight: 550;
    margin-bottom: 15px;
    font-family: 'PangMen';
  }
  
  .subtitle {
    font-size: 18px;
    color: rgba(255, 255, 255, 0.7);
  }
}

.form-group {
  margin-bottom: 30px;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: none;
  backdrop-filter: blur(5px);
  height: 50px;
  
  &:hover, &:focus {
    border-color: #409eff;
  }
  
  .el-input__inner {
    color: #fff;
    font-size: 16px;
    
    &::placeholder {
      color: rgba(255, 255, 255, 0.5);
    }
  }
}

:deep(.el-input__prefix-inner) {
  color: rgba(255, 255, 255, 0.7);
  font-size: 20px;
}

.btn-group {
  margin-top: 40px;
}

.login-btn {
  width: 100%;
  height: 50px;
  background: linear-gradient(45deg, #409eff, #36cfc9);
  border: none;
  border-radius: 25px;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(64, 158, 255, 0.4);
  }
  
  &:active {
    transform: translateY(0);
  }
}

:deep(.el-form-item__error) {
  color: #ff4d4f;
  font-size: 12px;
}

.copyright {
  position: absolute;
  bottom: 20px;
  left: 0;
  right: 0;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  z-index: 3;
}
</style>
