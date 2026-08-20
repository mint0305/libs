from datetime import date, datetime
from typing import Any

from libs.core.codec import to_json as _to_json, from_json as _from_json


class EnhancedEncoder:
    @staticmethod
    def default(obj: Any) -> Any:
        if isinstance(obj, datetime):
            return obj.isoformat()
        if isinstance(obj, date):
            return obj.isoformat()
        raise TypeError(f"Object of type {type(obj).__name__} is not JSON serializable")


def to_pretty_json(obj: Any, **kwargs: Any) -> str:
    return _to_json(obj, indent=2, **kwargs)


def to_compact_json(obj: Any, **kwargs: Any) -> str:
    return _to_json(obj, indent=None, **kwargs)


def from_json(s: str | bytes) -> Any:
    return _from_json(s)
