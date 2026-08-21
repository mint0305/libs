import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from "react";
import styles from "./toast.module.css";

export interface ToastInput {
  title: ReactNode;
  description?: ReactNode;
  tone?: "neutral" | "accent" | "danger";
  duration?: number;
}
interface ToastRecord extends ToastInput {
  id: number;
}
export interface ToastApi {
  show: (toast: ToastInput) => number;
  dismiss: (id: number) => void;
}
const ToastContext = createContext<ToastApi | null>(null);

export interface ToastProviderProps {
  children: ReactNode;
}
export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const show = useCallback(
    (input: ToastInput) => {
      const id = Date.now() + Math.random();
      setToasts((items) => [...items, { ...input, id }]);
      globalThis.setTimeout(() => dismiss(id), input.duration ?? 4000);
      return id;
    },
    [dismiss],
  );
  const api = useMemo(() => ({ dismiss, show }), [dismiss, show]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className={styles.viewport} data-od-slot="toast-viewport" data-od-portal="" aria-live="polite">
        {toasts.map((toast) => (
          <div className={styles.toast} data-od-slot="toast" data-tone={toast.tone ?? "neutral"} key={toast.id}>
            <div>
              <strong>{toast.title}</strong>
              {toast.description && <div className={styles.description}>{toast.description}</div>}
            </div>
            <button type="button" className={styles.close} aria-label="关闭通知" onClick={() => dismiss(toast.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast(): ToastApi {
  const value = useContext(ToastContext);
  if (!value) throw new Error("useToast must be used within ToastProvider");
  return value;
}
