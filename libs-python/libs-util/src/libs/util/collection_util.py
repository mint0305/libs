from collections.abc import Callable, Iterable, Sequence
from typing import Any, TypeVar


T = TypeVar("T")
K = TypeVar("K")
V = TypeVar("V")


def group_by(items: Sequence[T], key_fn: Callable[[T], K]) -> dict[K, list[T]]:
    result: dict[K, list[T]] = {}
    for item in items:
        key = key_fn(item)
        if key not in result:
            result[key] = []
        result[key].append(item)
    return result


def distinct_by[T](items: Iterable[T], key_fn: Callable[[T], Any]) -> list[T]:
    seen: set[Any] = set()
    result: list[T] = []
    for item in items:
        key = key_fn(item)
        if key not in seen:
            seen.add(key)
            result.append(item)
    return result


def chunked[T](items: Sequence[T], size: int) -> list[list[T]]:
    return [items[i : i + size] for i in range(0, len(items), size)]


def safe_get(d: dict[K, V] | None, key: K, default: V | None = None) -> V | None:
    if d is None:
        return default
    return d.get(key, default)
