<template>
    <div class="article-list-container">
        <!-- 文章列表 -->
        <TransitionGroup
            name="article-list"
            tag="div"
            class="article-list"
        >
            <article
                v-for="(item, index) in frontmatters"
                :key="item.id"
                class="article-item"
                @mouseenter="hoverIndex = index"
                @click="openPost(item.id)"
                @mouseleave="hoverIndex = -1"
                :class="{
                    'fade-effect': hoverIndex !== index && hoverIndex !== -1,
                    'has-image': hasValidImage(item.image)
                }"
            >
                <div class="article-card" :class="{ 'full-width': !hasValidImage(item.image) }">
                    <h2 class="card-title">{{ item.title }}</h2>
                    <p class="card-excerpt">{{ item.excerpt }}</p>

                    <div class="card-footer">
                        <time class="publish-date">{{ formatDate(item.date) }} 发布</time>
                        <div v-if="item.tags && item.tags.length > 0" class="tag-list">
                            <span
                                v-for="tag in item.tags"
                                :key="tag"
                                class="tag-badge"
                                @click.stop="selectTag(tag)"
                            >
                                {{ tag }}
                            </span>
                        </div>
                    </div>
                </div>

                <div
                    v-if="hasValidImage(item.image)"
                    class="article-image"
                >
                    <img :src="item.image" :alt="item.title"/>
                </div>
            </article>
        </TransitionGroup>

        <!-- 分页控制 -->
        <nav v-if="frontmatters && frontmatters.length > 0" class="pagination">
            <button
                v-if="page > 0"
                class="page-btn prev-btn"
                @click="navToPage(page - 1)"
            >
                上一页
            </button>

            <div class="page-indicator">{{ page + 1 }} / {{ maxPage + 1 }}</div>

            <button
                v-if="page < maxPage"
                class="page-btn next-btn"
                @click="navToPage(page + 1)"
            >
                下一页
            </button>
        </nav>

        <!-- 无文章提示 -->
        <div v-if="frontmatters && frontmatters.length === 0" class="empty-state">
            <p>暂无文章</p>
            <button v-if="currentTag" @click="clearTagFilter" class="clear-filter-btn">
                清除标签筛选
            </button>
        </div>
    </div>
</template>

<script setup>
import {ref, computed} from 'vue';
import {useRouter, useRoute} from "vue-router";

const props = defineProps({
    frontmatters: {
        type: Array,
        required: true
    },
    maxPage: {
        type: Number,
        required: true
    },
    page: {
        type: Number,
        required: true
    },
    currentTag: {
        type: String,
        default: ''
    }
});

const router = useRouter();
const route = useRoute();
const hoverIndex = ref(-1);

/**
 * 格式化日期
 * @param {String} dateStr - 日期字符串
 * @returns {String} - 格式化后的日期
 */
function formatDate(dateStr) {
    if (!dateStr) return '';

    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * 导航到指定页码
 * @param {Number} targetPage - 目标页码
 */
function navToPage(targetPage) {
    if (props.currentTag) {
        router.push(`/tag/${encodeURIComponent(props.currentTag)}/page/${targetPage}`);
    } else {
        router.push(`/list/${targetPage}`);
    }
}

/**
 * 打开文章详情页
 * @param {String} id - 文章ID
 */
function openPost(id) {
    router.push(`/article/${id}`);
}

/**
 * 选择标签
 * @param {String} tag - 标签名称
 */
function selectTag(tag) {
    if (tag === props.currentTag) {
        // 如果点击的是当前选中的标签，则取消选择
        router.push('/list/0');
    } else {
        router.push(`/tag/${encodeURIComponent(tag)}/page/0`);
    }
}

/**
 * 清除标签筛选
 */
function clearTagFilter() {
    router.push('/list/0');
}

/**
 * 检查图片URL是否有效
 * @param {String} url - 图片URL
 * @returns {Boolean} - 是否有效
 */
function hasValidImage(url) {
    return url && typeof url === 'string' && url.trim() !== '';
}
</script>

<style scoped lang="scss">
@use "@/assets/scss/variables.scss" as variables;
@import '@/assets/scss/responsive';

.article-list-container {
    width: 100%;
    padding: 0.5rem;

    @include respond-to('sm') {
        padding: 0.25rem;
    }
}

.article-list {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;

    @include respond-to('sm') {
        gap: 1rem;
    }
}

.article-item {
    display: flex;
    background: variables.$background-color;
    border: 1px solid variables.$line-color;
    border-radius: 6px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;

    @include respond-to('sm') {
        flex-direction: column;
        border-radius: 4px;
    }

    &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        transform: translateY(-2px);

        @include respond-to('sm') {
            transform: none; // 移动端无悬停效果
        }
    }

    &.fade-effect {
        opacity: 0.6;
    }
}

