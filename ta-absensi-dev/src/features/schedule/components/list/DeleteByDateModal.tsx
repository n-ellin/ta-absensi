import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useState, type CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { useModalAction } from "../../hooks/useModalAction";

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
  const [dateError, setDateError] = useState<string | undefined>(undefined);
  const { saving, error, run } = useModalAction(onClose, "Gagal menghapus jadwal. Coba lagi.");

  const handleSubmit = async () => {
    if (!date) {
      setDateError("Tanggal target wajib diisi.");
      return;
    }
    await run(() => onConfirm(date, className));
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
      {error && <Alert className="mb-3">{error}</Alert>}
      <div className="ui-field mb-3">
        <label className="ui-field__label" htmlFor="delete-by-date">
          Tanggal target
        </label>
        <DatePicker
          id="delete-by-date"
          mode="single"
          value={date}
          onChange={(next) => {
            setDate(next);
            setDateError(undefined);
          }}
          error={dateError}
        />
      </div>
      <Dropdown
        label="Kelas"
        options={[
          { value: "", label: "Semua Kelas" },
          ...classes.map((value) => ({ value, label: value })),
        ]}
        value={className}
        onChange={setClassName}
      />
      <p className="text-secondary small mb-0">
        Hanya jadwal tanpa riwayat yang dihapus.
      </p>
    </Modal>
  );
}
