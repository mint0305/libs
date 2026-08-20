from collections.abc import Sequence


def camel_to_snake(name: str) -> str:
    result = [name[0].lower()]
    for char in name[1:]:
        if char.isupper():
            result.extend(["_", char.lower()])
        else:
            result.append(char)
    return "".join(result)


def snake_to_camel(name: str, *, upper_first: bool = False) -> str:
    parts = name.split("_")
    if upper_first:
        return "".join(p.capitalize() for p in parts)
    return parts[0] + "".join(p.capitalize() for p in parts[1:])


def truncate(text: str, max_length: int, suffix: str = "...") -> str:
    if len(text) <= max_length:
        return text
    return text[: max_length - len(suffix)] + suffix


def join_non_empty(seq: Sequence[str], sep: str = ", ") -> str:
    return sep.join(s for s in seq if s)


def strip_all(seq: Sequence[str]) -> list[str]:
    return [s.strip() for s in seq]
