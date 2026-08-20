import { ElTree, ElTreeSelect, type TreeInstance, type treeProps } from "element-plus";
import type { ExtractPropTypes } from "vue";

export const Tree = ElTree;
export const TreeSelect = ElTreeSelect;
export type { TreeInstance };
export type TreeProps = ExtractPropTypes<typeof treeProps>;
