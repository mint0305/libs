import { Tree as AntTree } from "antd";
import type { TreeProps as AntTreeProps, DataNode } from "antd/es/tree";

export interface TreeAdapterProps {
  treeData?: DataNode[];
  checkable?: boolean;
  multiple?: boolean;
  checkedKeys?: AntTreeProps["checkedKeys"];
  onCheck?: AntTreeProps["onCheck"];
  selectedKeys?: AntTreeProps["selectedKeys"];
  onSelect?: AntTreeProps["onSelect"];
  expandedKeys?: AntTreeProps["expandedKeys"];
  onExpand?: AntTreeProps["onExpand"];
  draggable?: boolean;
  autoExpandParent?: boolean;
  defaultExpandParent?: boolean;
  loadData?: AntTreeProps["loadData"];
  titleRender?: AntTreeProps["titleRender"];
  fieldNames?: AntTreeProps["fieldNames"];
  blockNode?: boolean;
  showLine?: boolean;
  switcherIcon?: React.ReactNode;
}

export const TreeAdapter = (props: TreeAdapterProps) => <AntTree {...props} />;
export const DirectoryTreeAdapter = (props: TreeAdapterProps) => <AntTree.DirectoryTree {...props} />;
