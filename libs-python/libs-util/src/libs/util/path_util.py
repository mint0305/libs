from pathlib import Path


def ensure_dir(path: str | Path) -> Path:
    p = Path(path)
    p.mkdir(parents=True, exist_ok=True)
    return p


def file_name(path: str | Path, with_suffix: bool = True) -> str:
    p = Path(path)
    return p.name if with_suffix else p.stem


def extension(path: str | Path) -> str:
    return Path(path).suffix


def is_relative_to(path: str | Path, base: str | Path) -> bool:
    try:
        Path(path).relative_to(base)
        return True
    except ValueError:
        return False
