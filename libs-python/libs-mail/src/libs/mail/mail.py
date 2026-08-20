import smtplib
from dataclasses import dataclass, field
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Any

from libs.core.log import get_logger

logger = get_logger(__name__)


@dataclass
class Message:
    subject: str
    to: list[str]
    body: str
    html: str | None = None
    cc: list[str] = field(default_factory=list)
    bcc: list[str] = field(default_factory=list)


class Mailer:
    def __init__(self, host: str, port: int, user: str, password: str, *, use_tls: bool = True):
        self._host = host
        self._port = port
        self._user = user
        self._password = password
        self._use_tls = use_tls

    def send(self, msg: Message) -> None:
        mime = MIMEMultipart("alternative")
        mime["Subject"] = msg.subject
        mime["From"] = self._user
        mime["To"] = ", ".join(msg.to)
        if msg.cc:
            mime["Cc"] = ", ".join(msg.cc)

        mime.attach(MIMEText(msg.body, "plain", "utf-8"))
        if msg.html:
            mime.attach(MIMEText(msg.html, "html", "utf-8"))

        all_recipients = msg.to + msg.cc + msg.bcc

        with smtplib.SMTP(self._host, self._port) as server:
            if self._use_tls:
                server.starttls()
            server.login(self._user, self._password)
            server.sendmail(self._user, all_recipients, mime.as_string())

        logger.info("email sent", extra={"to": msg.to, "subject": msg.subject})
