from dataclasses import dataclass, field
from typing import Any, Generic, TypeVar

T = TypeVar("T")


@dataclass
class ApiResponse(Generic[T]):
    code: int = 0
    message: str = "ok"
    data: T | None = None

    def to_dict(self) -> dict[str, Any]:
        result: dict[str, Any] = {
            "code": self.code,
            "message": self.message,
        }
        if self.data is not None:
            result["data"] = self.data
        return result

    @staticmethod
    def ok(data: T | None = None) -> "ApiResponse[T]":
        return ApiResponse(code=0, message="ok", data=data)

    @staticmethod
    def fail(code: int = 1, message: str = "error") -> "ApiResponse[None]":
        return ApiResponse(code=code, message=message, data=None)


@dataclass
class PageResult(Generic[T]):
    items: list[T] = field(default_factory=list)
    total: int = 0
    page: int = 1
    page_size: int = 20

    def to_dict(self) -> dict[str, Any]:
        return {
            "items": self.items,
            "total": self.total,
            "page": self.page,
            "pageSize": self.page_size,
        }
