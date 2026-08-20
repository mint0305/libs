import type React from "react";

export interface PermissionGuardProps {
  code?: string;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ code: _code, children }) => {
  // Base implementation - will be expanded if needed by consuming apps
  // For now, it passes through children to avoid breaking the tree.
  return <>{children}</>;
};
