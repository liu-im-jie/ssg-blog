<template>
  <div class="table-of-contents">
    <h2 class="toc-title">目录</h2>
    <div class="toc-content">
      <ul v-if="toc && toc.length > 0" class="toc-list">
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
import { scrollToElement, getCurrentActiveHeading } from '@/utils/dom.js';

const props = defineProps({
  toc: {
    type: Array,
    default: () => []
  },
  offset: {
    type: Number,
    default: 70  // 默认偏移量，用于考虑固定导航栏的高度
  },
  scrollContainer: {
    type: String,
    default: null // 可选的滚动容器选择器
  }
});

// 当前激活的标题ID
const activeId = ref('');

// 滚动到目标标题
function scrollToHeading(id) {
  scrollToElement(id, props.offset);
}

// 检测并更新当前可见的标题
function updateActiveHeading() {
  if (!props.toc || props.toc.length === 0) return;

  // 查找所有标题元素
  const headingElements = props.toc.map(item => document.getElementById(item.id))
    .filter(el => el !== null);

  // 获取当前激活的标题
  const activeHeading = getCurrentActiveHeading(headingElements, props.offset);

  if (activeHeading) {
    activeId.value = activeHeading.id;
  }
}

// 滚动事件监听器
let scrollListener = null;

// 组件挂载时设置滚动事件监听器
onMounted(() => {
  const container = props.scrollContainer
    ? document.querySelector(props.scrollContainer)
    : window;

  if (container) {
    scrollListener = () => {
      requestAnimationFrame(updateActiveHeading);
    };

    container.addEventListener('scroll', scrollListener);

    // 初始化激活的标题
    updateActiveHeading();
  }
});

// 组件卸载时移除滚动事件监听器
onUnmounted(() => {
  if (scrollListener) {
    const container = props.scrollContainer
      ? document.querySelector(props.scrollContainer)
      : window;

    if (container) {
      container.removeEventListener('scroll', scrollListener);
    }
  }
});

// 当目录更新时，重新计算激活的标题
watch(() => props.toc, () => {
  // 等待DOM更新后再计算
  setTimeout(updateActiveHeading, 100);
}, { deep: true });
</script>

<style lang="scss" scoped>
.table-of-contents {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 2rem;
}

.toc-title {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.25rem;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.5rem;
}

.toc-list {
  list-style-type: none;
  padding: 0;
  margin: 0;

  .toc-item {
    margin-bottom: 0.25rem;

    a {
      text-decoration: none;
      color: var(--text-color);
      opacity: 0.8;
      transition: all 0.2s;
      display: block;
      border-left: 2px solid transparent;
      padding: 0.25rem 0 0.25rem 0.5rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      &:hover {
        color: var(--primary-color);
        opacity: 1;
      }
    }

    &.active > a {
      color: var(--primary-color);
      opacity: 1;
      border-left-color: var(--primary-color);
      background: var(--bg-hover);
      font-weight: 500;
    }

    // 不同级别标题的缩进
    &.level-1 { padding-left: 0; }
    &.level-2 { padding-left: 1rem; }
    &.level-3 { padding-left: 2rem; }
    &.level-4 { padding-left: 3rem; }
    &.level-5 { padding-left: 4rem; }
    &.level-6 { padding-left: 5rem; }
  }
}

.toc-empty {
  font-style: italic;
  opacity: 0.7;
  text-align: center;
  padding: 1rem 0;
}
</style>
