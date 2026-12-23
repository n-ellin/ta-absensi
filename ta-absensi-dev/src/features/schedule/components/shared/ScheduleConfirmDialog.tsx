import { Button } from "@/components/ui/Button";
import type { CSSProperties, ReactNode } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal/Modal";
import { useModalAction } from "../../hooks/useModalAction";

export interface ScheduleConfirmDialogProps {
  onClose: () => void;
  onConfirm: () => Promise<unknown>;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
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
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  variant = "default",
  children,
}: ScheduleConfirmDialogProps) {
  const { saving, error, run } = useModalAction(onClose, "Permintaan gagal diproses. Coba lagi.");
  const btnWidth = children ? "" : "w-100";
  const btnStyle = children ? DIALOG_BTN_STYLE : undefined;
  const actions = (
    <>

      <Button variant="custom"
        type="button"
        className={`btn btn-outline-secondary ${btnWidth}`}
        style={btnStyle}
        onClick={onClose}
        disabled={saving}
      >
        {cancelLabel}
      </Button>
      <Button variant="custom"
        type="button"
        className={`btn ${btnWidth} ${variant === "danger" ? "btn-danger" : "btn-dark"}`}
        style={btnStyle}
        onClick={() => void run(onConfirm)}
        disabled={saving}
      >
        {saving && (
          <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
        )}
        {confirmLabel}
      </Button>
    </>
  );

  if (children)
    return (
      <Modal
        open
        onClose={onClose}
        title={title}
        description={description}
        size="md"
        variant="dialog"
        footer={actions}
      >
        {error && <Alert className="mb-3">{error}</Alert>}
        {children}
      </Modal>
    );

  return (
    <Modal open onClose={onClose} title={title} description={description}>
      <div className="w-100">
        {error && <Alert className="mb-3 text-start">{error}</Alert>}
        <div className="d-flex gap-2">{actions}</div>
      </div>
    </Modal>
  );
}
