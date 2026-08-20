/**
 * 数字格式化工具函数
 * 提供统一的数字格式化功能
 */

/**
 * 格式化数字，保留指定的小数位数
 * @param num 要格式化的数字
 * @param decimals 小数点位数，默认为 2
 * @returns 格式化后的字符串
 * @example
 * formatNumber(1234.567, 2) // "1234.57"
 * formatNumber(1234.5, 2) // "1234.50"
 * formatNumber(1234, 2) // "1234"
 */
export function formatNumber(num: number | null | undefined, decimals: number = 2): string {
  if (num === null || num === undefined || Number.isNaN(num)) {
    return "0";
  }

  // 如果是整数，不显示小数点
  if (Number.isInteger(num)) {
    return num.toString();
  }

  // 保留指定小数位数，并移除末尾的0
  return num.toFixed(decimals).replace(/\.?0+$/, "");
}

/**
 * 四舍五入
 */
export function round(num: number, decimals = 2) {
  return typeof num !== "number" || Number.isNaN(num) ? 0 : Number(Math.round(Number(num + "e" + decimals)) + "e-" + decimals);
}

/**
 * 格式化百分比
 * @param num 要格式化的数字（0-100之间的值）
 * @param decimals 小数点位数，默认为 2
 * @returns 格式化后的百分比字符串
 * @example
 * formatPercent(12.345, 2) // "12.35%"
 * formatPercent(12.3, 2) // "12.30%"
 */
export function formatPercent(num: number | null | undefined, decimals: number = 2): string {
  const formatted = formatNumber(num, decimals);
  return `${formatted}%`;
}

/**
 * 格式化整数，添加千分位分隔符
 * @param num 要格式化的数字
 * @returns 格式化后的字符串
 * @example
 * formatInteger(1234567) // "1,234,567"
 * formatInteger(1234) // "1,234"
 */
export function formatInteger(num: number | null | undefined): string {
  if (num === null || num === undefined || Number.isNaN(num)) {
    return "0";
  }
  return Math.round(num).toLocaleString();
}

/**
 * 格式化数字，添加千分位分隔符，保留指定小数位
 * @param num 要格式化的数字
 * @param decimals 小数点位数，默认为 2
 * @returns 格式化后的字符串
 * @example
 * formatNumberWithCommas(1234567.89, 2) // "1,234,567.89"
 * formatNumberWithCommas(1234.5, 2) // "1,234.5"
 */
export function formatNumberWithCommas(num: number | null | undefined, decimals: number = 2): string {
  if (num === null || num === undefined || Number.isNaN(num)) {
    return "0";
  }

  // 如果是整数，直接格式化
  if (Number.isInteger(num)) {
    return num.toLocaleString();
  }

  // 先格式化小数位，再添加千分位
  const fixed = num.toFixed(decimals).replace(/\.?0+$/, "");
  const parts = fixed.split(".");
  parts[0] = parseInt(parts[0], 10).toLocaleString();
  return parts.join(".");
}

/**
 * 格式化带单位的数字
 * @param num 要格式化的数字
 * @param unit 单位（如 "ms", "秒", "次" 等）
 * @param decimals 小数点位数，默认为 2
 * @returns 格式化后的字符串
 * @example
 * formatWithUnit(1234.56, "ms", 2) // "1234.56ms"
 * formatWithUnit(1234.5, "秒", 1) // "1234.5秒"
 */
export function formatWithUnit(num: number | null | undefined, unit: string, decimals: number = 2): string {
  const formatted = formatNumber(num, decimals);
  return `${formatted}${unit}`;
}

/**
 * 格式化带单位的数字（带空格）
 * @param num 要格式化的数字
 * @param unit 单位（如 "ms", "秒", "次" 等）
 * @param decimals 小数点位数，默认为 2
 * @returns 格式化后的字符串
 * @example
 * formatWithUnitSpace(1234.56, "ms", 2) // "1234.56 ms"
 * formatWithUnitSpace(1234.5, "秒", 1) // "1234.5 秒"
 */
export function formatWithUnitSpace(num: number | null | undefined, unit: string, decimals: number = 2): string {
  const formatted = formatNumber(num, decimals);
  return `${formatted} ${unit}`;
}
