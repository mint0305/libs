import { memo } from "react";
import type { CheckableTagAdapterProps, TagAdapterProps } from "../adapters/TagAdapter";
import { CheckableTagAdapter, TagAdapter } from "../adapters/TagAdapter";

export type TagProps = TagAdapterProps;

const TagBase = memo((props: TagProps) => {
  return <TagAdapter {...props} />;
});

TagBase.displayName = "Tag";

export type CheckableTagProps = CheckableTagAdapterProps;

const CheckableTagBase = memo((props: CheckableTagProps) => {
  return <CheckableTagAdapter {...props} />;
});

CheckableTagBase.displayName = "Tag.CheckableTag";

export const Tag = Object.assign(TagBase, {
  CheckableTag: CheckableTagBase,
});
