<template>
  <DefaultLayout
    :title="title"
    :subTitle="subTitle"
    :siteTitle="siteTitle"
    :showBackButton="true">

    <!-- 文章侧边栏 -->
    <div class="blog-layout">
      <!-- 主内容区 -->
      <div class="blog-main-content">
        <slot></slot>
      </div>

      <!-- 侧边栏 -->
      <aside class="blog-sidebar">
        <!-- 目录组件 -->
        <TableOfContents v-if="toc && toc.length > 0" :toc="toc" />

        <!-- 作者信息 -->
        <AuthorProfile v-if="author" :author="author" />

        <!-- 标签云 -->
        <div v-if="tags && tags.length > 0" class="sidebar-tags">
          <h3>标签</h3>
          <div class="tag-list">
            <span
              v-for="tag in tags"
              :key="tag"
              class="tag-badge"
              @click="handleTagClick(tag)"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <!-- 相关文章 -->
        <div v-if="relatedArticles && relatedArticles.length > 0" class="related-articles">
          <h3>相关文章</h3>
          <ul class="related-article-list">
            <li v-for="article in relatedArticles" :key="article.id">
              <router-link :to="`/post/${article.slug}`">
                {{ article.title }}
              </router-link>
            </li>
          </ul>
        </div>

        <slot name="sidebar"></slot>
      </aside>
    </div>

    <!-- 移动菜单内容 -->
    <template #mobile-menu>
      <div class="mobile-sidebar-content">
        <TableOfContents v-if="toc && toc.length > 0" :toc="toc" />
        <AuthorProfile v-if="author" :author="author" />
        <slot name="mobile-sidebar"></slot>
      </div>
    </template>

  </DefaultLayout>
</template>

<script setup>
import { useRouter } from 'vue-router';
import DefaultLayout from './DefaultLayout.vue';
import TableOfContents from '@/components/blog/TableOfContents.vue';
import AuthorProfile from '@/components/blog/AuthorProfile.vue';

// 组件属性
const props = defineProps({
  title: {
    type: String,
    default: '博客文章'
  },
  subTitle: {
    type: String,
    default: ''
  },
  siteTitle: {
    type: String,
    default: '我的博客'
  },
  toc: {
    type: Array,
    default: () => []
  },
  author: {
    type: Object,
    default: null
  },
  tags: {
    type: Array,
    default: () => []
  },
  relatedArticles: {
    type: Array,
    default: () => []
  }
});

// 路由实例
const router = useRouter();

// 标签点击处理
const handleTagClick = (tag) => {
  router.push({
    path: '/tags',
    query: { tag }
  });
};
</script>

<style lang="scss" scoped>
.blog-layout {
  display: flex;
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.blog-main-content {
  flex: 1;
  min-width: 0; // 防止内容溢出
}

.blog-sidebar {
  width: 300px;
  position: sticky;
  top: calc(var(--header-height) + 20px);
  height: calc(100vh - var(--header-height) - 40px);
  overflow-y: auto;
  padding-right: 1rem;

  // 侧边栏内部元素的间距
  & > * {
    margin-bottom: 2rem;
  }
}

.sidebar-tags {
  h3 {
    margin-top: 0;
    margin-bottom: 0.75rem;
  }

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .tag-badge {
    padding: 0.25rem 0.75rem;
    background: var(--tag-bg);
    color: var(--tag-color);
    border-radius: 16px;
    font-size: 0.85rem;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background: var(--tag-bg-hover);
    }
  }
}

.related-articles {
  h3 {
    margin-top: 0;
    margin-bottom: 0.75rem;
  }

  .related-article-list {
    list-style-type: none;
    padding: 0;
    margin: 0;

    li {
      margin-bottom: 0.5rem;

      a {
        color: var(--link-color);
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }
}

.mobile-sidebar-content {
  padding: 1rem 0;
}

@media (max-width: 768px) {
  .blog-layout {
    flex-direction: column;
  }

  .blog-sidebar {
    display: none; // 在移动端隐藏侧边栏，使用移动菜单代替
  }
}
</style>
