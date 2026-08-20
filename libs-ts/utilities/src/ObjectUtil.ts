/**
 * 对象工具函数
 * 提供对象与键值对数组相互转换的功能
 */

/**
 * 键值对接口
 */
export interface KeyValuePair {
  key: string;
  value: unknown;
}

/**
 * 自定义键值对接口
 */
export interface CustomKeyValuePair {
  [key: string]: unknown;
}

/**
 * 深度合并两个对象
 * @param a 源对象
 * @param b 目标对象，其属性会覆盖源对象的同名属性
 * @param options 合并选项
 * @param options.nonNullFirst 当为 true 时，如果 b 的值为 null 或 undefined，则保留 a 的值（不覆盖）
 * @returns 合并后的新对象，不会修改原对象
 */
export function merge<T extends Record<string, unknown>>(a: T, b: Partial<T>, options?: { nonNullFirst: boolean }): T {
  if (!a || typeof a !== "object") {
    return (b || {}) as T;
  }
  if (!b || typeof b !== "object") {
    return { ...a };
  }

  const result = { ...a };
  const nonNullFirst = options?.nonNullFirst ?? false;

  for (const key in b) {
    if (Object.hasOwn(b, key)) {
      const valueA = result[key];
      const valueB = b[key];

      // 如果启用了 nonNullFirst 选项，且 b 的值为 null 或 undefined，则保留 a 的值
      if (nonNullFirst && (valueB === null || valueB === undefined)) {
        continue;
      }

      // 如果两个值都是对象且都不是数组，进行深度合并
      if (
        valueA &&
        valueB &&
        typeof valueA === "object" &&
        typeof valueB === "object" &&
        !Array.isArray(valueA) &&
        !Array.isArray(valueB) &&
        valueA !== null &&
        valueB !== null
      ) {
        result[key] = merge(valueA as Record<string, unknown>, valueB as Record<string, unknown>, options) as T[Extract<keyof T, string>];
      } else {
        // 否则直接覆盖
        result[key] = valueB as T[Extract<keyof T, string>];
      }
    }
  }

  return result;
}

/**
 * 将对象转换为键值对数组
 * @param obj 要转换的对象
 * @param keyField 自定义key字段名，默认为 'key'
 * @param valueField 自定义value字段名，默认为 'value'
 * @returns 键值对数组
 */
export function objectToKeyValueArray(obj: Record<string, unknown>, keyField: string = "key", valueField: string = "value"): Record<string, unknown>[] {
  if (!obj || typeof obj !== "object") {
    return [];
  }

  return Object.keys(obj).map((key) => {
    const result: Record<string, unknown> = {};
    result[keyField] = key;
    result[valueField] = obj[key];
    return result;
  });
}

/**
 * 将键值对数组转换回对象
 * @param keyValueArray 键值对数组
 * @param keyField 自定义key字段名，默认为 'key'
 * @param valueField 自定义value字段名，默认为 'value'
 * @returns 转换后的对象
 */
export function keyValueArrayToObject<T extends Record<string, unknown>>(
  keyValueArray: T[],
  keyField: keyof T = "key",
  valueField: keyof T = "value",
): Record<string, unknown> {
  if (!Array.isArray(keyValueArray)) {
    return {};
  }

  const result: Record<string, unknown> = {};

  keyValueArray.forEach((item) => {
    if (item && typeof item === "object" && keyField in item) {
      result[item[keyField] as string] = item[valueField];
    }
  });

  return result;
}

/**
 * 深度克隆对象并转换为键值对数组
 * @param obj 要转换的对象
 * @returns 键值对数组
 */
export function deepCloneAndConvert(obj: Record<string, unknown>): KeyValuePair[] {
  if (!obj || typeof obj !== "object") {
    return [];
  }

  // 创建深拷贝
  const clonedObj = JSON.parse(JSON.stringify(obj));

  return Object.keys(clonedObj).map((key) => ({
    key,
    value: clonedObj[key],
  }));
}

/**
 * 从键值对数组中获取特定键的值
 * @param keyValueArray 键值对数组
 * @param key 要查找的键
 * @param keyField 自定义key字段名，默认为 'key'
 * @returns 对应的值，如果未找到则返回 undefined
 */
export function getValueByKey<T extends Record<string, unknown>>(keyValueArray: T[], key: string, keyField: keyof T = "key"): unknown {
  if (!Array.isArray(keyValueArray)) {
    return undefined;
  }

  const item = keyValueArray.find((item) => item && item[keyField] === key);
  return item ? item.value : undefined;
}

/**
 * 从键值对数组中设置特定键的值
 * @param keyValueArray 键值对数组
 * @param key 要设置的键
 * @param value 要设置的值
 * @returns 更新后的键值对数组
 */
export function setValueByKey<T extends Record<string, unknown>>(keyValueArray: T[], key: string, value: unknown): T[] {
  if (!Array.isArray(keyValueArray)) {
    const newItem: T = {
      [key as keyof T]: key,
      [value as keyof T]: value,
    } as T;
    return [newItem];
  }

  const index = keyValueArray.findIndex((item) => item && item.key === key);

  if (index >= 0) {
    // 更新已存在的键
    const newArray = [...keyValueArray];
    newArray[index] = { ...newArray[index], value };
    return newArray;
  } else {
    // 添加新的键值对
    const newItem: T = {
      [key as keyof T]: key,
      [value as keyof T]: value,
    } as T;
    return [...keyValueArray, newItem];
  }
}

/**
 * 获取嵌套对象的值
 * @param obj 要搜索的对象
 * @param path 以点号分隔的路径，例如 'a.b.c'
 * @param defaultValue 默认值，当路径不存在时返回该值
 * @returns 路径对应的值或默认值
 */
export function getNestedValue(obj: Record<string, unknown>, path: string, defaultValue?: unknown): unknown {
  if (!obj || typeof obj !== "object" || !path) {
    return defaultValue;
  }

  const keys = path.split(".");
  let current: Record<string, unknown> = obj;

  for (let i = 0; i < keys.length; i++) {
    if (current === null || current === undefined || typeof current !== "object") {
      return defaultValue;
    }
    current = current[keys[i]] as Record<string, unknown>;
  }

  return current !== undefined ? current : defaultValue;
}

/**
 * 深度比较两个对象是否相等（简化版，适用于扁平对象）
 */
export function isDeepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  if (typeof a !== "object" || typeof b !== "object") return false;
  const keysA = Object.keys(a as Record<string, unknown>);
  const keysB = Object.keys(b as Record<string, unknown>);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (!keysB.includes(key)) return false;
    const valA = (a as Record<string, unknown>)[key];
    const valB = (b as Record<string, unknown>)[key];
    if (valA !== valB) {
      // 对于对象和数组，进行递归比较（简化版）
      if (typeof valA === "object" && typeof valB === "object" && valA !== null && valB !== null) {
        if (!isDeepEqual(valA, valB)) return false;
      } else {
        return false;
      }
    }
  }
  return true;
}
