<template>
    <article class="post-detail">
        <!-- 文章头部信息 -->
        <header class="post-header">
            <h1 class="post-title">{{ article.title }}</h1>
            <div class="post-meta">
                <time class="post-date">{{ formatDate(article.date) }}</time>
                <div v-if="article.tags && article.tags.length > 0" class="post-tags">
                    <span
                        v-for="tag in article.tags"
                        :key="tag"
                        class="tag-badge"
                        @click="goToTag(tag)"
                    >
                        {{ tag }}
                    </span>
                </div>
            </div>
        </header>

        <!-- 封面图片 -->
        <div v-if="hasValidImage(article.image)" class="post-cover">
            <img :src="article.image" :alt="article.title" />
        </div>

        <!-- 文章内容 -->
        <div class="content markdown-body" v-html="article.content"></div>

        <!-- 文章导航 -->
        <nav class="post-navigation">
            <button
                v-if="article.prevId !== false"
                class="nav-btn prev-btn"
                @click="goPrev"
            >
                <span class="btn-icon">←</span>
                <span class="btn-text">上一篇</span>
            </button>
            <button
                class="nav-btn home-btn"
                @click="goHome"
            >
                <span class="btn-text">返回列表</span>
            </button>
            <button
                v-if="article.nextId !== false"
                class="nav-btn next-btn"
                @click="goNext"
            >
                <span class="btn-text">下一篇</span>
                <span class="btn-icon">→</span>
            </button>
        </nav>
    </article>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
    article: {
        type: Object,
        required: true
    }
});

const emit = defineEmits(['article-mounted']);

const router = useRouter();

// 文章导航方法
function goPrev() {
    if (props.article.prevId !== false) {
        router.push(`/article/${props.article.prevId}`).then(() => {
            window.scrollTo({top: 0, behavior: 'smooth'});
        });
    }
}

function goNext() {
    if (props.article.nextId !== false) {
        router.push(`/article/${props.article.nextId}`).then(() => {
            window.scrollTo({top: 0, behavior: 'smooth'});
        });
    }
}

function goHome() {
    router.push('/list/0');
}

function goToTag(tag) {
    if (tag) {
        router.push(`/tag/${encodeURIComponent(tag)}/page/0`);
    }
}

/**
 * 格式化日期
 * @param {Date|string} dateValue - 日期值
 * @returns {string} - 格式化后的日期字符串
 */
function formatDate(dateValue) {
    if (!dateValue) return '';

    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);

    // 检查日期是否有效
    if (isNaN(date.getTime())) return '';

    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * 验证图片URL是否有效
 * @param {string} image - 图片URL
 * @returns {boolean} - 图片URL是否有效
 */
function hasValidImage(image) {
    return image && typeof image === 'string' && image.trim() !== '';
}

// 页面加载时设置文档标题并发送文章数据
onMounted(() => {
    document.title = `${props.article.title} - 博客`;

    // 高亮代码块（兼容性处理）
    const codeBlocks = document.querySelectorAll('pre code');
    if (window.hljs && codeBlocks.length > 0) {
        codeBlocks.forEach(block => {
            if (!block.classList.contains('hljs')) {
                window.hljs.highlightElement(block);
            }
        });
    }

    // 向父组件发送文章数据，用于显示目录
    emit('article-mounted', props.article);
});

// 离开页面时重置标题
onBeforeUnmount(() => {
    document.title = '博客';
});
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables.scss" as variables;
@import '@/assets/scss/responsive';

.post-detail {
    max-width: 850px;
    margin: 0 auto;
    padding: 1rem;

    @include respond-to('sm') {
        padding: 0.75rem 0.5rem;
    }

    .post-header {
        margin-bottom: 2rem;

        @include respond-to('sm') {
            margin-bottom: 1.25rem;
        }

        .post-title {
            font-size: 2rem;
            font-weight: 700;
            color: var(--primary);
            margin: 0 0 1rem 0;
            line-height: 1.3;

            @include respond-to('sm') {
                font-size: 1.5rem;
                margin-bottom: 0.75rem;
            }
        }

        .post-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 1.5rem;
            align-items: center;
            color: var(--text-secondary);
            font-size: 0.9rem;

            @include respond-to('sm') {
                gap: 0.75rem;
                flex-direction: column;
                align-items: flex-start;
                font-size: 0.8rem;
            }

            .post-date {
                font-style: italic;
            }

            .post-tags {
                display: flex;
                gap: 0.5rem;
                flex-wrap: wrap;

                .tag-badge {
                    background-color: var(--background-secondary);
                    padding: 0.25rem 0.75rem;
                    border-radius: 1rem;
                    color: var(--text-secondary);
                    transition: var(--transition-theme);
                    cursor: pointer;

                    @include respond-to('sm') {
                        padding: 0.15rem 0.5rem;
                        font-size: 0.8rem;
                    }

                    &:hover {
                        background-color: var(--hover);
                        color: var(--primary);
                    }
                }
            }
        }
    }

    .post-cover {
        margin: 0 -1rem 2rem;
        height: 350px;
        overflow: hidden;

        @include respond-to('sm') {
            margin: 0 -0.5rem 1.25rem;
            height: 200px;
        }

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }

    .content {
        margin-bottom: 2rem;
        font-size: 1.05rem;
        line-height: 1.8;
        color: var(--text-primary);
        transition: var(--transition-theme);

        @include respond-to('sm') {
            margin-bottom: 1.5rem;
            font-size: 1rem;
            line-height: 1.6;
        }
    }

    .post-navigation {
        display: flex;
        justify-content: space-between;
        margin-top: 3rem;
        border-top: 1px solid var(--border);
        padding-top: 1.5rem;

        @include respond-to('sm') {
            margin-top: 2rem;
            padding-top: 1rem;
            flex-wrap: wrap;
            gap: 0.75rem;
        }

        .nav-btn {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem 1.25rem;
            background-color: var(--background-primary);
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            cursor: pointer;
            color: var(--text-primary);
            transition: var(--transition-theme);

            @include respond-to('sm') {
                padding: 0.5rem 0.75rem;
                font-size: 0.9rem;

                &.prev-btn, &.next-btn {
                    flex: 1;
                }

                &.home-btn {
                    order: 3;
                    width: 100%;
                    justify-content: center;
                }
            }

            &:hover {
                background-color: var(--hover);
            }

            .btn-icon {
                font-size: 1.1rem;

                @include respond-to('sm') {
                    font-size: 1rem;
                }
            }
        }
    }
}

// 移动端适配
@media (max-width: 768px) {
    .post-detail {
        .post-header {
            .post-title {
                font-size: 1.6rem;
            }

            .post-meta {
                flex-direction: column;
                align-items: flex-start;
                gap: 0.75rem;
            }
        }

        .post-cover {
            height: 200px;
        }

        .post-navigation {
            flex-wrap: wrap;
            gap: 0.75rem;
            justify-content: center;

            .nav-btn {
                flex: 1;
                min-width: 100px;
                justify-content: center;
            }
        }
    }
}
</style>