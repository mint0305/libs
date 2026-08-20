import { useTranslation } from "@libs/i18n";
import { Button, Modal } from "@libs/ui";
import type { ReactNode } from "react";
import { useState } from "react";

export interface LogoutButtonProps {
  /** Called when user confirms logout. */
  onLogout: () => Promise<void>;
  /** Called if logout fails. */
  onError?: (error: unknown) => void;
  /** Confirmation message shown in the modal. Default: "确认退出登录？" */
  confirmMessage?: string;
  /** Button content. Default: "退出登录" */
  children?: ReactNode;
}

export const LogoutButton = ({ onLogout, onError, confirmMessage: _confirmMessage, children: _children }: LogoutButtonProps) => {
  const { t } = useTranslation();
  const confirmMessage = _confirmMessage ?? t("starter:auth.logout.confirmMessage");
  const children = _children ?? t("starter:auth.logout.button");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError(null);
      await onLogout();
      setOpen(false);
    } catch (err) {
      setError(t("starter:auth.logout.failed"));
      onError?.(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        type="text"
        danger
        onClick={() => {
          setOpen(true);
          setError(null);
        }}
      >
        {children}
      </Button>
      <Modal
        open={open}
        title={t("starter:auth.logout.title")}
        onOk={handleConfirm}
        onCancel={() => {
          setOpen(false);
          setError(null);
        }}
        confirmLoading={loading}
        okText={t("starter:auth.logout.okText")}
        cancelText={t("starter:auth.logout.cancelText")}
      >
        <p>{confirmMessage}</p>
        {error && <p style={{ color: "#ff4d4f", marginTop: 8 }}>{error}</p>}
      </Modal>
    </>
  );
};
