/**
 * 日期处理相关工具函数
 */

/**
 * 格式化日期为易读形式
 * @param {string|Date} date - 日期字符串或Date对象
 * @param {string} locale - 地区设置，默认为中文
 * @returns {string} - 格式化后的日期字符串
 */
export function formatDate(date, locale = 'zh-CN') {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  // 检查日期是否有效
  if (isNaN(dateObj.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(dateObj);
}

/**
 * 获取相对时间（如：3天前，1小时前）
 * @param {string|Date} date - 日期字符串或Date对象
 * @param {string} locale - 地区设置，默认为中文
 * @returns {string} - 相对时间字符串
 */
export function getRelativeTime(date, locale = 'zh-CN') {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  // 检查日期是否有效
  if (isNaN(dateObj.getTime())) {
    return '';
  }

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const now = new Date();
  const diffInSeconds = Math.floor((now - dateObj) / 1000);

  // 转换为合适的时间单位
  if (diffInSeconds < 60) {
    return rtf.format(-diffInSeconds, 'second');
  } else if (diffInSeconds < 3600) {
    return rtf.format(-Math.floor(diffInSeconds / 60), 'minute');
  } else if (diffInSeconds < 86400) {
    return rtf.format(-Math.floor(diffInSeconds / 3600), 'hour');
  } else if (diffInSeconds < 2592000) {
    return rtf.format(-Math.floor(diffInSeconds / 86400), 'day');
  } else if (diffInSeconds < 31536000) {
    return rtf.format(-Math.floor(diffInSeconds / 2592000), 'month');
  } else {
    return rtf.format(-Math.floor(diffInSeconds / 31536000), 'year');
  }
}

/**
 * 解析文章文件名中的日期
 * @param {string} filename - 文件名，格式如 "2023-01-01-article-title.md"
 * @returns {string|null} - ISO格式的日期字符串，如果没有找到日期则返回null
 */
export function extractDateFromFilename(filename) {
  // 匹配常见的日期格式，如 "2023-01-01-" 或 "20230101-"
  const datePattern = /^(\d{4}-\d{2}-\d{2})-|^(\d{8})-/;
  const match = filename.match(datePattern);

  if (match) {
    const dateStr = match[1] || match[2];
    // 如果是紧凑格式 (YYYYMMDD)，转换为标准格式 (YYYY-MM-DD)
    if (match[2]) {
      const year = dateStr.substring(0, 4);
      const month = dateStr.substring(4, 6);
      const day = dateStr.substring(6, 8);
      return `${year}-${month}-${day}`;
    }
    return dateStr;
  }

  return null;
}
