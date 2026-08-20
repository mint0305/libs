import { useCallback, useEffect, useState } from "react";

const MOBILE = 1480; // 1280px 内容 + 200px 侧边栏

/**
 * 响应式布局 Hook
 * 提供当前屏幕尺寸的响应式状态
 */
export const useMobile = () => {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < MOBILE;
  });

  const checkWidth = useCallback(() => {
    setIsMobile(window.innerWidth < MOBILE);
  }, []);

  useEffect(() => {
    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, [checkWidth]);

  return isMobile;
};
