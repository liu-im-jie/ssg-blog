<template>
    <div class="page-container">
        <!-- 页面标题区域 -->
        <header class="page-header">
            <div class="header-title">
                <h1 class="main-title">{{ title }}</h1>
                <p class="sub-title">{{ subTitle }}</p>
            </div>

            <div class="header-tools">
                <button
                    v-if="isPostDetail"
                    class="return-button"
                    @click="goHome"
                >
                    <span class="button-icon">←</span> 返回主页
                </button>

                <!-- 主题切换按钮 -->
                <ThemeToggle class="theme-toggle-btn"/>

                <!-- 移动端菜单开关按钮 -->
                <button
                    class="mobile-menu-toggle mobile-only"
                    @click="toggleMobileMenu"
                >
                    <span>{{ showMobileMenu ? '×' : '☰' }}</span>
                </button>
            </div>
        </header>

        <!-- 页面内容区域 -->
        <main class="page-content" :class="{'mobile-menu-open': showMobileMenu}">
            <!-- 侧边栏 -->
            <aside class="sidebar" :class="{'mobile-sidebar': showMobileMenu}">
                <AuthorProfile
                    :footer="footer"
                    :icp="icp"
                    :tags="tagList"
                    :loading="configLoading"
                    :is-article-page="isPostDetail"
                    :toc="currentArticleToc"
                >
                    <!-- 使用插槽将标签选择器放置在侧边栏中 -->
                    <template #tag-selector>
                        <div class="sidebar-tag-container">
                            <TagCloud3D
                                v-model="selectedTag"
                                :tags="tagList"
                                :articles-data="articles"
                                @select-tag="selectTag"
                            />
                        </div>
                    </template>
                </AuthorProfile>
            </aside>

            <!-- 主内容区域 -->
            <section class="main-content">
                <Transition name="fade" mode="out-in">
                    <router-view @article-mounted="handleArticleMounted"/>
                </Transition>
            </section>
        </main>
    </div>
</template>

<script setup>
import {useRoute, useRouter} from 'vue-router'
import {onMounted, ref, computed, onErrorCaptured, watch} from "vue";
import axios from "axios";
import AuthorProfile from "@/components/AuthorProfile.vue";
import TagCloud3D from "@/components/TagCloud3D.vue";
import ThemeToggle from "@/components/ThemeToggle.vue";

const route = useRoute();
const router = useRouter();

// 站点基本信息
const title = ref("");
const subTitle = ref("");
const footer = ref("");
const icp = ref("");
const selectedTag = ref('');
const configLoading = ref(true);
const configError = ref(null);
const showMobileMenu = ref(false); // 移动端菜单状态
const currentArticleToc = ref([]); // 当前文章的目录数据

// 接收从路由传入的标签列表和文章数据
const props = defineProps({
    allTags: {
        type: Array,
        default: () => []
    },
    articles: {
        type: Array,
        default: () => []
    }
});

// 使用props中的allTags创建标签列表
const tagList = computed(() => props.allTags || []);

// 判断是否为文章详情页
const isPostDetail = computed(() => route.path.startsWith('/article/'));

// 获取当前显示的文章
const currentArticle = computed(() => {
    if (isPostDetail.value && route.params.id) {
        const id = parseInt(route.params.id);
        return props.articles.find(article => article.id === id);
    }
    return null;
});

// 监听路由变化，更新当前文章的目录
watch(
    () => currentArticle.value,
    (article) => {
        if (article && article.toc) {
            currentArticleToc.value = article.toc;
        } else {
            currentArticleToc.value = [];
        }
    },
    {immediate: true}
);

/**
 * 当文章组件挂载完成时的处理函数
 * @param {Object} article - 文章数据
 */
function handleArticleMounted(article) {
    if (article && article.toc) {
        currentArticleToc.value = article.toc;
    }
}

/**
 * 返回首页
 */
function goHome() {
    router.push('/');
}

/**
 * 切换移动端侧边栏显示状态
 */
function toggleMobileMenu() {
    showMobileMenu.value = !showMobileMenu.value;

    // 如果菜单打开，阻止页面滚动
    if (showMobileMenu.value) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

/**
 * 选择标签时的处理函数
 * @param {string} tag - 选择的标签
 */
function selectTag(tag) {
    selectedTag.value = tag;

    if (tag) {
        // 导航到标签的第一页
        router.push(`/tag/${encodeURIComponent(tag)}/page/0`);
    } else {
        // 导航到主列表的第一页
        router.push('/list/0');
    }

    // 在移动端时，选择标签后自动关闭侧边栏
    if (window.innerWidth <= 768) {
        showMobileMenu.value = false;
        document.body.style.overflow = '';
    }
}

/**
 * 加载网站配置
 */
async function loadSiteConfig() {
    configLoading.value = true;
    configError.value = null;

    try {
        const {data} = await axios.get('/config.json');
        title.value = data.title || '博客';
        subTitle.value = data.subTitle || '';
        footer.value = data.footer || '';
        icp.value = data.icp || '';
    } catch (error) {
        console.error('加载站点配置失败:', error);
        configError.value = error;
        // 设置默认值，即使配置加载失败也能正常显示
        title.value = '个人博客';
        subTitle.value = '欢迎访问';
    } finally {
        configLoading.value = false;
    }
}

// 捕获错误
onErrorCaptured((error) => {
    console.error('组件错误:', error);
    return false; // 阻止错误继续传播
});

onMounted(() => {
    loadSiteConfig();

    // 监听路由变化，在移动端下自动关闭侧边栏
    router.afterEach(() => {
        if (window.innerWidth <= 768) {
            showMobileMenu.value = false;
            document.body.style.overflow = '';
        }
    });

    // 监听窗口大小变化
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && showMobileMenu.value) {
            showMobileMenu.value = false;
            document.body.style.overflow = '';
        }
    });
});
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables.scss" as variables;
@import "@/assets/scss/responsive";

