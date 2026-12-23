import { Button } from "@/components/ui/Button";
import { useState } from "react";
import type { CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal/Modal";
import type { PatternSlot } from "../../interface/schedule";
import { SummaryRow } from "../shared/SummaryRow";

// Inline style: bootstrap (unlayered) menimpa font-size/radius/padding/
// warna kelas Tailwind pada elemen <Button variant="custom" class="btn">.
const CANCEL_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 16px",
  borderRadius: "10px",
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

export interface NonaktifSlotDialogProps {
  slot: PatternSlot;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function NonaktifSlotDialog({
  slot,
  onClose,
  onConfirm,
}: NonaktifSlotDialogProps) {
  const [saving, setSaving] = useState(false);

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onConfirm(slot.id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const clock = (value: string) => value.replace(".", ":");

  return (
    <Modal
      open
      onClose={onClose}
      title="Nonaktifkan Pola Jadwal Mingguan?"
      description="Konfirmasi penonaktifan slot pola mingguan berikut:"
      variant="dialog"
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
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
            Nonaktifkan Pola
          </Button>
        </>
      }
    >
      <div className="rounded-[10px] border border-[#E8E3E8] bg-[#F9F5F5] p-3 d-flex flex-column gap-1.5 mb-3">
        <SummaryRow
          label="Hari & Jam"
          value={`${slot.day}, ${clock(slot.timeStart)} – ${clock(slot.timeEnd)}`}
        />
        <SummaryRow label="Kelas" value={slot.className} />
        <SummaryRow label="Mata Pelajaran" value={slot.subject} />
        <SummaryRow label="Guru Pengampu" value={slot.teacher} />
      </div>
      <Alert>
        Pola ini akan diubah statusnya menjadi Tidak Aktif. Jadwal harian
        masa depan tanpa riwayat absensi/jurnal akan dihapus otomatis,
        sementara jadwal masa lalu tetap utuh demi integritas rekap.
      </Alert>
    </Modal>
  );
}
