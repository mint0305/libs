/**
 * 数组工具类
 * 提供数组相关的工具方法
 */

/**
 * 向数组末尾添加元素
 * @param array 原始数组
 * @param elements 要添加的元素
 * @returns 新数组（不修改原数组）
 */
export function append<T>(array: T[], ...elements: T[]): T[] {
  return [...array, ...elements];
}

/**
 * 向数组开头添加元素
 * @param array 原始数组
 * @param elements 要添加的元素
 * @returns 新数组（不修改原数组）
 */
export function prepend<T>(array: T[], ...elements: T[]): T[] {
  return [...elements, ...array];
}
