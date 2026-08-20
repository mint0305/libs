import type { MenuProps } from "@libs/ui";
import { Button, Menu } from "@libs/ui";
import type { MouseEvent } from "react";
import { useState } from "react";
import type { NavNode } from "../docs/types";
import "./DocNavigation.css";

interface DocNavigationProps {
  activeDocId?: string;
  navTree: NavNode[];
  onSelect: (docId: string) => void;
}

interface CategoryTitleActionProps {
  node: NavNode;
  onNavigate: (docId: string) => void;
  onToggle: (key: string) => void;
}

function isNavigableCategory(node: NavNode): boolean {
  return node.type === "category" && Boolean(node.docId);
}

function toggleKey(keys: string[], key: string): string[] {
  return keys.includes(key) ? keys.filter((currentKey) => currentKey !== key) : [...keys, key];
}

function CategoryTitleAction({ node, onNavigate, onToggle }: CategoryTitleActionProps) {
  function handleClick(event: MouseEvent<HTMLElement>) {
    event.stopPropagation();

    if (isNavigableCategory(node) && node.docId) {
      onNavigate(node.docId);
      return;
    }

    onToggle(node.key);
  }

  return (
    <span className="doc-sidebar-category-label" data-doc-sidebar-category="true">
      <Button className="doc-sidebar-category-action" htmlType="button" type="text" onClick={handleClick}>
        {node.label}
      </Button>
    </span>
  );
}

function toMenuItems(nodes: NavNode[], onNavigate: (docId: string) => void, onToggle: (key: string) => void): MenuProps["items"] {
  return nodes.map((node) => {
    if (node.type === "category") {
      return {
        children: node.children ? toMenuItems(node.children, onNavigate, onToggle) : undefined,
        key: node.key,
        label: <CategoryTitleAction node={node} onNavigate={onNavigate} onToggle={onToggle} />,
      };
    }

    return {
      key: node.docId ?? node.key,
      label: node.label,
    };
  });
}

function collectCategoryKeys(nodes: NavNode[]): string[] {
  return nodes.flatMap((node) => (node.type === "category" ? [node.key, ...(node.children ? collectCategoryKeys(node.children) : [])] : []));
}

function findSelectedKey(nodes: NavNode[], activeDocId?: string): string | undefined {
  if (!activeDocId) {
    return undefined;
  }

  for (const node of nodes) {
    if (node.type === "doc" && node.docId === activeDocId) {
      return node.docId ?? node.key;
    }

    if (isNavigableCategory(node) && node.docId === activeDocId) {
      return node.key;
    }

    const childKey = node.children ? findSelectedKey(node.children, activeDocId) : undefined;
    if (childKey) {
      return childKey;
    }
  }

  return activeDocId;
}

export function DocNavigation({ activeDocId, navTree, onSelect }: DocNavigationProps) {
  const [openKeys, setOpenKeys] = useState(() => collectCategoryKeys(navTree));
  const selectedKey = findSelectedKey(navTree, activeDocId);

  function toggleOpenKey(key: string) {
    setOpenKeys((currentKeys) => toggleKey(currentKeys, key));
  }

  return (
    <Menu
      className="doc-sidebar-menu"
      items={toMenuItems(navTree, onSelect, toggleOpenKey)}
      mode="inline"
      openKeys={openKeys}
      selectedKeys={selectedKey ? [selectedKey] : []}
      onClick={({ key }) => onSelect(String(key))}
      onOpenChange={setOpenKeys}
    />
  );
}