.page-container {
    width: 100%;
    min-height: 100vh;
    height: 100vh; /* 固定整个容器高度为视口高度 */
    display: flex;
    flex-direction: column;
    background-color: var(--background-primary);
    overflow: hidden; /* 防止整体页面滚动 */
}

.page-header {
    width: 100%;
    height: var(--header-height);
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 var(--spacing-md);
    position: sticky;
    top: 0;
    z-index: 100;
    background-color: var(--background-primary);
    transition: var(--transition-theme);

    @include respond-to('sm') {
        height: var(--header-height-mobile);
        padding: 0 var(--spacing-sm);
    }

    .header-title {
        .main-title {
            font-size: var(--font-size-lg);
            font-weight: bold;
            color: var(--primary);
            margin: 0;
            transition: var(--transition-theme);

            @include respond-to('sm') {
                font-size: 1.5rem;
            }
        }

        .sub-title {
            color: var(--text-secondary);
            margin: 0.25rem 0 0;
            font-size: var(--font-size-xs);
            transition: var(--transition-theme);

            @include respond-to('sm') {
                font-size: 0.9rem;
                display: none;
            }
        }
    }

    .header-tools {
        display: flex;
        gap: var(--spacing-sm);
        align-items: center;

        .return-button {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: var(--spacing-sm) var(--spacing-md);
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            background: var(--background-primary);
            color: var(--text-primary);
            cursor: pointer;
            transition: var(--transition-theme);

            &:hover {
                background: var(--hover);
            }
        }

        .theme-toggle-btn {
            margin-right: var(--spacing-xs);
        }

        .mobile-menu-toggle {
            display: none;
            font-size: 1.5rem;
            background: none;
            border: none;
            cursor: pointer;
            color: var(--text-primary);
            transition: var(--transition-theme);

            @include respond-to('sm') {
                display: block;
            }
        }
    }
}

.page-content {
    flex: 1;
    display: flex;
    position: relative;
    overflow: hidden; /* 防止此容器滚动 */

    @include respond-to('sm') {
        flex-direction: column;
        /* 在移动端时保持原始滚动行为 */
        height: auto;
        overflow: visible;
    }
}

.sidebar {
    width: var(--sidebar-width);
    min-width: var(--sidebar-width);
    height: 100%;
    padding: var(--spacing-lg) var(--spacing-md);
    border-right: 1px solid var(--border);
    background-color: var(--background-primary);
    transition: var(--transition-theme);
    display: flex;
    flex-direction: column;
    overflow: hidden;

    @include respond-to('sm') {
        display: none;
        position: fixed;
        top: var(--header-height-mobile);
        left: 0;
        bottom: 0;
        width: 100%;
        z-index: 99;
        padding: var(--spacing-md);
        overflow-y: auto; /* 移动版保留滚动功能 */
        border-right: none;
    }

    &.mobile-sidebar {
        @include respond-to('sm') {
            display: block;
            animation: slideIn 0.3s forwards;
        }
    }
}

.main-content {
    flex: 1;
    padding: var(--spacing-lg);
    overflow-y: auto; /* 只有内容区域滚动 */
    background-color: var(--background-primary);
    transition: var(--transition-theme);
    height: calc(100vh - var(--header-height)); /* 固定高度，确保在内部滚动 */

    /* 美化滚动条样式 */
    &::-webkit-scrollbar {
        width: 8px; /* 滚动条宽度 */
    }

    &::-webkit-scrollbar-track {
        background: transparent; /* 轨道透明 */
    }

    &::-webkit-scrollbar-thumb {
        background-color: var(--border); /* 滚动条颜色 */
        border-radius: 4px; /* 圆角 */
        border: 2px solid var(--background-primary); /* 边框 */
    }

    &::-webkit-scrollbar-thumb:hover {
        background-color: var(--text-tertiary); /* 悬停时颜色 */
    }

    /* 可以选择完全隐藏滚动条，但保留滚动功能 */
    /* 取消下面的注释可完全隐藏滚动条 */
    /*
    scrollbar-width: none; // Firefox
    &::-webkit-scrollbar {
        display: none; // Chrome, Safari, Edge
    }
    */

    @include respond-to('sm') {
        padding: var(--spacing-md) var(--spacing-sm);
        height: auto; /* 移动端保持自适应高度 */
    }
}

// 动画定义
@keyframes slideIn {
    from {
        transform: translateX(-100%);
    }
    to {
        transform: translateX(0);
    }
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

// 移动端菜单遮罩
.mobile-menu-open::before {
    @include respond-to('sm') {
        content: '';
        position: fixed;
        top: var(--header-height-mobile);
        left: 0;
        right: 0;
        bottom: 0;
        background-color: var(--overlay);
        z-index: 98;
    }
}
</style>