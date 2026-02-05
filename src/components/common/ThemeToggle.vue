<template>
  <div class="theme-toggle">
    <button
      class="toggle-button"
      @click="toggleTheme"
      :aria-label="isDarkMode ? '切换到亮色模式' : '切换到深色模式'"
    >
      <!-- 日间模式图标 -->
      <svg v-if="isDarkMode" class="theme-icon sun-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="5" stroke="currentColor" stroke-width="2"/>
        <path d="M12 2V4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M12 20V22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M4.93 4.93L6.34 6.34" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M17.66 17.66L19.07 19.07" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M2 12H4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M20 12H22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M6.34 17.66L4.93 19.07" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M19.07 4.93L17.66 6.34" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>

      <!-- 夜间模式图标 -->
      <svg v-else class="theme-icon moon-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';

// 主题状态
const isDarkMode = ref(false);

// 初始化时检测系统主题和已保存的主题偏好
onMounted(() => {
  // 首先尝试从localStorage读取用户主题偏好
  const savedTheme = localStorage.getItem('theme');

  if (savedTheme === 'dark') {
    setDarkMode();
  } else if (savedTheme === 'light') {
    setLightMode();
  } else {
    // 如果没有保存的主题偏好，则使用系统主题
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode();
    } else {
      setLightMode();
    }
  }

  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (!localStorage.getItem('theme')) { // 只有当用户没有手动设置主题时才跟随系统
      if (e.matches) {
        setDarkMode();
      } else {
        setLightMode();
      }
    }
  });
});

// 切换主题
function toggleTheme() {
  if (isDarkMode.value) {
    setLightMode();
  } else {
    setDarkMode();
  }
  // 保存用户主题偏好
  localStorage.setItem('theme', isDarkMode.value ? 'dark' : 'light');
}

// 设置深色主题
function setDarkMode() {
  document.documentElement.classList.add('dark-theme');
  document.documentElement.classList.remove('light-theme');
  isDarkMode.value = true;
}

// 设置浅色主题
function setLightMode() {
  document.documentElement.classList.add('light-theme');
  document.documentElement.classList.remove('dark-theme');
  isDarkMode.value = false;
}
</script>

<style lang="scss" scoped>
.theme-toggle {
  display: inline-flex;
}

.toggle-button {
  background: transparent;
  border: none;
  cursor: pointer;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color);
  transition: background-color 0.2s;

  &:hover {
    background-color: var(--bg-hover);
  }

  &:focus {
    outline: none;
    box-shadow: 0 0 0 2px var(--focus-color);
  }
}

.theme-icon {
  width: 20px;
  height: 20px;
  transition: transform 0.3s ease;

  &.sun-icon {
    animation: rotate-in 0.5s;
  }

  &.moon-icon {
    animation: rotate-in 0.5s;
  }
}

@keyframes rotate-in {
  0% {
    transform: rotate(-90deg) scale(0);
    opacity: 0;
  }
  100% {
    transform: rotate(0) scale(1);
    opacity: 1;
  }
}
</style>

