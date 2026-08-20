import { Button, Typography } from "@libs/ui";
import type { DocPagination as DocPaginationData } from "../docs/types";
import "./DocPagination.css";

interface DocPaginationProps {
  pagination: DocPaginationData;
  onSelect: (docId: string) => void;
}

export function DocPagination({ pagination, onSelect }: DocPaginationProps) {
  if (!pagination.previous && !pagination.next) {
    return null;
  }

  return (
    <nav aria-label="文档分页" className="doc-pagination">
      {pagination.previous && (
        <Button className="doc-page-link doc-page-link-previous" htmlType="button" onClick={() => onSelect(pagination.previous?.docId ?? "")}>
          <Typography.Text type="secondary">上一篇</Typography.Text>
          <span>{pagination.previous.label}</span>
        </Button>
      )}
      {pagination.next && (
        <Button className="doc-page-link doc-page-link-next" htmlType="button" onClick={() => onSelect(pagination.next?.docId ?? "")}>
          <Typography.Text type="secondary">下一篇</Typography.Text>
          <span>{pagination.next.label}</span>
        </Button>
      )}
    </nav>
  );
}
