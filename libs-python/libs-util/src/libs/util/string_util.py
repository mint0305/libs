import re
import uuid
from collections.abc import Sequence
from typing import Any


def random_id() -> str:
    return uuid.uuid4().hex[:12]


def is_blank(value: str | None) -> bool:
    return value is None or value.strip() == ""


def is_not_blank(value: str | None) -> bool:
    return not is_blank(value)


def default_if_blank(value: str | None, default: str) -> str:
    return value if is_not_blank(value) else default


def mask(value: str, keep_start: int = 0, keep_end: int = 0, char: str = "*") -> str:
    if len(value) <= keep_start + keep_end:
        return value
    return value[:keep_start] + char * (len(value) - keep_start - keep_end) + value[-keep_end:] if keep_end > 0 else value[:keep_start] + char * (len(value) - keep_start)
