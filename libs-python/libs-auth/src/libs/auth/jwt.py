from datetime import datetime, timedelta, timezone
from typing import Any

import jwt

from libs.core.log import get_logger

logger = get_logger(__name__)

ALGORITHM = "HS256"


def create_token(
    payload: dict[str, Any],
    secret: str,
    *,
    expires_delta: timedelta | None = None,
) -> str:
    to_encode = payload.copy()
    now = datetime.now(timezone.utc)
    to_encode["iat"] = int(now.timestamp())
    if expires_delta:
        to_encode["exp"] = int((now + expires_delta).timestamp())
    return jwt.encode(to_encode, secret, algorithm=ALGORITHM)


def verify_token(token: str, secret: str) -> dict[str, Any] | None:
    try:
        return decode_token(token, secret)
    except jwt.PyJWTError:
        return None


def decode_token(token: str, secret: str) -> dict[str, Any]:
    return jwt.decode(token, secret, algorithms=[ALGORITHM])
