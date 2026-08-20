import time
from typing import Any, Generic, TypeVar

from libs.cache.cache import Cache

T = TypeVar("T")


class MemoryCache(Cache[T]):
    def __init__(self):
        self._store: dict[str, tuple[T, float | None]] = {}

    def get(self, key: str) -> T | None:
        if key not in self._store:
            return None
        value, expires_at = self._store[key]
        if expires_at is not None and time.time() > expires_at:
            del self._store[key]
            return None
        return value

    def set(self, key: str, value: T, ttl: int | None = None) -> None:
        expires_at: float | None = None
        if ttl is not None:
            expires_at = time.time() + ttl
        self._store[key] = (value, expires_at)

    def delete(self, key: str) -> bool:
        return self._store.pop(key, None) is not None

    def exists(self, key: str) -> bool:
        return self.get(key) is not None

    def clear(self) -> None:
        self._store.clear()
