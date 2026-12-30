import type { CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";
import { useModalAction } from "../../hooks/useModalAction";
import type { ScheduleItem } from "../../interface/schedule";
import { formatFullDate } from "../../utils/date";

export interface RevertActivityDialogProps {
  item: ScheduleItem;
  onClose: () => void;
  onConfirm: (item: ScheduleItem) => Promise<void>;
}

const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 16px",
  borderRadius: "10px",
};

export function RevertActivityDialog({ item, onClose, onConfirm }: RevertActivityDialogProps) {
  const { saving, error, errorCode, run } = useModalAction(
    onClose,
    "Gagal mengembalikan jadwal pelajaran. Coba lagi.",
  );
  const inUse = errorCode === "SCHOOL_ACTIVITY_IN_USE";

  return (
    <Modal
      open
      onClose={onClose}
      title="Kembalikan ke jadwal pelajaran?"
      variant="dialog"
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className="btn btn-outline-secondary"
            style={DIALOG_BTN_STYLE}
            onClick={onClose}
            disabled={saving}
          >
            {inUse ? "Tutup" : "Batal"}
          </Button>
          {!inUse && (
            <Button variant="custom"
              type="button"
              className="btn btn-dark"
              style={DIALOG_BTN_STYLE}
              onClick={() => void run(() => onConfirm(item))}
              disabled={saving}
            >
              {saving && (
                <span className="spinner-border spinner-border-sm me-1" aria-hidden="true" />
              )}
              Kembalikan
            </Button>
          )}
        </>
      }
    >
      <div className="rounded-[10px] border border-[#E8E3E8] bg-[#F9F5F5] p-3 d-flex flex-column gap-1 mb-3 text-[13px]">
        <strong>{item.subject}</strong>
        <span>
          {formatFullDate(item.date)}, {item.timeLabel}
        </span>
      </div>
      {inUse ? (
        <Alert variant="warning">
          Kegiatan sudah memiliki data peserta/absensi, tidak dapat dikembalikan
        </Alert>
      ) : (
        <>
          {error && <Alert className="mb-3">{error}</Alert>}
          <Alert variant="warning">
            Jadwal akan kembali menampilkan mata pelajaran semula. Nama kegiatan akan dihapus. Semua
            jadwal lain dalam kegiatan ini ikut dikembalikan.
          </Alert>
        </>
      )}
    </Modal>
  );
}
