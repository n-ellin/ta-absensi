import { Button } from "@/components/ui/Button";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { usePresence } from "@/hooks/usePresence";

type Props = {
  title: string;
  icon: ReactNode;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
  drawer?: boolean;
  wide?: boolean;
};
export function Dialog({
  title,
  icon,
  onClose,
  children,
  drawer,
  wide,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(true);
  const { mounted, state } = usePresence(open);
  const close = () => setOpen(false);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    if (!mounted) onClose();
  }, [mounted, onClose]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={"ac-overlay presence-backdrop is-" + state}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section
        className={
          (drawer
            ? "ac-drawer presence-drawer"
            : "md-modal ac-modal presence-dialog") +
          (wide ? " ac-wide" : "") +
          " is-" +
          state
        }
      >
        <header className="ac-heading">
          {icon}
          <h2 className="md-modal__title">{title}</h2>
          {drawer && (
            <Button variant="custom" type="button" aria-label="Tutup panel" onClick={close}>
              ×
            </Button>
          )}
        </header>
        {children(close)}
      </section>
    </dialog>
  );
}

export function Actions({
  close,
  confirm,
  label,
  danger,
  disabled,
}: {
  close: () => void;
  confirm?: () => void;
  label?: string;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <footer className="md-form-actions">
      <Button variant="custom" type="button" className="md-btn md-btn--outline" onClick={close}>
        {confirm ? "Batal" : "Tutup"}
      </Button>
      {confirm && (
        <Button variant="custom"
          type="button"
          className={"md-btn " + (danger ? "ac-danger" : "md-btn--primary")}
          onClick={confirm}
          disabled={disabled}
        >
          {label}
        </Button>
      )}
    </footer>
  );
}
