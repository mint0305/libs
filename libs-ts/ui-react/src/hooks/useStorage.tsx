import { type SetStateAction, useCallback, useSyncExternalStore } from "react";

export const useLocalStorage = <T,>(key: string, value?: T) => {
  return useStorage(localStorage, key, value);
};

export const useSessionStorage = <T,>(key: string, value?: T) => {
  return useStorage(sessionStorage, key, value);
};

const useStorage = <T,>(storage: Storage, key: string, value?: T) => {
  // 获取快照值
  const getSnapshot = useCallback((): T | undefined => {
    const v = storage.getItem(key);
    if (!v) {
      if (value !== undefined) {
        storage.setItem(key, JSON.stringify(value));
        return value;
      }
      return undefined;
    }
    try {
      return JSON.parse(v) as T;
    } catch {
      return undefined;
    }
  }, [key, storage, value]);

  // 创建订阅函数
  const subscribe = useCallback(
    (callback: () => void) => {
      // 监听 storage 事件（跨标签页同步）
      const handleStorageChange = (e: StorageEvent) => {
        if (e.key === key && e.storageArea === storage) {
          callback();
        }
      };

      // 监听自定义事件（同标签页内组件同步）
      const handleCustomChange = (e: Event) => {
        const customEvent = e as CustomEvent<{ key: string; value: unknown }>;
        if (customEvent.detail?.key === key) {
          callback();
        }
      };

      window.addEventListener("storage", handleStorageChange);
      window.addEventListener("customStorageChange", handleCustomChange);

      return () => {
        window.removeEventListener("storage", handleStorageChange);
        window.removeEventListener("customStorageChange", handleCustomChange);
      };
    },
    [key, storage],
  );

  // 使用 useSyncExternalStore 同步外部存储
  const data = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const set = useCallback(
    (d: SetStateAction<T | undefined>) => {
      const currentValue = getSnapshot();
      const newValue = typeof d === "function" ? (d as (prev: T | undefined) => T | undefined)(currentValue) : d;

      if (newValue === undefined) {
        storage.removeItem(key);
      } else {
        storage.setItem(key, JSON.stringify(newValue));
      }

      // 触发自定义事件，通知同标签页内的其他组件
      window.dispatchEvent(
        new CustomEvent("customStorageChange", {
          detail: { key, value: newValue },
        }),
      );
    },
    [storage, key, getSnapshot],
  );

  return [data, set] as [T, (v: SetStateAction<T | undefined>) => void];
};
