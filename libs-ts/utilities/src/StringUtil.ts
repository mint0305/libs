/**
 * 字符串工具类
 * 提供字符串相关的工具方法
 */

/**
 * 将字符串的首字母大写
 */
export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * 去除字符串开头的指定前缀
 */
export function trimStart(str: string, prefix: string): string {
  if (!str) return str;
  return str.startsWith(prefix) ? str.slice(prefix.length) : str;
}

/**
 * 去除字符串结尾的指定后缀
 */
export function trimEnd(str: string, suffix: string): string {
  if (!str) return str;
  return str.endsWith(suffix) ? str.slice(0, -suffix.length) : str;
}

/**
 * 去除字符串首尾的空格
 */
export function trim(str: string): string {
  if (!str) return str;
  return trimStart(trimEnd(str, " "), " ");
}
