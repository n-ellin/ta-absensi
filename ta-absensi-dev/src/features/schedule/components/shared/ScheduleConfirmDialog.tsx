import { Button } from "@/components/ui/Button";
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
}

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
}: ScheduleConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      variant="confirm"
    >
      <Button variant="custom"
        type="button"
        className="btn btn-outline-secondary w-100"
        onClick={onClose}
        disabled={loading}
      >
        {cancelLabel}
      </Button>
      <Button variant="custom"
        type="button"
        className={`btn w-100 ${variant === "danger" ? "btn-danger" : "btn-dark"}`}
        onClick={onConfirm}
        disabled={loading}
      >
        {confirmLabel}
      </Button>
    </Modal>
  );
}
