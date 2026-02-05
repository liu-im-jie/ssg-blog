<template>
  <button
    class="theme-toggle"
    type="button"
    :title="isDarkTheme ? '切换到亮色模式' : '切换到暗色模式'"
    @click="toggleTheme"
  >
    <!-- 月亮图标 (暗色模式) -->
    <svg v-if="!isDarkTheme" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
    </svg>

    <!-- 太阳图标 (亮色模式) -->
    <svg v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="4"></circle>
      <path d="M12 2v2"></path>
      <path d="M12 20v2"></path>
      <path d="m4.93 4.93 1.41 1.41"></path>
      <path d="m17.66 17.66 1.41 1.41"></path>
      <path d="M2 12h2"></path>
      <path d="M20 12h2"></path>
      <path d="m6.34 17.66-1.41 1.41"></path>
      <path d="m19.07 4.93-1.41 1.41"></path>
    </svg>
  </button>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';

const isDarkTheme = ref(false);
const STORAGE_KEY = 'theme-preference';

// 初始化主题
onMounted(() => {
  // 从本地存储中获取主题偏好
  const savedTheme = localStorage.getItem(STORAGE_KEY);

  if (savedTheme) {
    // 如果有保存的偏好
    isDarkTheme.value = savedTheme === 'dark';
    applyTheme(isDarkTheme.value);
  } else {
    // 否则使用系统偏好
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    isDarkTheme.value = prefersDark;
    applyTheme(prefersDark);
  }

  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    // 只有当用户没有明确设置偏好时，才跟随系统变化
    if (!localStorage.getItem(STORAGE_KEY)) {
      isDarkTheme.value = e.matches;
      applyTheme(e.matches);
    }
  });
});

// 监听主题变化
watch(isDarkTheme, (newValue) => {
  applyTheme(newValue);
  // 保存主题偏好到本地存储
  localStorage.setItem(STORAGE_KEY, newValue ? 'dark' : 'light');
});

// 应用主题
function applyTheme(dark) {
  if (dark) {
    document.documentElement.classList.add('dark-theme');
    document.documentElement.classList.remove('light-theme');
  } else {
    document.documentElement.classList.add('light-theme');
    document.documentElement.classList.remove('dark-theme');
  }
}

// 切换主题
function toggleTheme() {
  isDarkTheme.value = !isDarkTheme.value;
}
</script>

<style scoped lang="scss">
@import '@/assets/scss/variables';

// 样式已在全局CSS中定义，此处无需额外添加
</style>
