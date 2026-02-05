/**
 * Markdown 解析工具
 */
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

/**
 * 注册并配置代码高亮语言
 */
function registerLanguages() {
    // 注册所有需要的语言
    const languages = {
        java, javascript, typescript, python, css, json, bash, yaml, xml
    };

    Object.entries(languages).forEach(([name, language]) => {
        hljs.registerLanguage(name, language);
    });
}

// 初始化注册语言
registerLanguages();

/**
 * 创建并配置Marked解析器实例
 */
export const markdownParser = new Marked(
    markedHighlight({
        langPrefix: 'hljs language-',
        highlight(code, lang) {
            const language = hljs.getLanguage(lang) ? lang : 'plaintext';
            return hljs.highlight(code, {language}).value;
        }
    })
);

/**
 * 解析Markdown内容为HTML
 *
 * @param {string} markdownContent - 原始Markdown内容
 * @returns {string} 解析后的HTML
 */
export function parseMarkdown(markdownContent) {
    if (!markdownContent) return '';
    return markdownParser.parse(markdownContent);
}

/**
 * 从Markdown内容中提取标题并生成目录
 *
 * @param {string} markdownContent - Markdown内容
 * @returns {Array} 包含标题文本、ID和层级的目录数组
 */
export function extractTableOfContents(markdownContent) {
    if (!markdownContent) return [];

    const toc = [];
    const headingPattern = /^(#{1,6})\s+(.+)$/gm;
    let match;

    while ((match = headingPattern.exec(markdownContent)) !== null) {
        const level = match[1].length; // 标题级别（#的数量）
        const text = match[2].trim();
        // 生成标题ID（用于锚点链接）
        const id = text
            .toLowerCase()
            .replace(/\s+/g, '-') // 空格替换为横线
            .replace(/[^\w\-]+/g, '') // 移除非单词字符
            .replace(/\-\-+/g, '-') // 多个横线替换为单个
            .replace(/^-+|-+$/g, ''); // 移除开头和结尾的横线

        toc.push({ level, text, id });
    }

    return toc;
}

/**
 * 从Markdown内容中提取摘要
 *
 * @param {string} markdownContent - Markdown内容
 * @param {number} maxLength - 最大长度，默认200个字符
 * @returns {string} 提取的摘要文本
 */
export function extractExcerpt(markdownContent, maxLength = 200) {
    if (!markdownContent) return '';

    // 移除Markdown标记
    let plainText = markdownContent
        .replace(/#+\s+.*?\n/g, '') // 移除标题
        .replace(/!\[.*?\]\(.*?\)/g, '') // 移除图片
        .replace(/\[.*?\]\(.*?\)/g, '$1') // 将链接替换为链接文本
        .replace(/`{1,3}.*?`{1,3}/g, '') // 移除代码
        .replace(/```[\s\S]*?```/g, '') // 移除代码块
        .replace(/\*\*(.*?)\*\*/g, '$1') // 移除加粗
        .replace(/\*(.*?)\*/g, '$1') // 移除斜体
        .replace(/\n+/g, ' ') // 替换换行为空格
        .trim();

    // 截取指定长度
    if (plainText.length > maxLength) {
        plainText = plainText.substring(0, maxLength) + '...';
    }

    return plainText;
}
