/**
 * DOM 操作相关工具函数
 */

/**
 * 检查元素是否可滚动
 * @param {HTMLElement} element - 要检查的 DOM 元素
 * @returns {boolean} - 元素是否可滚动
 */
export function isScrollable(element) {
  const style = window.getComputedStyle(element);
  const overflowY = style.getPropertyValue('overflow-y');
  return overflowY === 'auto' || overflowY === 'scroll' ||
         (element.scrollHeight > element.clientHeight && overflowY !== 'hidden');
}

/**
 * 寻找元素的滚动容器
 * @param {HTMLElement} element - 起始元素
 * @returns {HTMLElement} - 可滚动的容器或 window
 */
export function findScrollContainer(element) {
  let parent = element.parentElement;

  // 向上查找第一个可滚动的容器
  while (parent) {
    if (isScrollable(parent)) {
      return parent;
    }
    parent = parent.parentElement;
  }

  // 如果没有可滚动的容器，则使用 window
  return document.documentElement || document.body;
}

/**
 * 滚动到指定元素，考虑页面头部偏移
 * @param {string} id - 元素的ID
 * @param {number} offset - 额外的偏移量（如导航栏高度）
 */
export function scrollToElement(id, offset = 0) {
  const element = document.getElementById(id);
  if (!element) return;

  // 寻找包含文章内容的滚动容器
  const scrollContainer = findScrollContainer(element);

  // 计算目标位置
  const elementPosition = element.getBoundingClientRect().top;
  const containerPosition = scrollContainer === (document.documentElement || document.body)
    ? 0
    : scrollContainer.getBoundingClientRect().top;

  // 计算滚动位置（相对于容器）
  const scrollPosition = elementPosition - containerPosition - offset;

  // 执行滚动
  if (scrollContainer === (document.documentElement || document.body)) {
    window.scrollBy({ top: scrollPosition, behavior: 'smooth' });
  } else {
    scrollContainer.scrollBy({ top: scrollPosition, behavior: 'smooth' });
  }
}

/**
 * 获取当前页面滚动位置的活动标题
 * @param {Array} headingElements - 所有标题元素数组
 * @param {number} offset - 顶部偏移量（如导航栏高度）
 * @returns {HTMLElement|null} - 当前活动的标题元素
 */
export function getCurrentActiveHeading(headingElements, offset = 50) {
  if (!headingElements || headingElements.length === 0) return null;

  const scrollPosition = window.scrollY + offset;

  // 找到第一个位置在滚动位置之上的标题
  for (let i = headingElements.length - 1; i >= 0; i--) {
    const headingTop = headingElements[i].getBoundingClientRect().top + window.scrollY;
    if (headingTop <= scrollPosition) {
      return headingElements[i];
    }
  }

  // 如果所有标题都在视窗下方，返回第一个标题
  return headingElements[0];
}
