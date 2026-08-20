import type { MenuProps } from "@libs/ui";
import { convertTreeData, flatten } from "@libs/utilities";
import { type ReactNode, useCallback, useMemo } from "react";
import type { MenuTreeData } from "../menu";
import type { AppMenuNode } from "./types";

export interface RouterConfig {
  path: string;
  menuCode: string;
  component: () => ReactNode;
}

const converter = (v: MenuTreeData): AppMenuNode => ({
  title: v.title,
  code: v.code,
});

export const buildParentCodeMap = (menuTree: AppMenuNode[]) => {
  const m = new Map<string, string>();
  menuTree.forEach((firstLevel) => {
    firstLevel.children?.forEach((secondLevel) => {
      m.set(secondLevel.code, firstLevel.code);
    });
  });
  return m;
};

export const resolveOpenKeys = (parentCodeMap: Map<string, string>, selectedKey: string | undefined) => {
  if (!selectedKey) {
    return [];
  }

  const parentCode = parentCodeMap.get(selectedKey);
  if (parentCode) {
    return [parentCode];
  }
  return [selectedKey];
};

export const resolveDefaultNavigationCode = (node: AppMenuNode, codePathMap: Map<string, string>): string | undefined => {
  if (codePathMap.has(node.code)) {
    return node.code;
  }

  for (const child of node.children ?? []) {
    const found = resolveDefaultNavigationCode(child, codePathMap);
    if (found) {
      return found;
    }
  }

  return undefined;
};

export const resolveCurrentMenu = (codeAccessMap: Map<string, MenuTreeData>, selectedKey?: string): MenuTreeData | undefined => {
  if (!selectedKey) {
    return undefined;
  }
  return codeAccessMap.get(selectedKey);
};

export const filterRoutableMenuTree = (tree: MenuTreeData[], codePathMap: Map<string, string>): MenuTreeData[] => {
  const walk = (node: MenuTreeData): MenuTreeData | undefined => {
    const children = (node.children ?? []).map(walk).filter((child): child is MenuTreeData => child !== undefined);

    if (children.length > 0) {
      return {
        ...node,
        children,
      };
    }

    if (codePathMap.has(node.code)) {
      return {
        ...node,
        children: undefined,
      };
    }

    return undefined;
  };

  return tree.map(walk).filter((node): node is MenuTreeData => node !== undefined);
};

const findNodeByCode = (tree: AppMenuNode[], code: string): AppMenuNode | undefined => {
  for (const node of tree) {
    if (node.code === code) {
      return node;
    }
    const child = findNodeByCode(node.children ?? [], code);
    if (child) {
      return child;
    }
  }
  return undefined;
};

export const useAppMenu = ({
  isMobile,
  navigate,
  data,
  codePathMap,
  selectedKey,
  lang,
}: {
  navigate: (config: { to: string }) => void;
  isMobile: boolean;
  data?: MenuTreeData[];
  codePathMap: Map<string, string>;
  selectedKey?: string;
  lang?: string;
}) => {
  const validData = useMemo(() => filterRoutableMenuTree(data ?? [], codePathMap), [data, codePathMap]);

  const menuTree = useMemo(() => convertTreeData<MenuTreeData, AppMenuNode>(validData, converter) ?? [], [validData]);

  const firstLevelMenu = useMemo(() => validData.map(converter), [validData]);

  const codeAccessMap = useMemo(() => {
    const flattened = flatten<MenuTreeData>(validData);
    const arr: [string, MenuTreeData][] = flattened.map((v: MenuTreeData) => [v.code, v]);
    return new Map(arr);
  }, [validData]);

  const parentCodeMap = useMemo(() => buildParentCodeMap(menuTree), [menuTree]);

  const openKeys = useMemo(() => resolveOpenKeys(parentCodeMap, selectedKey), [parentCodeMap, selectedKey]);

  const headerMenu = useMemo(() => {
    if (isMobile) {
      return menuTree;
    }
    return firstLevelMenu;
  }, [menuTree, isMobile, firstLevelMenu]);

  const siderMenu = useMemo(() => {
    if (isMobile) {
      return [];
    }
    return menuTree.find((v: AppMenuNode) => openKeys.includes(v.code))?.children ?? [];
  }, [isMobile, menuTree, openKeys]);

  const onMenuItemClick: MenuProps["onClick"] = useCallback(
    ({ key }: { key: string; keyPath: string[] }) => {
      const prependLang = (path: string) => (lang ? `/${lang}${path}` : path);

      const directPath = codePathMap.get(key);
      if (directPath) {
        navigate({ to: prependLang(directPath) });
        return;
      }

      const clickedNode = findNodeByCode(menuTree, key);
      if (!clickedNode) {
        return;
      }

      const fallbackCode = resolveDefaultNavigationCode(clickedNode, codePathMap);
      if (!fallbackCode) {
        return;
      }

      const fallbackPath = codePathMap.get(fallbackCode);
      if (fallbackPath) {
        navigate({ to: prependLang(fallbackPath) });
      }
    },
    [codePathMap, menuTree, navigate, lang],
  );

  const menu = useMemo(
    () => ({
      headerMenu,
      selectedKey,
      openKeys,
      siderMenu,
      onMenuItemClick,
      currentMenu: resolveCurrentMenu(codeAccessMap, selectedKey),
    }),
    [headerMenu, selectedKey, openKeys, siderMenu, onMenuItemClick, codeAccessMap],
  );

  return menu;
};
