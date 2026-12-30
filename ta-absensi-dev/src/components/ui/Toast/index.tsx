import { create } from "zustand";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

export type ToastVariant = "success" | "danger" | "info" | "warning";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastProps {
  message: string;
  variant?: ToastVariant;
  action?: ToastAction;
  onClose?: () => void;
}

const ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export function Toast({
  message,
  variant = "success",
  action,
  onClose,
}: ToastProps) {
  const Icon = ICONS[variant];

  return (
    <div className={`ui-toast ui-toast--${variant}`} role="status">
      <span className="ui-toast__icon">
        <Icon size={16} aria-hidden="true" />
      </span>
      <span className="ui-toast__message">{message}</span>
      {action && (
        <button type="button" className="ui-toast__action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
      {onClose && (
        <button
          type="button"
          className="ui-toast__close"
          onClick={onClose}
          aria-label="Tutup notifikasi"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

interface ToastState {
  message: string | null;
  variant: ToastVariant;
  action?: ToastAction;
  leaving: boolean;
  show: (
    message: string,
    variant?: ToastVariant,
    action?: ToastAction,
  ) => void;
  dismiss: () => void;
}

let hideTimer: ReturnType<typeof setTimeout>;
let clearTimer: ReturnType<typeof setTimeout>;

export const useToast = create<ToastState>((set) => ({
  message: null,
  variant: "success",
  leaving: false,
  show: (message, variant = "success", action) => {
    clearTimeout(hideTimer);
    clearTimeout(clearTimer);
    set({ message, variant, action, leaving: false });
    hideTimer = setTimeout(() => set({ leaving: true }), 2800);
    clearTimer = setTimeout(
      () => set({ message: null, leaving: false, action: undefined }),
      3000,
    );
  },
  dismiss: () => {
    clearTimeout(hideTimer);
    clearTimeout(clearTimer);
    set({ message: null, leaving: false, action: undefined });
  },
}));

export function Toaster() {
  const { message, variant, action, leaving, dismiss } = useToast();
  if (!message) return null;

  return (
    <div
      className={`toast-host position-fixed end-0 me-3 ${
        leaving ? "is-leaving" : "is-entering"
      }`}
      style={{ top: "80px", zIndex: "var(--z-toast)" }}
    >
      <Toast
        message={message}
        variant={variant}
        action={action}
        onClose={dismiss}
      />
    </div>
  );
}
