/**
 * 文件大小工具函数
 * 提供文件大小的转换和格式化功能
 */

/**
 * 文件大小单位
 */
export const FileSizeUnit = {
  B: "B",
  KB: "KB",
  MB: "MB",
  GB: "GB",
  TB: "TB",
  PB: "PB",
} as const;

export type FileSizeUnit = (typeof FileSizeUnit)[keyof typeof FileSizeUnit];

/**
 * 格式化数字，保留指定的小数位数
 */
function formatNumber(num: number, decimals: number): string {
  // 如果是整数，不显示小数点
  if (Number.isInteger(num)) {
    return num.toString();
  }

  // 保留指定小数位数
  return num.toFixed(decimals).replace(/\.?0+$/, "");
}

/**
 * 将字节数转换为指定单位
 */
function convertToUnit(bytes: number, unit: FileSizeUnit, decimals: number = 2): string {
  if (bytes < 0) {
    return "0 " + unit;
  }

  let value: number;

  switch (unit) {
    case FileSizeUnit.B:
      value = bytes;
      break;
    case FileSizeUnit.KB:
      value = bytes / 1024 ** 1;
      break;
    case FileSizeUnit.MB:
      value = bytes / 1024 ** 2;
      break;
    case FileSizeUnit.GB:
      value = bytes / 1024 ** 3;
      break;
    case FileSizeUnit.TB:
      value = bytes / 1024 ** 4;
      break;
    case FileSizeUnit.PB:
      value = bytes / 1024 ** 5;
      break;
    default:
      value = bytes;
  }

  return `${formatNumber(value, decimals)} ${unit}`;
}

/**
 * 将人类可读的文件大小转换为字节数
 * @param sizeWithUnit 带单位的文件大小字符串，例如 "1.5 MB" 或 "2048 KB"
 * @returns 字节数
 */
export function parseFileSize(sizeWithUnit: string): number {
  if (!sizeWithUnit || typeof sizeWithUnit !== "string") {
    return 0;
  }

  // 正则表达式匹配数字和单位
  const regex = /^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB|TB|PB)$/i;
  const match = sizeWithUnit.trim().match(regex);

  if (!match) {
    return 0;
  }

  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();

  // 根据单位计算字节数
  switch (unit) {
    case FileSizeUnit.B:
      return value;
    case FileSizeUnit.KB:
      return value * 1024 ** 1;
    case FileSizeUnit.MB:
      return value * 1024 ** 2;
    case FileSizeUnit.GB:
      return value * 1024 ** 3;
    case FileSizeUnit.TB:
      return value * 1024 ** 4;
    case FileSizeUnit.PB:
      return value * 1024 ** 5;
    default:
      return 0;
  }
}

/**
 * 将字节数转换为人类可读的格式
 * @param bytes 字节数
 * @param decimals 小数点位数，默认为 2
 * @param unit 单位，默认为自动选择
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number, decimals: number = 2, unit?: FileSizeUnit): string {
  // 处理负数情况
  if (bytes < 0) {
    return "0 B";
  }

  // 如果指定了单位，则直接转换
  if (unit) {
    return convertToUnit(bytes, unit, decimals);
  }

  // 自动选择合适的单位
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const unitIndex = Math.floor(Math.log(bytes) / Math.log(1024));

  // 确保不会超出单位范围
  const actualUnitIndex = Math.min(unitIndex, units.length - 1);
  const unitName = units[actualUnitIndex];

  // 计算对应的数值
  const value = bytes / 1024 ** actualUnitIndex;

  // 格式化数值
  return `${formatNumber(value, decimals)} ${unitName}`;
}

/**
 * 比较两个文件大小
 * @param size1 第一个文件大小（字节或带单位的字符串）
 * @param size2 第二个文件大小（字节或带单位的字符串）
 * @returns 比较结果：1 表示 size1 > size2，0 表示相等，-1 表示 size1 < size2
 */
export function compareFileSize(size1: number | string, size2: number | string): number {
  const bytes1 = typeof size1 === "string" ? parseFileSize(size1) : size1;
  const bytes2 = typeof size2 === "string" ? parseFileSize(size2) : size2;

  if (bytes1 > bytes2) return 1;
  if (bytes1 < bytes2) return -1;
  return 0;
}

/**
 * 计算文件大小的总和
 * @param sizes 文件大小数组（字节或带单位的字符串）
 * @returns 总和（字节）
 */
export function sumFileSizes(sizes: (number | string)[]): number {
  return sizes.reduce<number>((total, size) => {
    const bytes: number = typeof size === "string" ? parseFileSize(size) : Number(size);
    return total + bytes;
  }, 0);
}
