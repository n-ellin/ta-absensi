import { X } from "lucide-react";
import { useEffect, useId, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  icon?: ReactNode;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  variant?: "confirm" | "dialog";
  footer?: ReactNode;
  children?: ReactNode;
}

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

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass =
    size === "lg"
      ? "ui-modal__dialog--lg"
      : size === "md"
        ? "ui-modal__dialog--md"
        : "ui-modal__dialog--sm";

  if (variant === "dialog") {
    return createPortal(
      <>
        <div className="modal-backdrop fade show ui-modal-backdrop" />
        <div
          className="modal fade show d-block ui-modal ui-modal--sheet"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={onClose}
        >
          <div
            className={`modal-dialog modal-dialog-centered ui-modal__dialog ${sizeClass}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content ui-modal__content">
              <div className="ui-modal__header">
                <div className="min-w-0">
                  <h2 id={titleId} className="ui-modal__title">
                    {title}
                  </h2>
                  {description && (
                    <p className="ui-modal__desc">{description}</p>
                  )}
                </div>
                <button
                  type="button"
                  className="ui-modal__close"
                  aria-label="Tutup modal"
                  onClick={onClose}
                >
                  <X size={18} />
                </button>
              </div>
              <div className="ui-modal__body">{children}</div>
              {footer && <div className="ui-modal__footer">{footer}</div>}
            </div>
          </div>
        </div>
      </>,
      document.body,
    );
  }

  return createPortal(
    <>
      <div className="modal-backdrop fade show ui-modal-backdrop" />
      <div
        className="modal fade show d-block ui-modal"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={onClose}
      >
        <div
          className={`modal-dialog modal-dialog-centered ui-modal__dialog ${sizeClass}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content ui-modal__content text-center p-4">
            {icon && (
              <div className="d-flex justify-content-center mb-2">{icon}</div>
            )}
            <h2 id={titleId} className="h6 fw-bold mb-1">
              {title}
            </h2>
            {description && (
              <p className="text-secondary small mb-3">{description}</p>
            )}
            {children && <div className="d-flex gap-2">{children}</div>}
            {footer && <div className="d-flex justify-content-end gap-2 mt-3">{footer}</div>}
          </div>
        </div>
      </div>
    </>,
    document.body,
  );
}
