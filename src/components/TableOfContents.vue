<template>
  <div class="table-of-contents">
    <h2 class="toc-title">目录</h2>
    <div class="toc-content">
      <ul v-if="toc && toc.length > 0">
        <li
          v-for="(item, index) in toc"
          :key="index"
          :class="[
            'toc-item',
            `level-${item.level}`,
            { 'active': activeId === item.id }
          ]"
        >
          <a
            :href="`#${item.id}`"
            @click.prevent="scrollToHeading(item.id)"
            :title="item.text"
          >
            {{ item.text }}
          </a>
        </li>
      </ul>
      <div v-else class="toc-empty">
        该文章没有目录
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
  toc: {
    type: Array,
    default: () => []
  }
});

// 当前激活的标题ID
const activeId = ref('');

// 滚动到目标标题
function scrollToHeading(id) {
  const element = document.getElementById(id);
  if (element) {
    // 寻找包含文章内容的滚动容器
    const scrollContainer = findScrollContainer(element);

    // 滚动到元素，偏移值考虑了固定导航栏的高度
    const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 70;
    const yOffset = -headerHeight - 20; // 额外的20px作为缓冲

    // 根据滚动容器计算正确的滚动位置
    if (scrollContainer === document.documentElement || scrollContainer === document.body) {
      // 全局窗口滚动
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      // 容器内滚动
      const containerRect = scrollContainer.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const relativeTop = elementRect.top - containerRect.top;
      scrollContainer.scrollBy({
        top: relativeTop + yOffset,
        behavior: 'smooth'
      });
    }

    // 更新活动ID
    activeId.value = id;
  }
}

// 查找元素所在的滚动容器
function findScrollContainer(element) {
  // 首先检查是否有类名为 main-content 的滚动容器
  const mainContent = document.querySelector('.main-content');
  if (mainContent && isScrollable(mainContent) && mainContent.contains(element)) {
    return mainContent;
  }

  // 否则向上查找可滚动的父元素
  let parent = element.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    if (isScrollable(parent)) {
      return parent;
    }
    parent = parent.parentElement;
  }

  // 如果找不到特定的滚动容器，则使用文档作为滚动容器
  return document.documentElement || document.body;
}

// 检查元素是否可滚动
function isScrollable(element) {
  const style = window.getComputedStyle(element);
  const overflowY = style.getPropertyValue('overflow-y');
  return overflowY === 'auto' || overflowY === 'scroll' ||
         (element.scrollHeight > element.clientHeight && overflowY !== 'hidden');
}

// 检测当前可见的标题
function checkVisibleHeadings() {
  // 如果没有目录项，则退出
  if (!props.toc || props.toc.length === 0) return;

  // 获取所有标题元素
  const headingElements = props.toc.map(item => document.getElementById(item.id)).filter(Boolean);

  if (headingElements.length === 0) return;

  // 找到当前滚动位置下的活动标题
  const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 70;
  const scrollPosition = window.scrollY + headerHeight + 50; // 加上导航栏高度和缓冲

  // 找到第一个位置在滚动位置之上的标题
  let currentHeading = null;
  for (let i = headingElements.length - 1; i >= 0; i--) {
    const headingTop = headingElements[i].getBoundingClientRect().top + window.scrollY;
    if (headingTop <= scrollPosition) {
      currentHeading = headingElements[i];
      break;
    }
  }

  // 如果找到了当前标题
  if (currentHeading) {
    activeId.value = currentHeading.id;
  } else if (headingElements.length > 0) {
    // 如果没有找到任何符合条件的标题（例如在页面顶部），则选择第一个
    activeId.value = headingElements[0].id;
  }
}

// 节流函数，限制事件处理的频率
function throttle(fn, delay) {
  let lastCall = 0;
  return function(...args) {
    const now = new Date().getTime();
    if (now - lastCall >= delay) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}

// 节流后的滚动处理函数
const throttledScrollHandler = throttle(checkVisibleHeadings, 100);

// 监听 toc 变化重新检测可见标题
watch(() => props.toc, () => {
  // 延迟执行，确保 DOM 已经更新
  setTimeout(checkVisibleHeadings, 100);
}, { deep: true });

onMounted(() => {
  // 页面加载后检查可见标题
  setTimeout(checkVisibleHeadings, 100);
  // 添加滚动事件监听器
  window.addEventListener('scroll', throttledScrollHandler);
});

onUnmounted(() => {
  // 组件卸载时移除事件监听器
  window.removeEventListener('scroll', throttledScrollHandler);
});
</script>

<style scoped lang="scss">
@import '@/assets/scss/responsive';

.table-of-contents {
  padding: 1rem 0.5rem;
  max-height: 100%;
  display: flex;
  flex-direction: column;
}

.toc-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border);
  color: var(--primary);
}

.toc-content {
  overflow-y: auto;
  padding-right: 0.5rem;

  // 美化滚动条
  &::-webkit-scrollbar {
    width: 4px;
  }

  &::-webkit-scrollbar-track {
    background: var(--background-secondary);
  }

  &::-webkit-scrollbar-thumb {
    background: var(--primary-light);
    border-radius: var(--radius-full);
  }

  ul {
    list-style-type: none;
    padding: 0;
    margin: 0;
  }
}

.toc-item {
  margin: 0.25rem 0;
  font-size: var(--font-size-sm);
  line-height: 1.4;
  transition: all 0.2s ease;

  a {
    display: block;
    padding: 0.25rem 0;
    color: var(--text-secondary);
    text-decoration: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: var(--transition-theme);

    &:hover {
      color: var(--primary);
    }
  }

  &.active > a {
    color: var(--primary);
    font-weight: 500;
  }

  // 不同级别的标题缩进
  &.level-1 { margin-left: 0; }
  &.level-2 { margin-left: 0.5rem; }
  &.level-3 { margin-left: 1rem; }
  &.level-4 { margin-left: 1.5rem; }
  &.level-5 { margin-left: 2rem; }
  &.level-6 { margin-left: 2.5rem; }
}

.toc-empty {
  color: var(--text-tertiary);
  font-style: italic;
  font-size: var(--font-size-sm);
}

// 移动端适配
@include respond-to('sm') {
  .table-of-contents {
    padding: 0.75rem 0.25rem;
  }

  .toc-item {
    font-size: calc(var(--font-size-sm) - 0.05rem);

    &.level-2 { margin-left: 0.4rem; }
    &.level-3 { margin-left: 0.8rem; }
    &.level-4 { margin-left: 1.2rem; }
    &.level-5 { margin-left: 1.6rem; }
    &.level-6 { margin-left: 2rem; }
  }
}
</style>
