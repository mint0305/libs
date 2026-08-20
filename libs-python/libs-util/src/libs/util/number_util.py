from typing import Any


def parse_int(value: Any, default: int = 0) -> int:
    if isinstance(value, int):
        return value
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def parse_float(value: Any, default: float = 0.0) -> float:
    if isinstance(value, float):
        return value
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def round_to(value: float, decimals: int = 2) -> float:
    return round(value, decimals)


def percentage(value: float, total: float, decimals: int = 1) -> float:
    if total == 0:
        return 0.0
    return round((value / total) * 100, decimals)
