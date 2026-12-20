import { useEffect, useId, type ReactNode } from "react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  icon?: ReactNode;
  title: string;
  description?: string;
  children?: ReactNode; // area isi / tombol konfirmasi
  footer?: ReactNode; // area tombol aksi (saat children = isi form)
  size?: "sm" | "md";
}

export function Modal({
  open,
  onClose,
  icon,
  title,
  description,
  children,
  footer,
  size = "sm",
}: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={onClose}
      >
        <div
          className={`modal-dialog modal-dialog-centered ${size === "md" ? "" : "modal-sm"}`}
          style={size === "md" ? { maxWidth: "520px" } : undefined}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content border-0 shadow text-center p-4">
            {icon && (
              <div className="d-flex justify-content-center mb-2">{icon}</div>
            )}
            <h2 id={titleId} className="h6 fw-bold mb-1">
              {title}
            </h2>
            {description && (
              <p className="text-secondary small mb-3">{description}</p>
            )}
            {children && (
              <div className={footer ? "text-start" : "d-flex gap-2"}>
                {children}
              </div>
            )}
            {footer && <div className="d-flex gap-2 mt-3">{footer}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
