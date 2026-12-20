import type { ReactNode } from "react";
import { Modal } from "../Modal";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  icon?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "primary" | "danger";
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  icon,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  variant = "primary",
  loading = false,
}: ConfirmDialogProps) {
  const confirmClass =
    variant === "danger"
      ? "btn btn-danger py-2 fw-semibold flex-grow-1"
      : "btn btn-dark py-2 fw-semibold flex-grow-1";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      icon={icon}
    >
      <button
        type="button"
        className="btn btn-outline-secondary py-2 fw-semibold flex-grow-1"
        onClick={onClose}
        disabled={loading}
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        className={confirmClass}
        onClick={onConfirm}
        disabled={loading}
      >
        {loading && (
          <span
            className="spinner-border spinner-border-sm me-1"
            aria-hidden="true"
          />
        )}
        {confirmLabel}
      </button>
    </Modal>
  );
}
