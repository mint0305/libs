import { Layout, Typography } from "@libs/ui";
import type { DocRecord } from "../docs/types";
import { DocOutline } from "./DocOutline";

export interface DocsAppOutlineProps {
  activeDoc: DocRecord | undefined;
  activeHeadingId: string | undefined;
  onSelectDoc: (docId: string, hash?: string) => void;
}

export function DocsAppOutline({activeDoc, activeHeadingId, onSelectDoc}: DocsAppOutlineProps) {
  return (
    <Layout.Sider className="app-outline" theme="light" width={320}>
      <Typography.Title level={5}>页面大纲</Typography.Title>
      <DocOutline
        activeHeadingId={activeHeadingId}
        onSelectHash={(hash) => activeDoc && onSelectDoc(activeDoc.id, hash)}
        outline={activeDoc?.outline ?? []}
      />
    </Layout.Sider>
  );
}
