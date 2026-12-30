import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  icon?: ReactNode;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  /** "start": konfirmasi rata kiri dengan ikon di samping judul. "drawer": panel samping kanan. */
  variant?: "confirm" | "start" | "dialog" | "drawer";
  footer?: ReactNode;
  children?: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

export function Modal({
  open,
  onClose,
  icon,
  title,
  description,
  size = "sm",
  variant = "confirm",
  footer,
  children,
}: ModalProps) {
  const titleId = useId();
  const root = useRef<HTMLDivElement>(null);

  // Fokus masuk ke modal saat dibuka dan kembali ke tombol pembukanya saat ditutup.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    if (!root.current?.contains(opener)) root.current?.focus();
    return () => opener?.focus?.();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const el = root.current;
      // Modal bertumpuk: hanya yang paling atas yang menanggapi.
      const stack = document.querySelectorAll(".ui-modal");
      if (!el || stack[stack.length - 1] !== el) return;
      if (e.key === "Escape" && !el.querySelector(":popover-open")) onClose();
      if (e.key !== "Tab") return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((item) => item.offsetParent !== null);
      const active = document.activeElement;
      const [first, last] = [items[0], items[items.length - 1]];
      const edge = e.shiftKey ? first : last;
      if (items.length && active !== edge && active !== el && el.contains(active)) return;
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const drawer = variant === "drawer";
  const closeButton = (
    <button type="button" className="ui-modal__close" aria-label={drawer ? "Tutup panel" : "Tutup modal"} onClick={onClose}>
      <X size={18} />
    </button>
  );

  const content = {
    confirm: () => (
      <div className="modal-content ui-modal__content text-center p-4">
        {icon && <div className="d-flex justify-content-center mb-2">{icon}</div>}
        <h2 id={titleId} className="h6 fw-bold mb-1">{title}</h2>
        {description && <p className="text-secondary small mb-3">{description}</p>}
        {children && <div className="d-flex gap-2">{children}</div>}
        {footer && <div className="d-flex justify-content-end gap-2 mt-3">{footer}</div>}
      </div>
    ),
    start: () => (
      <div className="modal-content ui-modal__content ui-modal__content--start">
        <div className="ui-modal__head">
          {icon}
          <h2 id={titleId} className="ui-modal__title">{title}</h2>
        </div>
        {description && <p className="ui-modal__desc">{description}</p>}
        {children}
        {footer && <div className="ui-modal__actions">{footer}</div>}
      </div>
    ),
    dialog: () => (
      <div className="modal-content ui-modal__content">
        <div className="ui-modal__header">
          <div className="min-w-0">
            <h2 id={titleId} className="ui-modal__title">{title}</h2>
            {description && <p className="ui-modal__desc">{description}</p>}
          </div>
          {closeButton}
        </div>
        <div className="ui-modal__body">{children}</div>
        {footer && <div className="ui-modal__footer">{footer}</div>}
      </div>
    ),
    drawer: () => (
      <>
        <div className="ui-modal__header align-items-center">
          <div className="ui-modal__head mb-0 min-w-0">
            {icon}
            <h2 id={titleId} className="ui-modal__title">{title}</h2>
          </div>
          {closeButton}
        </div>
        {children}
        {footer && <div className="ui-modal__footer">{footer}</div>}
      </>
    ),
  }[variant]();

  return createPortal(
    <>
      <div className="modal-backdrop fade show ui-modal-backdrop" />
      <div
        ref={root}
        className={`modal fade show d-block ui-modal${drawer ? " ui-modal--drawer" : ""}`}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={onClose}
      >
        <div
          className={drawer ? "ui-modal__drawer presence-drawer is-entering" : `modal-dialog modal-dialog-centered ui-modal__dialog ui-modal__dialog--${size}`}
          onClick={(e) => e.stopPropagation()}
        >
          {content}
        </div>
      </div>
    </>,
    document.body,
  );
}
