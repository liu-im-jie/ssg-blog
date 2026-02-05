import {Marked} from 'marked';
import {markedHighlight} from "marked-highlight";
import hljs from 'highlight.js';
// 按需导入语言，减少bundle体积
import java from 'highlight.js/lib/languages/java';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import yaml from 'highlight.js/lib/languages/yaml';
import xml from 'highlight.js/lib/languages/xml';

// 注册所有需要的语言
const languages = {
    java, javascript, typescript, python, css, json, bash, yaml, xml
};
Object.entries(languages).forEach(([name, language]) => {
    hljs.registerLanguage(name, language);
});

// 配置Marked解析器
const marked = new Marked(
    markedHighlight({
        langPrefix: 'hljs language-',
        highlight(code, lang) {
            const language = hljs.getLanguage(lang) ? lang : 'plaintext';
            return hljs.highlight(code, {language}).value;
        }
    })
);
marked.use({
    async: false,
    breaks: true, // 将\n转换为<br>
    // gfm: true,    // 启用GitHub风格的Markdown
});

/**
 * 加载所有文章并处理
 * @returns {Array} 处理后的文章列表
 */
export function loadArticles() {
    // 使用 "raw" 方式导入文件
    const markdownFiles = import.meta.glob('../posts/*.md', {
        as: 'raw',
        eager: true
    });

    // 处理所有Markdown文件
    let index = 0;
    let articles = Object.entries(markdownFiles)
        .map(([filePath, markdownContent]) => {
            const fileName = filePath.split('/').pop().replace('.md', '');

            try {
                // 解析 frontmatter 和内容
                const {data: frontmatter, content} = parseFrontmatter(markdownContent);

                // 生成摘要（如果没有提供）
                const excerpt = frontmatter.excerpt || generateExcerpt(content);

                // 提取文章的标题结构，生成目录
                const toc = extractTableOfContents(content);

                // 转换 Markdown 为 HTML，并为标题添加ID以便锚点定位
                const htmlContent = markdownToHtml(content, true);

                return {
                    id: index++,
                    title: frontmatter.title || fileName,
                    date: frontmatter.date ? new Date(frontmatter.date) : new Date(),
                    excerpt: excerpt,
                    image: frontmatter.image || '',
                    tags: frontmatter.tags || [],
                    content: htmlContent,
                    toc: toc, // 添加目录数据
                };
            } catch (error) {
                console.error(`Error processing ${fileName}:`, error);
                return null;
            }
        })
        .filter(Boolean)
        .sort((a, b) => b.date - a.date); // 按日期降序排列

    // 增加 prevId/nextId 字段用于文章导航
    articles = articles.map((article, idx, arr) => {
        return {
            ...article,
            prevId: idx < arr.length - 1 ? arr[idx + 1].id : false,
            nextId: idx > 0 ? arr[idx - 1].id : false,
        };
    });

    return articles;
}

/**
 * 提取文章的标题结构，生成目录
 * @param {string} content - Markdown内容
 * @returns {Array} - 目录项数组
 */
function extractTableOfContents(content) {
    // 先将代码块内容临时替换，防止误识别代码块中的注释为标题
    const codeBlocks = [];
    let contentWithoutCode = content.replace(/```[\s\S]*?```/g, (match) => {
        const placeholder = `__CODE_BLOCK_${codeBlocks.length}__`;
        codeBlocks.push(match);
        return placeholder;
    });

    // 匹配所有的标题（h1-h6），确保是在行首
    const headerRegex = /^(#{1,6})\s+(.+)$/gm;
    const toc = [];
    let match;

    while ((match = headerRegex.exec(contentWithoutCode)) !== null) {
        // 标题级别（h1-h6）
        const level = match[1].length;
        // 标题文本
        let text = match[2].trim();

        // 移除可能的内联Markdown标记
        text = text
            .replace(/\*\*(.*?)\*\*/g, '$1') // 移除加粗
            .replace(/\*(.*?)\*/g, '$1')     // 移除斜体
            .replace(/`(.*?)`/g, '$1')       // 移除代码块
            .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // 移除链接，保留链接文本

        // 生成用于ID的可靠字符串
        const id = text
            .toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]/g, '');

        // 添加到目录
        toc.push({
            level,
            text,
            id
        });
    }

    return toc;
}

/**
 * 解析Markdown文件中的前端元数据
 * @param {string} markdown - Markdown内容
 * @returns {{data: Object, content: string}}
 */
