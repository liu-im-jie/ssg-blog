/**
 * 博客应用的类型定义
 */

/**
 * 文章数据结构接口
 * @interface Article
 */
export interface Article {
  /** 唯一标识符 */
  id: string;
  /** 文章标题 */
  title: string;
  /** URL友好的唯一标识符 */
  slug: string;
  /** 解析后的HTML内容 */
  content: string;
  /** 文章摘要 */
  excerpt: string;
  /** 发布日期 (YYYY-MM-DD) */
  date: string;
  /** 原始Markdown文件路径 */
  path: string;
  /** 标签列表 */
  tags?: string[];
  /** 封面图片URL */
  image?: string;
  /** 文章目录 */
  toc?: TableOfContentsItem[];
  /** 作者标识符 */
  author?: string;
}

/**
 * 目录项接口
 * @interface TableOfContentsItem
 */
export interface TableOfContentsItem {
  /** 标题文本 */
  text: string;
  /** 标题ID（用于锚点链接） */
  id: string;
  /** 标题级别（1-6） */
  level: number;
}

/**
 * 作者信息接口
 * @interface Author
 */
export interface Author {
  /** 唯一标识符 */
  id: string;
  /** 作者名称 */
  name: string;
  /** 作者头衔/职位 */
  title?: string;
  /** 作者简介 */
  bio?: string;
  /** 头像图片URL */
  avatar?: string;
  /** 社交媒体账号 */
  social?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
}

/**
 * 博客配置接口
 * @interface BlogConfig
 */
export interface BlogConfig {
  /** 网站标题 */
  title: string;
  /** 网站副标题 */
  subtitle?: string;
  /** 网站描述 */
  description?: string;
  /** 每页文章数量 */
  pageSize?: number;
  /** 默认作者信息 */
  author?: Author;
  /** 导航菜单项 */
  navigation?: {
    title: string;
    path: string;
    external?: boolean;
  }[];
  /** 网站底部信息 */
  footer?: {
    copyright?: string;
    links?: {
      text: string;
      url: string;
    }[];
  };
}
