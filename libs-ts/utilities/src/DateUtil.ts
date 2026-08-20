/**
 * 日期工具函数
 * 提供常用的日期处理方法
 */

/**
 * 格式化日期
 * @param date 日期对象
 * @param format 格式化字符串
 * @returns 格式化后的日期字符串
 */
export function format(date: Date | string | number | null | undefined, format: string = "YYYY-MM-DD HH:mm:ss"): string {
  // 处理无效输入
  if (date === null || date === undefined) {
    return "";
  }

  // 尝试创建日期对象
  let d: Date;
  if (date instanceof Date) {
    d = date;
  } else if (typeof date === "string" || typeof date === "number") {
    d = new Date(date);
  } else {
    return "";
  }

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) {
    return "";
  }

  // 定义格式化映射
  const formatMap: Record<string, () => string> = {
    YYYY: () => d.getFullYear().toString(),
    MM: () => String(d.getMonth() + 1).padStart(2, "0"),
    DD: () => String(d.getDate()).padStart(2, "0"),
    HH: () => String(d.getHours()).padStart(2, "0"),
    mm: () => String(d.getMinutes()).padStart(2, "0"),
    ss: () => String(d.getSeconds()).padStart(2, "0"),
    M: () => (d.getMonth() + 1).toString(),
    D: () => d.getDate().toString(),
    H: () => d.getHours().toString(),
    m: () => d.getMinutes().toString(),
    s: () => d.getSeconds().toString(),
  };

  // 使用正则表达式替换格式占位符
  let result = format;
  const formatRegex = /YYYY|MM|DD|HH|mm|ss|M|D|H|m|s/g;

  result = result.replace(formatRegex, (match) => {
    return formatMap[match] ? formatMap[match]() : match;
  });

  return result;
}

/**
 * 计算两个日期之间的差异
 * @param startDate 开始日期
 * @param endDate 结束日期
 * @param unit 差异单位 ('days', 'hours', 'minutes', 'seconds')
 * @returns 差异值
 */
export function dateDiff(
  startDate: Date | string | number | null | undefined,
  endDate: Date | string | number | null | undefined,
  unit: "days" | "hours" | "minutes" | "seconds" = "days",
): number {
  if (!startDate || !endDate) return 0;

  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();

  // 检查日期是否有效
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;

  const diff = end - start;

  switch (unit) {
    case "days":
      return Math.floor(diff / (1000 * 60 * 60 * 24));
    case "hours":
      return Math.floor(diff / (1000 * 60 * 60));
    case "minutes":
      return Math.floor(diff / (1000 * 60));
    case "seconds":
      return Math.floor(diff / 1000);
    default:
      return Math.floor(diff / (1000 * 60 * 60 * 24));
  }
}

/**
 * 检查是否为有效日期
 * @param date 日期
 * @returns 如果是有效日期则返回true，否则返回false
 */
export function isValidDate(date: unknown): boolean {
  if (!date) return false;
  return date instanceof Date && !Number.isNaN(date.getTime());
}

/**
 * 添加天数到日期
 * @param date 原始日期
 * @param days 天数
 * @returns 新的日期
 */
export function addDays(date: Date | string | number | null | undefined, days: number): Date {
  if (!date) return new Date();

  const result = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(result.getTime())) return new Date();

  result.setDate(result.getDate() + days);
  return result;
}

/**
 * 添加月份到日期
 * @param date 原始日期
 * @param months 月份数
 * @returns 新的日期
 */
export function addMonths(date: Date | string | number | null | undefined, months: number): Date {
  if (!date) return new Date();

  const result = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(result.getTime())) return new Date();

  result.setMonth(result.getMonth() + months);
  return result;
}

/**
 * 获取日期范围内的所有日期
 * @param startDate 开始日期
 * @param endDate 结束日期
 * @returns 日期数组
 */
export function getDateRange(startDate: Date | string | number | null | undefined, endDate: Date | string | number | null | undefined): Date[] {
  if (!startDate || !endDate) return [];

  const start = new Date(startDate);
  const end = new Date(endDate);

  // 检查日期是否有效
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];

  const dates: Date[] = [];

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    dates.push(new Date(d));
  }

  return dates;
}

/**
 * 判断是否为今天
 * @param date 日期
 * @returns 如果是今天则返回true，否则返回false
 */
export function isToday(date: Date | string | number | null | undefined): boolean {
  if (!date) return false;

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return false;

  const today = new Date();

  return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
}

/**
 * 判断是否为本周
 * @param date 日期
 * @returns 如果是本周则返回true，否则返回false
 */
export function isThisWeek(date: Date | string | number | null | undefined): boolean {
  if (!date) return false;

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return false;

  const now = new Date();

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  return d >= startOfWeek && d <= endOfWeek;
}

/**
 * 获取当前时间戳
 * @returns 当前时间戳
 */
export function getCurrentTimestamp(): number {
  return Date.now();
}

/**
 * 将时间戳转换为日期
 * @param timestamp 时间戳
 * @returns 日期对象
 */
export function timestampToDate(timestamp: number | null | undefined): Date {
  if (timestamp == null) return new Date();
  return new Date(timestamp);
}

/**
 * 获取指定日期的开始时间（00:00:00）
 * @param date 日期
 * @returns 开始时间的日期对象
 */