function parseFrontmatter(markdown) {
    // 标准的前端元数据解析器
    const regex = /^\s*---\s*\n([\s\S]+?)\n---\s*\n?([\s\S]*)/;
    const match = markdown.match(regex);

    if (!match) return {data: {}, content: markdown};

    const yamlContent = match[1];
    const content = match[2];

    // 解析YAML内容
    const data = {};
    const lines = yamlContent.split('\n');
    let currentKey = '';
    let inArrayMode = false;

    for (const line of lines) {
        // 跳过空行
        if (!line.trim()) continue;

        // 检查是否是主键值对
        const keyValueMatch = line.match(/^(\w+):\s*(.*)/);
        if (keyValueMatch) {
            currentKey = keyValueMatch[1].trim();
            const value = keyValueMatch[2].trim();

            // 如果值不为空，直接设置
            if (value) {
                data[currentKey] = value.replace(/^["'](.*)["']$/, '$1');
            } else {
                // 空值，可能是数组的开始
                data[currentKey] = [];
                inArrayMode = true;
            }
            continue;
        }

        // 处理数组元素
        const arrayItemMatch = line.match(/^\s*-\s+(.*)/);
        if (arrayItemMatch && currentKey) {
            const value = arrayItemMatch[1].trim();
            if (!Array.isArray(data[currentKey])) {
                data[currentKey] = [];
            }
            data[currentKey].push(value.replace(/^["'](.*)["']$/, '$1'));
            continue;
        }

        // 处理多行值
        const indentedLine = line.match(/^\s+(.*)/);
        if (indentedLine && currentKey && !inArrayMode) {
            const value = indentedLine[1];
            if (typeof data[currentKey] === 'string') {
                data[currentKey] += '\n' + value;
            } else {
                data[currentKey] = value;
            }
        }
    }

    return {data, content};
}

/**
 * 将Markdown转换为HTML
 * @param {string} content - Markdown内容
 * @param {boolean} addHeaderIds - 是否为标题添加ID
 * @returns {string} - HTML字符串
 */
function markdownToHtml(content, addHeaderIds = false) {
    // 如果需要为标题添加ID，但不想使用自定义渲染器方式
    if (addHeaderIds) {
        try {
            // 先获取普通HTML
            let html = marked.parse(content);

            // 然后手动给h1-h6标签添加ID属性
            const headerRegex = /^(#{1,6})\s+(.+)$/gm;
            let match;
            const headers = [];

            // 提取所有标题和对应级别
            while ((match = headerRegex.exec(content)) !== null) {
                const level = match[1].length; // h1-h6
                const text = match[2].trim();

                // 处理文本，去除Markdown格式
                const cleanText = text
                    .replace(/\*\*(.*?)\*\*/g, '$1') // 移除加粗
                    .replace(/\*(.*?)\*/g, '$1')     // 移除斜体
                    .replace(/`(.*?)`/g, '$1')       // 移除代码块
                    .replace(/\[(.*?)\]\(.*?\)/g, '$1'); // 移除链接，只保留文本

                // 生成ID
                const id = cleanText
                    .toLowerCase()
                    .replace(/\s+/g, '-')
                    .replace(/[^\w\-]/g, '');

                headers.push({ text, id, level });
            }

            // 在HTML中查找并替换标题
            for (const header of headers) {
                // 创建一个正则表达式来查找对应的HTML标题标签
                const tagName = `h${header.level}`;
                const findHeader = new RegExp(`<${tagName}>(${escapeRegExp(header.text)})</${tagName}>`, 'g');

                // 替换为带ID的版本
                html = html.replace(findHeader, `<${tagName} id="${header.id}">${header.text}</${tagName}>`);
            }

            return html;
        } catch (error) {
            console.error("Error adding header IDs:", error);
            // 出错时回退到普通渲染
            return marked.parse(content);
        }
    }

    return marked.parse(content);
}

/**
 * 转义正则表达式中的特殊字符
 * @param {string} string - 需要转义的字符串
 * @returns {string} - 转义后的字符串
 */
function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 从文章内容生成摘要
 * @param {string} content - 文章内容
 * @param {number} maxLength - 最大长度
 * @returns {string} - 生成的摘要
 */
function generateExcerpt(content, maxLength = 150) {
    // 清除Markdown标记
    let plainText = content
        .replace(/!\[.*?\]\(.*?\)/g, '') // 移除图片
        .replace(/\[.*?\]\(.*?\)/g, '$1') // 替换链接为链接文本
        .replace(/#{1,6}\s+/g, '') // 移除标题标记
        .replace(/```[\s\S]*?```/g, '') // 移除代码块
        .replace(/`.*?`/g, '') // 移除行内代码
        .replace(/\*\*|__/g, '') // 移除加粗标记
        .replace(/\*|_/g, '') // 移除斜体标记
        .replace(/- /g, '') // 移除列表标记
        .replace(/\n+/g, ' ') // 替换多个换行为空格
        .trim();

    // 截断到指定长度
    if (plainText.length > maxLength) {
        plainText = plainText.substring(0, maxLength).trim() + '...';
    }

    return plainText;
}
