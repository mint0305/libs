import { List, Tooltip, Typography } from "@libs/ui";
import type { OutlineItem } from "../docs/types";
import { useLayoutEffect, useRef, useState } from "react";
import "./DocOutline.css";

interface DocOutlineProps {
  activeHeadingId?: string;
  onSelectHash?: (hash: string) => void;
  outline: OutlineItem[];
}

interface OutlineLinkProps {
  children: string;
  href: string;
  isActive: boolean;
  onClick: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}

function OutlineLink({ children, href, isActive, onClick }: OutlineLinkProps) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const el = linkRef.current;
    if (el) {
      setOverflows(el.scrollWidth > el.clientWidth);
    }
  }, [children]);

  return (
    <Tooltip title={overflows ? children : undefined}>
      <a
        ref={linkRef}
        aria-current={isActive ? "true" : undefined}
        className={isActive ? "outline-link-active" : undefined}
        href={href}
        onClick={onClick}
      >
        {children}
      </a>
    </Tooltip>
  );
}

export function DocOutline({ activeHeadingId, onSelectHash, outline }: DocOutlineProps) {
  if (outline.length === 0) {
    return <Typography.Text type="secondary">当前文档没有大纲</Typography.Text>;
  }

  return (
    <List
      className="doc-outline-list"
      dataSource={outline}
      renderItem={(item) => {
        const isActive = item.id === activeHeadingId;

        return (
          <List.Item className={`outline-item outline-depth-${item.depth}`}>
            <OutlineLink
              href={`#${item.id}`}
              isActive={isActive}
              onClick={(event) => {
                if (!onSelectHash) return;
                event.preventDefault();
                onSelectHash(item.id);
              }}
            >
              {item.text}
            </OutlineLink>
          </List.Item>
        );
      }}
      size="small"
    />
  );
}
