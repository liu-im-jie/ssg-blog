import Home from '@/pages/Home.vue'
import ArticleList from '@/pages/ArticleList.vue'
import PostDetail from '@/pages/PostDetail.vue'
import {loadArticles} from "@/stores/articles.js";

/**
 * 路由配置生成器
 * 在应用初始化时加载文章并预生成所有路由
 */

// 只在应用初始化时加载一次文章
const articles = loadArticles();

// 提取所有文章的标签，创建标签列表（去重）
const allTags = [...new Set(articles.flatMap(article => article.tags || []))];

/**
 * 计算总页数（不包含标签过滤）
 * @param {number} pageSize - 每页文章数量
 * @returns {number[]} - 页码索引数组
 */
function calculatePageIndices(pageSize = 5) {
    const pageCount = Math.ceil(articles.length / pageSize);
    return Array.from({length: pageCount}, (_, i) => i);
}

/**
 * 计算每个标签的分页索引
 * @param {string} tag - 标签名称
 * @param {number} pageSize - 每页文章数量
 * @returns {number[]} - 页码索引数组
 */
function calculateTagPageIndices(tag, pageSize = 5) {
    const filteredArticles = articles.filter(article => article.tags && article.tags.includes(tag));
    const pageCount = Math.ceil(filteredArticles.length / pageSize);
    return Array.from({length: pageCount}, (_, i) => i);
}

// 文章列表页索引
const pageIndices = calculatePageIndices();

// 常量配置
const PAGE_SIZE = 5;

/**
 * 为文章列表创建路由配置
 * @returns {Array} 路由配置数组
 */
function createArticleListRoutes() {
    return pageIndices.map(pageNum => ({
        path: `/list/${pageNum}`,
        component: ArticleList,
        name: `list-${pageNum}`,
        props: () => {
            // 分页处理
            const pageArticles = articles.slice(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE);

            return {
                frontmatters: pageArticles.map(article => ({
                    id: article.id,
                    title: article.title,
                    date: article.date,
                    excerpt: article.excerpt,
                    image: article.image,
                    tags: article.tags,
                })),
                page: pageNum,
                maxPage: Math.ceil(articles.length / PAGE_SIZE) - 1,
                allTags: allTags,
                currentTag: ''
            };
        },
    }));
}

/**
 * 为标签页创建路由配置
 * @returns {Array} 路由配置数组
 */
function createTagRoutes() {
    const tagRoutes = [];

    // 为每个标签创建路由及其分页
    allTags.forEach(tag => {
        const filteredArticles = articles.filter(article => article.tags && article.tags.includes(tag));
        const tagPages = calculateTagPageIndices(tag, PAGE_SIZE);

        // 标签分页路由
        const tagPageRoutes = tagPages.map(pageNum => ({
            path: `/tag/${encodeURIComponent(tag)}/page/${pageNum}`,
            component: ArticleList,
            name: `tag-${tag}-page-${pageNum}`,
            props: () => {
                // 分页处理
                const pageArticles = filteredArticles.slice(pageNum * PAGE_SIZE, (pageNum + 1) * PAGE_SIZE);

                return {
                    frontmatters: pageArticles.map(article => ({
                        id: article.id,
                        title: article.title,
                        date: article.date,
                        excerpt: article.excerpt,
                        image: article.image,
                        tags: article.tags,
                    })),
                    page: pageNum,
                    maxPage: Math.ceil(filteredArticles.length / PAGE_SIZE) - 1,
                    allTags: allTags,
                    currentTag: tag
                };
            }
        }));

        // 标签默认重定向（至第一页）
        const tagRedirectRoute = {
            path: `/tag/${encodeURIComponent(tag)}`,
            redirect: `/tag/${encodeURIComponent(tag)}/page/0`
        };

        tagRoutes.push(...tagPageRoutes, tagRedirectRoute);
    });

    return tagRoutes;
}

/**
 * 为文章详情页创建路由配置
 * @returns {Array} 路由配置数组
 */
function createArticleDetailRoutes() {
    return articles.map(article => ({
        path: `/article/${article.id}`,
        component: PostDetail,
        name: `Article-${article.id}`,
        props: {
            article: {
                ...article,
                prevId: article.prevId,
                nextId: article.nextId
            }
        }
    }));
}

// 导出路由配置
export const routes = [
    {
        path: '/',
        component: Home,
        // 将标签列表和文章数据传递给Home组件
        props: {
            allTags,
            articles
        },
        children: [
            // 主列表路由
            ...createArticleListRoutes(),

            // 标签路由
            ...createTagRoutes(),

            // 文章详情路由
            ...createArticleDetailRoutes(),

            // 默认重定向到第一页
            {
                path: '',
                redirect: '/list/0'
            }
        ],
    }
];
