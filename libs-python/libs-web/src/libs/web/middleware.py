import uuid
from collections.abc import Awaitable, Callable
from typing import Any

from libs.core.log import get_logger

logger = get_logger(__name__)

ASGIApp = Callable[..., Awaitable[Any]]
ASGIScope = dict[str, Any]
ASGIReceive = Callable[..., Awaitable[dict[str, Any]]]
ASGISend = Callable[..., Awaitable[None]]


async def request_id_middleware(
    scope: ASGIScope,
    receive: ASGIReceive,
    send: ASGISend,
    next_app: ASGIApp,
) -> None:
    if scope["type"] != "http":
        await next_app(scope, receive, send)
        return

    request_id = scope.setdefault("request_id", uuid.uuid4().hex[:16])
    logger.info("request started", extra={"request_id": request_id, "path": scope.get("path")})

    async def _send(message: dict[str, Any]) -> None:
        if message["type"] == "http.response.start":
            headers = list(message.get("headers", []))
            headers.append((b"X-Request-Id", request_id.encode()))
            message["headers"] = headers
        await send(message)

    try:
        await next_app(scope, receive, _send)
    except Exception as exc:
        logger.error("request failed", extra={"request_id": request_id, "error": str(exc)})
        raise
    finally:
        logger.info("request completed", extra={"request_id": request_id})
