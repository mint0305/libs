import { Layout, Typography } from "@libs/ui";
import type { NavNode } from "../docs/types";
import { DocNavigation } from "./DocNavigation";

export interface DocsAppSidebarProps {
  title: string;
  activeDocId?: string;
  navTree: NavNode[];
  onSelectDoc: (docId: string, hash?: string) => void;
}

export function DocsAppSidebar({ title, activeDocId, navTree, onSelectDoc }: DocsAppSidebarProps) {
  return (
    <Layout.Sider className="app-sidebar" theme="light" width={240}>
      <div className="sidebar-title">
        <Typography.Title level={5}>{title}</Typography.Title>
      </div>
      <DocNavigation activeDocId={activeDocId} navTree={navTree} onSelect={onSelectDoc} />
    </Layout.Sider>
  );
}
