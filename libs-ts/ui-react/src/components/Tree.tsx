import { DownOutlined } from "@ant-design/icons";
import { DirectoryTreeAdapter, TreeAdapter, type TreeAdapterProps } from "../adapters/TreeAdapter";

export interface TreeProps extends TreeAdapterProps {
  directory?: boolean;
}

export const Tree = ({ directory, autoExpandParent = true, defaultExpandParent = true, ...props }: TreeProps) => {
  const sharedProps: TreeAdapterProps = {
    autoExpandParent,
    defaultExpandParent,
    blockNode: true,
    showLine: true,
    switcherIcon: <DownOutlined />,
  };
  if (directory) {
    return <DirectoryTreeAdapter {...(props as TreeAdapterProps)} {...sharedProps} />;
  }
  return <TreeAdapter {...(props as TreeAdapterProps)} {...sharedProps} />;
};
