import { Button } from "@/components/ui/Button";
import { useState } from "react";
import type { CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import type { PatternSlot } from "../../interface/schedule";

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

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3">
      <span className="text-xs text-[#514857]">{label}</span>
      <span className="text-xs fw-semibold text-[#282333]">{value}</span>
    </div>
  );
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
      <div className="rounded-[10px] border border-[#D98585] bg-[#FDF1F1] px-3 py-2.5">
        <p className="mb-0 text-xs text-[#8C2A2A]">
          Pola ini akan diubah statusnya menjadi Tidak Aktif. Jadwal harian
          masa depan tanpa riwayat absensi/jurnal akan dihapus otomatis,
          sementara jadwal masa lalu tetap utuh demi integritas rekap.
        </p>
      </div>
    </Modal>
  );
}
