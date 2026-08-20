type RouteLike = {
  fullPath?: string;
  options?: {
    staticData?: {
      menuType?: "group" | "page";
      menuCode?: string;
      title?: string;
      sortOrder?: number;
      permissions?: string[];
    };
  };
};

export interface MenuTreeData {
  menuType?: "group" | "page";
  title: string;
  code: string;
  sortOrder?: number;
  permissions?: string[];
  children?: MenuTreeData[];
}

export const buildMenuTreeFromRoutes = (routesById: Record<string, RouteLike>): MenuTreeData[] => {
  const entries: { menuType: "group" | "page"; code: string; title: string; path: string; sortOrder: number; permissions: string[] }[] = [];

  for (const route of Object.values(routesById)) {
    const { menuType = "page", menuCode, title, sortOrder = 0, permissions = [] } = route.options?.staticData ?? {};
    const fullPath = route.fullPath?.replace(/^\/\$lang/, "");
    if (!menuCode || !title || !fullPath || fullPath.includes("$")) continue;
    entries.push({ menuType, code: menuCode, title, path: fullPath, sortOrder, permissions });
  }

  entries.sort((a, b) => a.sortOrder - b.sortOrder || a.path.length - b.path.length || a.path.localeCompare(b.path));

  const nodeMap = new Map<string, MenuTreeData>();
  const pathToCode = new Map<string, string>();

  for (const entry of entries) {
    nodeMap.set(entry.code, { menuType: entry.menuType, code: entry.code, title: entry.title, sortOrder: entry.sortOrder, permissions: entry.permissions });
    pathToCode.set(entry.path, entry.code);
  }

  const roots: MenuTreeData[] = [];

  for (const entry of entries) {
    const node = nodeMap.get(entry.code);
    if (!node) continue;
    const segments = entry.path.split("/").filter(Boolean);
    let parentCode: string | undefined;

    for (let i = segments.length - 1; i >= 1; i--) {
      const ancestorPath = `/${segments.slice(0, i).join("/")}`;
      const candidateCode = pathToCode.get(ancestorPath);
      if (candidateCode) {
        parentCode = candidateCode;
        break;
      }
    }

    if (parentCode) {
      const parent = nodeMap.get(parentCode);
      if (parent) {
        parent.children = [...(parent.children ?? []), node];
      }
    } else {
      roots.push(node);
    }
  }

  return roots;
};

export const buildCodePathMap = (routesById: Record<string, RouteLike>): Map<string, string> => {
  const entries: [string, string][] = [];

  for (const route of Object.values(routesById)) {
    const { menuType = "page", menuCode } = route.options?.staticData ?? {};
    const fullPath = route.fullPath?.replace(/^\/\$lang/, "");
    if (menuType === "group") continue;
    if (typeof menuCode !== "string" || !menuCode) continue;
    if (typeof fullPath !== "string" || !fullPath || fullPath.includes("$")) continue;
    entries.push([menuCode, fullPath]);
  }

  return new Map(entries);
};
