export type TreeNode<T> = {
  children?: T[];
};

/**
 * 转换树形结构数据
 */
export function convertTreeData<T extends TreeNode<T>, R extends TreeNode<R>>(
  treeData: T[] | undefined,
  converter: (item: T) => Omit<R, "children">,
): R[] | undefined {
  return treeData?.map((item) => {
    const r = converter(item) as R;
    r.children = convertTreeData(item.children, converter);
    return r;
  });
}

/**
 * 遍历树形结构数据
 */
export function forEach<T extends TreeNode<T>>(treeData: T[], callback: (item: T) => void): void {
  treeData.forEach((item) => {
    callback(item);
    forEach(item.children ?? [], callback);
  });
}

/**
 * 获取树形结构的所有叶子节点
 */
export function leafNodes<T extends TreeNode<T>>(treeData: T[]): T[] {
  const leaves: T[] = [];
  forEach(treeData, (item) => {
    if (!item.children || item.children.length === 0) {
      leaves.push(item);
    }
  });
  return leaves;
}

/**
 * 扁平化树形结构数据
 */
export function flatten<T extends TreeNode<T>>(treeData: T[]): T[] {
  const flattened: T[] = [];
  forEach(treeData, (item) => {
    flattened.push(item);
  });
  return flattened;
}
