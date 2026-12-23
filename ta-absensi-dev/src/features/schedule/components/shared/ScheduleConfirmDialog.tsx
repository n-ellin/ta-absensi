import { Button } from "@/components/ui/Button";
import type { CSSProperties, ReactNode } from "react";
import { Modal } from "@/components/ui/Modal/Modal";

export interface ScheduleConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  loading?: boolean;
  /** Terisi = modal berjudul kiri dengan isi dan tombol di kaki modal. */
  children?: ReactNode;
}

const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 16px",
  borderRadius: "10px",
};

export function ScheduleConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  variant = "default",
  loading = false,
  children,
}: ScheduleConfirmDialogProps) {
  const btnWidth = children ? "" : "w-100";
  const btnStyle = children ? DIALOG_BTN_STYLE : undefined;
  const actions = (
    <>

      <Button variant="custom"
        type="button"
        className={`btn btn-outline-secondary ${btnWidth}`}
        style={btnStyle}
        onClick={onClose}
        disabled={loading}
      >
        {cancelLabel}
      </Button>
      <Button variant="custom"
        type="button"
        className={`btn ${btnWidth} ${variant === "danger" ? "btn-danger" : "btn-dark"}`}
        style={btnStyle}
        onClick={onConfirm}
        disabled={loading}
      >
        {confirmLabel}
      </Button>
    </>
  );

  if (children)
    return (
      <Modal
        open={open}
        onClose={onClose}
        title={title}
        description={description}
        size="md"
        variant="dialog"
        footer={actions}
      >
        {children}
      </Modal>
    );

  return (
    <Modal open={open} onClose={onClose} title={title} description={description}>
      {actions}
    </Modal>
  );
}
