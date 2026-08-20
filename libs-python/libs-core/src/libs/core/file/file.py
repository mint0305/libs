from pathlib import Path
from typing import IO


def read_text(path: str | Path, encoding: str = "utf-8") -> str:
    return Path(path).read_text(encoding=encoding)


def write_text(path: str | Path, content: str, encoding: str = "utf-8") -> None:
    Path(path).write_text(content, encoding=encoding)


def read_lines(path: str | Path, encoding: str = "utf-8") -> list[str]:
    return Path(path).read_text(encoding=encoding).splitlines()
