import { create } from "zustand";

interface ToastState {
  message: string | null;
  variant: "success" | "danger";
  show: (message: string, variant?: "success" | "danger") => void;
}

export const useToast = create<ToastState>((set) => ({
  message: null,
  variant: "success",
  show: (message, variant = "success") => {
    set({ message, variant });
    setTimeout(() => set({ message: null }), 3000);
  },
}));

export function Toaster() {
  const { message, variant } = useToast();
  if (!message) return null;
  return (
    <div
      className="position-fixed bottom-0 end-0 m-3"
      style={{ zIndex: 2000 }}
      role="status"
    >
      <div className={`alert alert-${variant} shadow-sm mb-0 py-2`}>{message}</div>
    </div>
  );
}
