import json
from typing import Any


def to_json(
    obj: Any,
    *,
    indent: int | None = 2,
    ensure_ascii: bool = True,
    sort_keys: bool = False,
) -> str:
    return json.dumps(
        obj,
        indent=indent,
        ensure_ascii=ensure_ascii,
        sort_keys=sort_keys,
    )


def from_json(s: str | bytes) -> Any:
    return json.loads(s)
