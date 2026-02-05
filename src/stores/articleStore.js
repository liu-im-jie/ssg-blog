/**
 * 博客文章状态管理
 */
import { ref, readonly, computed } from 'vue';
import { parseMarkdown, extractTableOfContents, extractExcerpt } from '@/utils/markdown.js';
import { extractDateFromFilename } from '@/utils/date.js';
import { v4 as uuidv4 } from 'uuid';

// 文章集合
const articles = ref([]);
// 文章是否已加载完成
const articlesLoaded = ref(false);

/**
 * 加载博客文章
 * 在SSG构建时只执行一次
 */
export function loadArticles() {
  if (articlesLoaded.value) {
    return readonly(articles.value);
  }

  try {
    // 获取所有markdown文件
    const markdownFiles = import.meta.glob('/src/posts/*.md', { eager: true });

    // 解析每个markdown文件
    const parsedArticles = Object.entries(markdownFiles).map(([path, module]) => {
      // 从路径中提取文件名（不包含扩展名）
      const filename = path.split('/').pop().replace('.md', '');

      // 从文件名或内容中提取日期
      const dateFromFilename = extractDateFromFilename(filename);
      const date = dateFromFilename || new Date().toISOString().split('T')[0];

      // 从路径提取 slug（URL 友好的标识符）
      const slug = filename
        .replace(/^\d{4}-\d{2}-\d{2}-/, '') // 移除日期前缀（如有）
        .toLowerCase()
        .replace(/[^\w\u4e00-\u9fa5]+/g, '-') // 用连字符替换非文字字符
        .replace(/^-+|-+$/g, ''); // 移除开头和结尾的连字符

      // 解析Markdown内容
      const content = parseMarkdown(module.default);

      // 提取标题
      const titleMatch = module.default.match(/^#\s+(.*)/m);
      const title = titleMatch ? titleMatch[1].trim() : filename;

      // 提取摘要
      const excerpt = extractExcerpt(module.default);

      // 提取目录
      const toc = extractTableOfContents(module.default);

      // 提取标签（如果有）
      const tagsMatch = module.default.match(/tags:\s*\[(.*?)\]/);
      const tags = tagsMatch
        ? tagsMatch[1].split(',').map(tag => tag.trim().replace(/['"]/g, ''))
        : [];

      // 提取封面图片（如有）
      const imageMatch = module.default.match(/!\[(.*?)\]\((.*?)\)/);
      const image = imageMatch ? imageMatch[2] : null;

      // 生成唯一ID
      const id = uuidv4();

      return {
        id,
        path,
        title,
        slug,
        content,
        excerpt,
        date,
        tags,
        image,
        toc
      };
    });

    // 按日期降序排序（最新的文章排在前面）
    parsedArticles.sort((a, b) => new Date(b.date) - new Date(a.date));

    articles.value = parsedArticles;
    articlesLoaded.value = true;

    return readonly(articles.value);
  } catch (error) {
    console.error('Failed to load articles:', error);
    return [];
  }
}

/**
 * 获取所有已加载的文章
 */
export function getArticles() {
  if (!articlesLoaded.value) {
    return loadArticles();
  }
  return readonly(articles.value);
}

/**
 * 根据 slug 查找文章
 * @param {string} slug - 文章的slug
 * @returns {Object|null} - 找到的文章对象或null
 */
export function getArticleBySlug(slug) {
  const allArticles = articlesLoaded.value ? articles.value : loadArticles();
  return allArticles.find(article => article.slug === slug) || null;
}

/**
 * 获取所有标签及其对应的文章数量
 * @returns {Array} - 标签数组，每个元素包含标签名和文章数量
 */
export function getAllTags() {
  const allArticles = articlesLoaded.value ? articles.value : loadArticles();

  // 创建标签映射
  const tagsMap = new Map();

  allArticles.forEach(article => {
    if (article.tags && article.tags.length > 0) {
      article.tags.forEach(tag => {
        if (tagsMap.has(tag)) {
          tagsMap.set(tag, tagsMap.get(tag) + 1);
        } else {
          tagsMap.set(tag, 1);
        }
      });
    }
  });

  // 将映射转换为数组并排序
  return Array.from(tagsMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * 按标签筛选文章
 * @param {string} tag - 标签名称
 * @returns {Array} - 包含指定标签的文章数组
 */
export function getArticlesByTag(tag) {
  const allArticles = articlesLoaded.value ? articles.value : loadArticles();
  return allArticles.filter(article => article.tags && article.tags.includes(tag));
}

/**
 * 获取相关文章（基于相同标签）
 * @param {string} currentArticleSlug - 当前文章的 slug
 * @param {number} limit - 返回的最大相关文章数量
 * @returns {Array} - 相关文章数组
 */
export function getRelatedArticles(currentArticleSlug, limit = 5) {
  const allArticles = articlesLoaded.value ? articles.value : loadArticles();
  const currentArticle = getArticleBySlug(currentArticleSlug);

  if (!currentArticle || !currentArticle.tags || currentArticle.tags.length === 0) {
    return [];
  }

  // 查找包含相同标签的其他文章
  const relatedArticles = allArticles
    .filter(article =>
      article.slug !== currentArticleSlug && // 不包括当前文章
      article.tags &&
      article.tags.some(tag => currentArticle.tags.includes(tag))
    )
    .sort((a, b) => {
      // 计算共享标签数量
      const aSharedTags = a.tags.filter(tag => currentArticle.tags.includes(tag)).length;
      const bSharedTags = b.tags.filter(tag => currentArticle.tags.includes(tag)).length;

      // 首先按共享标签数量排序，然后按日期排序
      return bSharedTags !== aSharedTags
        ? bSharedTags - aSharedTags
        : new Date(b.date) - new Date(a.date);
    })
    .slice(0, limit);

  return relatedArticles;
}
