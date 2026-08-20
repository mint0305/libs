from datetime import date, datetime, timezone
from typing import Any


def now() -> datetime:
    return datetime.now(timezone.utc)


def today() -> date:
    return now().date()


def parse_iso(value: str) -> datetime:
    return datetime.fromisoformat(value)


def format_iso(dt: datetime | None = None) -> str:
    if dt is None:
        dt = now()
    return dt.isoformat()


def to_date(value: Any) -> date | None:
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    if isinstance(value, str):
        try:
            return parse_iso(value).date()
        except (ValueError, TypeError):
            return None
    return None
