from collections.abc import Callable, Sequence
from typing import Any, Generic, TypeVar


T = TypeVar("T")


class TreeNode(Generic[T]):
    def __init__(self, data: T, children: list["TreeNode[T]"] | None = None):
        self.data = data
        self.children = children or []


def build_tree[T](
    items: Sequence[T],
    parent_id_fn: Callable[[T], Any],
    id_fn: Callable[[T], Any],
) -> list[TreeNode[T]]:
    node_map: dict[Any, TreeNode[T]] = {}
    roots: list[TreeNode[T]] = []

    for item in items:
        node = TreeNode(data=item)
        node_map[id_fn(item)] = node

    for item in items:
        pid = parent_id_fn(item)
        nid = id_fn(item)
        if pid is None or pid == 0 or pid == "":
            roots.append(node_map[nid])
        elif pid in node_map:
            node_map[pid].children.append(node_map[nid])

    return roots


def flatten_tree[T](
    roots: Sequence[TreeNode[T]],
    *,
    max_depth: int | None = None,
) -> list[TreeNode[T]]:
    result: list[TreeNode[T]] = []

    def walk(nodes: Sequence[TreeNode[T]], depth: int) -> None:
        for node in nodes:
            result.append(node)
            if max_depth is None or depth < max_depth:
                walk(node.children, depth + 1)

    walk(roots, 0)
    return result
