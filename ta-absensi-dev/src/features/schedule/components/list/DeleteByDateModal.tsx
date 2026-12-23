import { Button } from "@/components/ui/Button";
import { useState, type CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/Input";

export interface DeleteByDateModalProps {
  classes: string[];
  defaultDate?: string;
  onClose: () => void;
  onConfirm: (date: string, className: string) => Promise<number>;
}

const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 14px",
  borderRadius: "10px",
};

export function DeleteByDateModal({
  classes,
  defaultDate,
  onClose,
  onConfirm,
}: DeleteByDateModalProps) {
  const [date, setDate] = useState(defaultDate ?? "");
  const [className, setClassName] = useState("");
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!date) {
      setError("Tanggal target wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      await onConfirm(date, className);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Hapus Jadwal Pelajaran per Tanggal"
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
            Batal
          </Button>
          <Button variant="custom"
            type="button"
            className="btn btn-danger"
            style={DIALOG_BTN_STYLE}
            onClick={() => void handleSubmit()}
            disabled={saving}
          >
            {saving && (
              <span
                className="spinner-border spinner-border-sm me-1"
                aria-hidden="true"
              />
            )}
            Hapus Jadwal Tanpa Riwayat
          </Button>
        </>
      }
    >
      <Input
        label="Tanggal target"
        type="date"
        value={date}
        error={error}
        onChange={(e) => {
          setDate(e.target.value);
          setError(undefined);
        }}
      />
      <Select
        label="Kelas"
        options={[
          { value: "", label: "Semua Kelas" },
          ...classes.map((value) => ({ value, label: value })),
        ]}
        value={className}
        onChange={(e) => setClassName(e.target.value)}
      />
      <p className="text-secondary small mb-0">
        Hanya jadwal tanpa riwayat yang dihapus.
      </p>
    </Modal>
  );
}
