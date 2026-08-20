import { useCallback, useState } from "react";

export type OverlayCloseReason = "cancel" | "ok" | "programmatic";

type AsyncGuard = () => boolean | void | Promise<boolean | void>;
type OverlayCancel = () => boolean | void | Promise<boolean | void>;

type UseOverlayOpenStateOptions = {
  open?: boolean;
  beforeOpen?: AsyncGuard;
  beforeClose?: AsyncGuard;
  onCancel?: OverlayCancel;
  onOpenChange?: (open: boolean) => void;
};

export const useOverlayOpenState = (options: UseOverlayOpenStateOptions) => {
  const { open: controlledOpen, beforeOpen, beforeClose, onCancel, onOpenChange } = options;
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

  const handleOpen = useCallback(async () => {
    const openResult = await beforeOpen?.();
    if (openResult === false) return false;

    if (!isControlled) {
      setInternalOpen(true);
    }
    onOpenChange?.(true);
    return true;
  }, [beforeOpen, isControlled, onOpenChange]);

  const handleClose = useCallback(
    async (reason: OverlayCloseReason) => {
      const closeResult = await beforeClose?.();
      if (closeResult === false) return false;

      if (reason === "cancel") {
        const cancelResult = await onCancel?.();
        if (cancelResult === false) return false;
      }

      if (!isControlled) {
        setInternalOpen(false);
      }
      onOpenChange?.(false);
      return true;
    },
    [beforeClose, isControlled, onCancel, onOpenChange],
  );

  return {
    open,
    isControlled,
    handleOpen,
    handleClose,
  };
};
