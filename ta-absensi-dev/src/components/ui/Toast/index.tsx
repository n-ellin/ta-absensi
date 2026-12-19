import { create } from "zustand";

interface ToastState {
  message: string | null;
  variant: "success" | "danger";
  leaving: boolean;
  show: (message: string, variant?: "success" | "danger") => void;
}

let hideTimer: ReturnType<typeof setTimeout>;
let clearTimer: ReturnType<typeof setTimeout>;

export const useToast = create<ToastState>((set) => ({
  message: null,
  variant: "success",
  leaving: false,
  show: (message, variant = "success") => {
    clearTimeout(hideTimer);
    clearTimeout(clearTimer);
    set({ message, variant, leaving: false });
    hideTimer = setTimeout(() => set({ leaving: true }), 2800);
    clearTimer = setTimeout(() => set({ message: null, leaving: false }), 3000);
  },
}));

export function Toaster() {
  const { message, variant, leaving } = useToast();
  if (!message) return null;
  return (
    <div
      className={`toast-host position-fixed bottom-0 end-0 m-3 ${
        leaving ? "is-leaving" : "is-entering"
      }`}
      style={{ zIndex: "var(--z-toast)" }}
      role="status"
    >
      <div className={`alert alert-${variant} shadow-sm mb-0 py-2`}>{message}</div>
    </div>
  );
}