.article-card {
    flex: 1;
    padding: 1.5rem;
    display: flex;
    flex-direction: column;

    @include respond-to('sm') {
        padding: 1rem;
    }

    &.full-width {
        width: 100%;
    }
}

.card-title {
    margin: 0 0 0.75rem;
    font-size: variables.$font-size1;
    color: variables.$color;
    font-weight: bold;
    word-break: break-word;

    @include respond-to('sm') {
        font-size: 1.2rem;
        margin-bottom: 0.5rem;
    }
}

.card-excerpt {
    flex: 1;
    margin: 0 0 1rem;
    font-size: var(--font-size-base);
    color: var(--text-primary); // 使用主题变量替代固定颜色
    line-height: 1.6;

    @include respond-to('sm') {
        font-size: 0.9rem;
        margin-bottom: 0.75rem;
    }
}

.card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.5rem;

    @include respond-to('sm') {
        flex-direction: column;
        align-items: flex-start;
    }
}

.publish-date {
    color: variables.$sub-color;
    font-size: variables.$font-size3;
}

.tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;

    @include respond-to('sm') {
        margin-top: 0.25rem;
    }
}

.tag-badge {
    padding: 0.25rem 0.5rem;
    background-color: rgba(variables.$color4, 0.1);
    color: variables.$color4;
    border-radius: 4px;
    font-size: variables.$font-size3;

    &:hover {
        background-color: rgba(variables.$color4, 0.2);
    }
}

.article-image {
    width: 30%;
    overflow: hidden;

    @include respond-to('sm') {
        width: 100%;
        max-height: 180px;
        order: -1; // 在移动端上图片放在上方
    }

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;

        .article-item:hover & {
            transform: scale(1.05);

            @include respond-to('sm') {
                transform: none; // 移动端无缩放效果
            }
        }
    }
}

.pagination {
    margin-top: 2rem;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;

    @include respond-to('sm') {
        margin-top: 1.5rem;
        gap: 0.5rem;
    }
}

.page-btn {
    padding: 0.5rem 1rem;
    background: variables.$background-color;
    border: 1px solid variables.$line-color;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
        background-color: variables.$hover-color;
    }

    @include respond-to('sm') {
        padding: 0.4rem 0.8rem;
        font-size: 0.9rem;
    }
}

.page-indicator {
    color: variables.$sub-color;
    font-size: variables.$font-size3;
}

.empty-state {
    margin: 3rem 0;
    text-align: center;
    color: variables.$sub-color;

    @include respond-to('sm') {
        margin: 2rem 0;
    }

    p {
        margin-bottom: 1rem;
    }

    .clear-filter-btn {
        padding: 0.5rem 1rem;
        background-color: variables.$background-color;
        border: 1px solid variables.$line-color;
        border-radius: 4px;
        cursor: pointer;

        &:hover {
            background-color: variables.$hover-color;
        }
    }
}

// 列表项动画
.article-list-enter-active,
.article-list-leave-active {
    transition: all 0.5s ease;
}

.article-list-enter-from,
.article-list-leave-to {
    opacity: 0;
    transform: translateY(30px);
}

.article-list-move {
    transition: transform 0.5s ease;
}
</style>