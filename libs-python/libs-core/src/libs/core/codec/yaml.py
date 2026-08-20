from typing import Any

import yaml


def to_yaml(obj: Any, *, sort_keys: bool = False) -> str:
    return yaml.dump(obj, sort_keys=sort_keys, allow_unicode=True)


def from_yaml(s: str) -> Any:
    return yaml.safe_load(s)
