import { Breadcrumb } from "@libs/ui";
import type { DocNavLink } from "../docs/types";
import "./DocHeader.css";

interface DocHeaderProps {
  breadcrumbs: DocNavLink[];
  title: string;
  onSelect: (docId: string) => void;
}

export function DocHeader({ breadcrumbs, onSelect }: DocHeaderProps) {
  return (
    <div className="doc-header">
      <Breadcrumb
        items={breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          return {
            key: `${breadcrumb.docId}-${breadcrumb.label}`,
            title: isLast ? (
              <span aria-current="page">{breadcrumb.label}</span>
            ) : (
              <a
                href=""
                onClick={(e) => {
                  e.preventDefault();
                  onSelect(breadcrumb.docId);
                }}
              >
                {breadcrumb.label}
              </a>
            ),
          };
        })}
      />
    </div>
  );
}
