/**
 * Kubernetes 工具函数
 */

/**
 * 格式化数字
 */
function formatNumber(num: number): string {
  // 如果是整数，不显示小数点
  if (Number.isInteger(num)) {
    return num.toString();
  }

  // 保留两位小数
  return num.toFixed(2).replace(/\.?0+$/, "");
}

/**
 * 格式化文件大小
 */
function formatFileSize(bytes: number): string {
  // 处理负数情况
  if (bytes < 0) {
    return "0 B";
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
  return `${formatNumber(value)} ${unitName}`;
}

/**
 * 格式化 Kubernetes 内存容量
 * @param memoryCapacity Kubernetes 内存容量字符串，如 "16350156Ki"
 * @returns 格式化后的内存容量字符串
 */
export function formatK8sMemory(memoryCapacity: string): string {
  if (!memoryCapacity) {
    return "0 B";
  }

  // 处理 Kubernetes 内存格式 (如 "16350156Ki")
  const k8sRegex = /^(\d+)([A-Za-z]+)$/;
  const match = memoryCapacity.match(k8sRegex);

  if (match) {
    const value = parseInt(match[1], 10);
    const unit = match[2].toUpperCase();

    // 如果是 Ki (kibibytes)，转换为 bytes
    if (unit === "KI") {
      return formatFileSize(value * 1024);
    }
    // 如果是 Mi (mebibytes)，转换为 bytes
    else if (unit === "MI") {
      return formatFileSize(value * 1024 ** 2);
    }
    // 如果是 Gi (gibibytes)，转换为 bytes
    else if (unit === "GI") {
      return formatFileSize(value * 1024 ** 3);
    }
    // 如果是 Ti (tebibytes)，转换为 bytes
    else if (unit === "TI") {
      return formatFileSize(value * 1024 ** 4);
    }
    // 如果是 Pi (pebibytes)，转换为 bytes
    else if (unit === "PI") {
      return formatFileSize(value * 1024 ** 5);
    }
  }

  // 如果无法识别格式，回退到原始值
  return memoryCapacity;
}
