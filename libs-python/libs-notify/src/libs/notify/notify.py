from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any

from libs.core.log import get_logger

logger = get_logger(__name__)


@dataclass
class Notification:
    title: str
    body: str
    level: str = "info"
    recipients: list[str] = field(default_factory=list)
    metadata: dict[str, Any] = field(default_factory=dict)


class Notifier(ABC):
    @abstractmethod
    def send(self, notification: Notification) -> None: ...


class ConsoleNotifier(Notifier):
    def send(self, notification: Notification) -> None:
        logger.info(
            "[%s] %s: %s",
            notification.level.upper(),
            notification.title,
            notification.body,
            extra={
                "recipients": notification.recipients,
                "metadata": notification.metadata,
            },
        )
