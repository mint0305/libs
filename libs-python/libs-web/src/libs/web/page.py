from dataclasses import dataclass, field
from typing import Any


@dataclass
class PageParam:
    page: int = 1
    page_size: int = 20
    sort: str | None = None
    filters: dict[str, Any] = field(default_factory=dict)

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.page_size

    @property
    def limit(self) -> int:
        return self.page_size
