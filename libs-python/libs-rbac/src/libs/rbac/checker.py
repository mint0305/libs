from dataclasses import dataclass, field
from typing import Any


@dataclass
class Role:
    name: str
    permissions: set[str] = field(default_factory=set)


class PermissionChecker:
    def __init__(self, roles: dict[str, Role]):
        self._roles = roles

    def has_permission(self, role_name: str, permission: str) -> bool:
        role = self._roles.get(role_name)
        if role is None:
            return False
        return permission in role.permissions

    def has_any(self, role_name: str, permissions: list[str]) -> bool:
        role = self._roles.get(role_name)
        if role is None:
            return False
        return any(p in role.permissions for p in permissions)

    def has_all(self, role_name: str, permissions: list[str]) -> bool:
        role = self._roles.get(role_name)
        if role is None:
            return False
        return all(p in role.permissions for p in permissions)

    def get_permissions(self, role_name: str) -> set[str]:
        role = self._roles.get(role_name)
        return set(role.permissions) if role else set()
