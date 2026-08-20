/**
 * 路径工具函数
 */

/**
 * 拼接路径片段
 */
export function join(...paths: string[]) {
  return paths
    .flatMap((v) => v.split("/"))
    .map((path) => path.replace("/", ""))
    .join("/")
    .replace(/\/+$/, "");
}

/**
 * 替换路径中的第 n 个片段
 */
export function replaceNth(pathname: string, nth: number, replacement: string) {
  const paths = pathname.split("/");
  paths[nth] = replacement;
  return paths.join("/");
}

export const replace1 = (pathname: string, replacement: string) => replaceNth(pathname, 1, replacement);
export const replace2 = (pathname: string, replacement: string) => replaceNth(pathname, 2, replacement);
export const replace3 = (pathname: string, replacement: string) => replaceNth(pathname, 3, replacement);
export const replace4 = (pathname: string, replacement: string) => replaceNth(pathname, 4, replacement);
export const replace5 = (pathname: string, replacement: string) => replaceNth(pathname, 5, replacement);