export function getStartOfDay(date: Date | string | number | null | undefined): Date {
  if (!date) return new Date();

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return new Date();

  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * 获取指定日期的结束时间（23:59:59）
 * @param date 日期
 * @returns 结束时间的日期对象
 */
export function getEndOfDay(date: Date | string | number | null | undefined): Date {
  if (!date) return new Date();

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return new Date();

  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * 比较两个日期的大小
 * @param date1 第一个日期
 * @param date2 第二个日期
 * @returns 1: date1 > date2, 0: date1 = date2, -1: date1 < date2
 */
export function compareDates(date1: Date | string | number | null | undefined, date2: Date | string | number | null | undefined): number {
  if (!date1 && !date2) return 0;
  if (!date1) return -1;
  if (!date2) return 1;

  const d1 = new Date(date1);
  const d2 = new Date(date2);

  // 检查日期是否有效
  if (Number.isNaN(d1.getTime()) && Number.isNaN(d2.getTime())) return 0;
  if (Number.isNaN(d1.getTime())) return -1;
  if (Number.isNaN(d2.getTime())) return 1;

  if (d1 > d2) return 1;
  if (d1 < d2) return -1;
  return 0;
}

/**
 * 获取当前时间
 * @returns 当前时间的 Date 对象
 */
export function now(): Date {
  return new Date();
}

/**
 * 克隆日期对象
 * @param date 日期对象
 * @returns 克隆的日期对象
 */
export function clone(date: Date | string | number | null | undefined): Date {
  if (!date) return new Date();

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return new Date();

  return new Date(d.getTime());
}

/**
 * 从日期中减去指定的时间单位
 * @param date 原始日期
 * @param amount 数量
 * @param unit 时间单位 ('years', 'months', 'days', 'hours', 'minutes', 'seconds')
 * @returns 新的日期对象
 */
export function subtract(
  date: Date | string | number | null | undefined,
  amount: number,
  unit: "years" | "months" | "days" | "hours" | "minutes" | "seconds",
): Date {
  if (!date) return new Date();

  const result = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(result.getTime())) return new Date();

  switch (unit) {
    case "years":
      result.setFullYear(result.getFullYear() - amount);
      break;
    case "months":
      result.setMonth(result.getMonth() - amount);
      break;
    case "days":
      result.setDate(result.getDate() - amount);
      break;
    case "hours":
      result.setHours(result.getHours() - amount);
      break;
    case "minutes":
      result.setMinutes(result.getMinutes() - amount);
      break;
    case "seconds":
      result.setSeconds(result.getSeconds() - amount);
      break;
  }

  return result;
}

/**
 * 向日期中添加指定的时间单位
 * @param date 原始日期
 * @param amount 数量
 * @param unit 时间单位 ('years', 'months', 'days', 'hours', 'minutes', 'seconds')
 * @returns 新的日期对象
 */
export function add(
  date: Date | string | number | null | undefined,
  amount: number,
  unit: "years" | "months" | "days" | "hours" | "minutes" | "seconds",
): Date {
  if (!date) return new Date();

  const result = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(result.getTime())) return new Date();

  switch (unit) {
    case "years":
      result.setFullYear(result.getFullYear() + amount);
      break;
    case "months":
      result.setMonth(result.getMonth() + amount);
      break;
    case "days":
      result.setDate(result.getDate() + amount);
      break;
    case "hours":
      result.setHours(result.getHours() + amount);
      break;
    case "minutes":
      result.setMinutes(result.getMinutes() + amount);
      break;
    case "seconds":
      result.setSeconds(result.getSeconds() + amount);
      break;
  }

  return result;
}

/**
 * 将日期转换为 ISO 字符串
 * @param date 日期
 * @returns ISO 格式的字符串
 */
export function toISOString(date: Date | string | number | null | undefined): string {
  if (!date) return new Date().toISOString();

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return new Date().toISOString();

  return d.toISOString();
}

/**
 * 格式化日期为相对时间（如：1s, 2m, 3h, 3d, 1d2h, 1y, 1y2d）
 * @param date 日期
 * @returns 相对时间字符串
 */
export function formatRelative(date: Date | string | number | null | undefined): string {
  if (!date) return "";

  const d = new Date(date);

  // 检查日期是否有效
  if (Number.isNaN(d.getTime())) return "";

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - d.getTime()) / 1000);

  // 如果是未来时间，返回 "刚刚"
  if (diffInSeconds < 0) return "刚刚";

  // 小于1分钟
  if (diffInSeconds < 60) {
    return `${diffInSeconds}s`;
  }

  // 小于1小时
  if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m`;
  }

  // 小于1天
  if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    const minutes = Math.floor((diffInSeconds % 3600) / 60);
    return `${hours}h${minutes > 0 ? minutes + "m" : ""}`;
  }

  // 小于1年，显示天数
  if (diffInSeconds < 31536000) {
    const days = Math.floor(diffInSeconds / 86400);
    const remainingSeconds = diffInSeconds % 86400;
    if (remainingSeconds > 0) {
      const hours = Math.floor(remainingSeconds / 3600);
      if (hours > 0) {
        return `${days}d${hours}h`;
      } else {
        const minutes = Math.floor(remainingSeconds / 60);
        if (minutes > 0) {
          return `${days}d${minutes}m`;
        }
      }
    }
    return `${days}d`;
  }

  // 大于等于1年，显示年
  const years = Math.floor(diffInSeconds / 31536000);
  const remainingSeconds = diffInSeconds % 31536000;
  if (remainingSeconds > 0) {
    const days = Math.floor(remainingSeconds / 86400);
    if (days > 0) {
      return `${years}y${days}d`;
    }
  }
  return `${years}y`;
}
