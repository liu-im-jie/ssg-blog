<template>
    <div class="main-left">
        <div class="author-content">
            <!-- 作者信息区域（在非文章页面显示） -->
            <template v-if="!isArticlePage">
                <div class="head-div">
                    <img mode="widthFix" src="/head.png" alt="头像"/>
                </div>
                <div class="title-div">
                    <span class="title-h1">流星残阳的博客</span>
                    <span class="title-h2">Jeffery's Blog --技术分享网站</span>
                </div>
            </template>

            <!-- 文章目录区域（在文章页面显示） -->
            <div v-if="isArticlePage && props.toc && props.toc.length > 0" class="toc-container">
                <TableOfContents :toc="props.toc" />
            </div>

            <!-- 标签云容器（在所有页面显示） -->
            <div class="tags-container" v-if="tags && tags.length > 0">
                <slot name="tag-selector"></slot>
            </div>
        </div>

        <div class="footer-div">
            <span v-if="props.footer"> {{ props.footer }}</span>
            <span v-if="props.icp">ICP证：<a href="https://beian.miit.gov.cn/" target="_blank">{{ props.icp }}</a></span>
        </div>
    </div>
</template>

<script setup lang="ts">
import TableOfContents from './TableOfContents.vue';

const props = defineProps({
    footer: {
        type: String,
        default: ""
    },
    icp: {
        type: String,
        default: ""
    },
    tags: {
        type: Array,
        default: () => []
    },
    isArticlePage: {
        type: Boolean,
        default: false
    },
    toc: {
        type: Array,
        default: () => []
    }
})
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables" as variables;
@import '@/assets/scss/responsive';

.main-left {
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    color: variables.$color;
    padding: 0; /* 移除顶部内边距，更紧凑的布局 */
    box-sizing: border-box;

    @include respond-to('sm') {
        padding: 0;
        height: auto;
        min-height: 100%;
    }
}

.author-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 1rem; /* 缩小元素间距 */

    /* 非文章页面时的内容布局 */
    &:not(:has(.toc-container)) {
        padding-top: 5vh;
        gap: 2rem;

        @include respond-to('sm') {
            padding-top: 1rem;
            gap: 1.5rem;
        }
    }
}

.head-div {
    width: 100%;
    display: flex;
    justify-content: center;
    margin-top: 1rem; /* 添加顶部边距 */

    & > img {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        border: 2px solid variables.$color;
        box-shadow: 0 0 0 2px rgba(255, 255, 255, .5), 0 2px 20px 3px rgba(0, 0, 0, .25);

        @include respond-to('sm') {
            width: 80px;
            height: 80px;
        }
    }
}

.title-div {
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    justify-content: center;
    color: variables.$color;

    .title-h1 {
        font-size: 1.5rem;
        font-weight: bold;
        display: flex;
        justify-content: center;

        @include respond-to('sm') {
            font-size: 1.3rem;
        }
    }

    .title-h2 {
        font-size: 1rem;
        text-align: center;

        @include respond-to('sm') {
            font-size: 0.9rem;
        }
    }
}

// 目录容器样式
.toc-container {
    flex: none; /* 不再使用flex:1 */
    max-height: 50vh; /* 固定最大高度，避免过长 */
    overflow-y: auto; /* 允许滚动 */
    margin-top: 1rem; /* 添加上边距 */
    margin-bottom: 1rem;
    display: flex;
    flex-direction: column;
    scrollbar-width: none; /* Firefox 中隐藏滚动条 */

    /* Chrome, Safari 和 Edge 中隐藏滚动条 */
    &::-webkit-scrollbar {
        display: none;
    }
}

// 标签容器样式
.tags-container {
    width: 90%;
    margin: 1rem auto; /* 简化上下边距 */
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 160px; /* 确保标签云有足够的显示空间 */
}

.footer-div {
    width: 100%;
    padding: 1rem 0;
    font-size: variables.$font-size3;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    margin-top: auto; // 自动占用剩余空间，将页脚推到底部

    @include respond-to('sm') {
        padding: 0.75rem 0;
        font-size: 0.7rem;
    }
}
</style>