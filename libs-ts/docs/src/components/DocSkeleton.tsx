import { Skeleton } from "@libs/ui";

export function DocSkeleton() {
  return (
    <div className="doc-skeleton">
      <Skeleton.Input active size="large" style={{ width: 280, height: 32, marginBottom: 24 }} />
      <Skeleton active paragraph={{ rows: 6, width: ["100%", "100%", "65%", "100%", "80%", "45%"] }} title={false} />
      <div style={{ height: 8 }} />
      <Skeleton.Input active size="small" style={{ width: 160, height: 24, marginBottom: 16 }} />
      <Skeleton active paragraph={{ rows: 4, width: ["100%", "90%", "100%", "55%"] }} title={false} />
      <div style={{ height: 8 }} />
      <Skeleton.Input active size="small" style={{ width: 180, height: 24, marginBottom: 16 }} />
      <Skeleton active paragraph={{ rows: 5, width: ["100%", "100%", "70%", "100%", "60%"] }} title={false} />
    </div>
  );
}
