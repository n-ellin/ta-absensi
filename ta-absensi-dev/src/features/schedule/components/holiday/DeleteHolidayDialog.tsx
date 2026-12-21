import { Button } from "@/components/ui/Button";
import { useState } from "react";
import type { CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import type { Holiday } from "../../interface/schedule";
import { formatShortDate } from "../../utils/date";
import { holidaySourceLabel } from "../../services/holidayService";

// Inline style: bootstrap (unlayered) menimpa font-size/radius/padding/
// warna kelas Tailwind pada elemen <Button variant="custom" class="btn">.
const CANCEL_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 16px",
  borderRadius: "10px",
  color: "#282333",
  backgroundColor: "#fff",
  borderColor: "#D1C7D1",
  "--bs-btn-hover-bg": "#F9F5F5",
} as CSSProperties;

const DANGER_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 18px",
  borderRadius: "10px",
  border: "0",
  backgroundColor: "#B82E2E",
  color: "#fff",
  "--bs-btn-hover-bg": "#9C2626",
} as CSSProperties;

export interface DeleteHolidayDialogProps {
  holiday: Holiday;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3">
      <span className="text-xs text-[#807583]">{label}</span>
      <span className="text-xs fw-semibold text-[#282333]">{value}</span>
    </div>
  );
}

export function DeleteHolidayDialog({
  holiday,
  onClose,
  onConfirm,
}: DeleteHolidayDialogProps) {
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onConfirm(holiday.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Hapus Hari Libur Sekolah?"
      description="Hanya hari libur internal bersumber Sekolah yang dapat dihapus permanen."
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className="btn d-inline-flex align-items-center gap-2"
            style={CANCEL_BTN_STYLE}
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button variant="custom"
            type="button"
            className="btn d-inline-flex align-items-center gap-2"
            style={DANGER_BTN_STYLE}
            onClick={() => void handleConfirm()}
            disabled={saving}
          >
            {saving && (
              <span
                className="spinner-border spinner-border-sm me-1"
                aria-hidden="true"
              />
            )}
            Hapus Permanen
          </Button>
        </>
      }
    >
      <div className="rounded-[10px] border border-[#E8E3E8] bg-[#F9F5F5] p-3 d-flex flex-column gap-1.5 mb-3">
        <SummaryRow
          label="Tanggal"
          value={`${holiday.dayName}, ${formatShortDate(holiday.date)}`}
        />
        <SummaryRow label="Nama Hari Libur" value={holiday.name} />
        <SummaryRow label="Sumber" value={holidaySourceLabel(holiday.source)} />
      </div>
      <div className="rounded-[10px] border border-[#D98585] bg-[#FDF1F1] px-3 py-2.5">
        <p className="mb-0 text-xs text-[#9E2A2A]">
          Menghapus hari libur ini akan otomatis men-generate kembali jadwal
          pelajaran harian dari Pola Mingguan untuk tanggal tersebut.
        </p>
      </div>
    </Modal>
  );
}
