/**
 * 主题状态管理
 */
import { ref, readonly, watchEffect, onMounted } from 'vue';

// 当前主题模式
const isDarkMode = ref(false);
// 主题是否已初始化
const themeInitialized = ref(false);

/**
 * 初始化主题
 * 检查本地存储和系统偏好
 */
export function initializeTheme() {
  // 防止重复初始化
  if (themeInitialized.value) return;

  // 只在客户端执行
  if (typeof window !== 'undefined') {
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
    try {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

      const handleChange = (e) => {
        // 只有当用户没有手动设置主题时才跟随系统
        if (!localStorage.getItem('theme')) {
          if (e.matches) {
            setDarkMode();
          } else {
            setLightMode();
          }
        }
      };

      // 使用事件监听器
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleChange);
      } else if (mediaQuery.addListener) {
        // 兼容旧版浏览器
        mediaQuery.addListener(handleChange);
      }
    } catch (error) {
      console.error('Failed to set up theme change listener:', error);
    }

    themeInitialized.value = true;
  }
}

/**
 * 切换主题
 */
export function toggleTheme() {
  if (isDarkMode.value) {
    setLightMode();
  } else {
    setDarkMode();
  }
}

/**
 * 设置深色主题
 */
export function setDarkMode() {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('dark-theme');
    document.documentElement.classList.remove('light-theme');
    isDarkMode.value = true;

    // 保存用户主题偏好
    localStorage.setItem('theme', 'dark');
  }
}

/**
 * 设置浅色主题
 */
export function setLightMode() {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('light-theme');
    document.documentElement.classList.remove('dark-theme');
    isDarkMode.value = false;

    // 保存用户主题偏好
    localStorage.setItem('theme', 'light');
  }
}

/**
 * 获取当前主题状态
 */
export function useThemeState() {
  // 确保主题已初始化
  if (!themeInitialized.value) {
    initializeTheme();
  }

  return {
    isDarkMode: readonly(isDarkMode),
    toggleTheme,
    setDarkMode,
    setLightMode
  };
}

// 提供自动的组合式函数，
// 并确保主题在客户端挂载时正确初始化
export function useTheme() {
  onMounted(() => {
    initializeTheme();
  });

  return useThemeState();
}
