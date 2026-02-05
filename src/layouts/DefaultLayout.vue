<template>
  <div class="default-layout">
    <!-- 页面头部 -->
    <header class="page-header">
      <div class="header-title">
        <h1 class="main-title">{{ title }}</h1>
        <p v-if="subTitle" class="sub-title">{{ subTitle }}</p>
      </div>

      <div class="header-tools">
        <button
          v-if="showBackButton"
          class="return-button"
          @click="navigateBack"
        >
          <span class="button-icon">←</span> 返回主页
        </button>

        <!-- 主题切换按钮 -->
        <ThemeToggle class="theme-toggle-btn" />

        <!-- 移动端菜单开关按钮 -->
        <button
          class="mobile-menu-toggle mobile-only"
          @click="toggleMobileMenu"
        >
          <span>{{ showMobileMenu ? '×' : '☰' }}</span>
        </button>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="page-content">
      <slot></slot>
    </main>

    <!-- 页面底部 -->
    <footer class="page-footer">
      <p>&copy; {{ new Date().getFullYear() }} {{ siteTitle }}</p>
    </footer>

    <!-- 移动端菜单弹出层 -->
    <div
      v-if="showMobileMenu"
      class="mobile-menu-overlay"
      @click.self="showMobileMenu = false"
    >
      <div class="mobile-menu">
        <slot name="mobile-menu"></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import ThemeToggle from '@/components/common/ThemeToggle.vue';

// 组件属性
const props = defineProps({
  title: {
    type: String,
    default: '我的博客'
  },
  subTitle: {
    type: String,
    default: ''
  },
  siteTitle: {
    type: String,
    default: '我的博客'
  },
  showBackButton: {
    type: Boolean,
    default: false
  }
});

// 路由实例
const router = useRouter();

// 移动菜单状态
const showMobileMenu = ref(false);

// 切换移动菜单显示状态
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value;
};

// 返回前一页或首页
const navigateBack = () => {
  if (window.history.length > 2) {
    router.go(-1);
  } else {
    router.push('/');
  }
};
</script>

<style lang="scss" scoped>
.default-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-color);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-title {
  .main-title {
    margin: 0;
    font-size: 1.5rem;
  }

  .sub-title {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
    opacity: 0.7;
  }
}

.header-tools {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.return-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  background: transparent;
  color: var(--text-color);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--bg-hover);
  }
}

.page-content {
  flex-grow: 1;
  padding: 1rem;
}

.page-footer {
  padding: 1rem;
  text-align: center;
  border-top: 1px solid var(--border-color);
  margin-top: auto;
  font-size: 0.9rem;
  opacity: 0.8;
}

.mobile-menu-toggle {
  display: none;
  background: transparent;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: var(--text-color);
}

.mobile-menu-overlay {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
}

.mobile-menu {
  position: absolute;
  top: 0;
  right: 0;
  width: 80%;
  max-width: 300px;
  height: 100%;
  background: var(--bg-color);
  padding: 1rem;
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
}

@media (max-width: 768px) {
  .mobile-menu-toggle {
    display: block;
  }

  .mobile-menu-overlay {
    display: block;
  }

  .header-tools > *:not(.mobile-menu-toggle) {
    display: none;
  }
}
</style>
