import { join } from "./PathUtil";
import type { RouterMenuItem } from "./types";

/**
 * 路由菜单工具函数
 */

/**
 * 处理路由菜单项
 * @param routerMenuItems 路由菜单项数组
 * @returns 处理后的菜单和路由
 */
export function routerMenu(routerMenuItems: RouterMenuItem[]) {
  const RouterM = structuredClone(routerMenuItems);
  RouterM.forEach((a) => {
    a.routes = a.children;
    a.element = undefined;
    a.children?.forEach((b) => {
      b.element = undefined;
      b.routes = b.children;
    });
  });

  const R: RouterMenuItem[] = [];
  routerMenuItems.forEach((a) => {
    a.children?.forEach((b) => {
      R.push({
        ...b,
        path: join(a.path, b.path),
        name: b.name,
        element: b.element,
      });
    });
  });

  return {
    menus: RouterM,
    routes: R,
  };
}
