import type { CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";
import { useModalAction } from "../../hooks/useModalAction";
import type { Holiday } from "../../interface/schedule";
import { formatShortDate } from "../../utils/date";
import { SummaryRow } from "../shared/SummaryRow";

const BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 16px",
  borderRadius: "10px",
};

export interface ToggleHolidayDialogProps {
  holiday: Holiday;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

/** Konfirmasi sebelum status libur berubah, karena jadwal hari itu ikut berubah (04-17). */
export function ToggleHolidayDialog({ holiday, onClose, onConfirm }: ToggleHolidayDialogProps) {
  const { saving, error, run } = useModalAction(onClose, "Gagal mengubah status hari libur. Coba lagi.");
  const verb = holiday.active ? "Nonaktifkan" : "Aktifkan";

  return (
    <Modal
      open
      onClose={onClose}
      title={`${verb} Hari Libur?`}
      variant="dialog"
      size="md"
      footer={
        <>
          <Button
            variant="custom"
            type="button"
            className="btn btn-outline-dark"
            style={BTN_STYLE}
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button
            variant="custom"
            type="button"
            className="btn btn-dark d-inline-flex align-items-center gap-2"
            style={BTN_STYLE}
            onClick={() => void run(() => onConfirm(holiday.id))}
            isLoading={saving}
          >
            {saving ? "Menyimpan..." : `Ya, ${verb}`}
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-3">{error}</Alert>}
      <div className="rounded-[10px] border border-[#E8E3E8] bg-[#F9F5F5] p-3 d-flex flex-column gap-1.5 mb-3">
        <SummaryRow label="Tanggal" value={`${holiday.dayName}, ${formatShortDate(holiday.date)}`} />
        <SummaryRow label="Nama Hari Libur" value={holiday.name} />
      </div>
      <Alert variant="warning">
        {holiday.active
          ? "Jadwal pelajaran pada tanggal ini dibuat kembali dari Pola Mingguan."
          : "Jadwal pelajaran tanpa riwayat pada tanggal ini dibatalkan."}
      </Alert>
    </Modal>
  );
}
