import { Button } from "@/components/ui/Button";
import { useState } from "react";
import type { CSSProperties } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal/Modal";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import type { Holiday, HolidayDraft } from "../../interface/schedule";
import { useModalAction } from "../../hooks/useModalAction";
import { formatLongDate } from "../../utils/date";

export interface HolidayDialogProps {
  /** Null/undefined = mode tambah; terisi = mode ubah (tanggal terkunci). */
  holiday?: Holiday | null;
  onClose: () => void;
  onSave: (draft: HolidayDraft, id?: string) => Promise<void>;
}

// Inline style: bootstrap (unlayered) menimpa font-size/radius/padding/
// warna kelas Tailwind pada elemen <Button variant="custom" class="btn">.
const BTN_BASE = "btn d-inline-flex align-items-center gap-2";
const BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 14px",
  borderRadius: "10px",
} as CSSProperties;

export function HolidayDialog({ holiday, onClose, onSave }: HolidayDialogProps) {
  const isEdit = Boolean(holiday);
  const [date, setDate] = useState(holiday?.date ?? "");
  const [name, setName] = useState(holiday?.name ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { saving, error, errorCode, run } = useModalAction(
    onClose,
    "Gagal menyimpan hari libur. Coba lagi.",
  );
  // Duplikat tanggal (E4-Err-18) ditampilkan di bawah field Tanggal.
  const duplicate = errorCode === "SCHOOL_HOLIDAY_CONFLICT" && !isEdit;

  const handleSubmit = async () => {
    const next: Record<string, string> = {};
    if (!date) next.date = "Tanggal wajib diisi.";
    if (!name.trim()) next.name = "Nama hari libur wajib diisi.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    await run(() => onSave({ date, name: name.trim() }, holiday?.id));
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "Edit Hari Libur" : "Tambah Hari Libur"}
      description={
        isEdit
          ? "Ubah nama hari libur. Tanggal terkunci saat mode edit."
          : undefined
      }
      variant="dialog"
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className={BTN_BASE}
            style={{
              ...BTN_STYLE,
              color: "#282333",
              backgroundColor: "#fff",
              borderColor: isEdit ? "#D1C7D1" : "#282333",
              "--bs-btn-hover-bg": "#F9F5F5",
            }}
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button variant="custom"
            type="button"
            className={BTN_BASE}
            style={{
              ...BTN_STYLE,
              color: "#fff",
              backgroundColor: "#282333",
              borderColor: "#282333",
              "--bs-btn-hover-bg": "#3A3447",
            }}
            onClick={() => void handleSubmit()}
            disabled={saving}
          >
            {saving && (
              <span
                className="spinner-border spinner-border-sm"
                aria-hidden="true"
              />
            )}
            Simpan
          </Button>
        </>
      }
    >
      {error && !duplicate && <Alert className="mb-3">{error}</Alert>}
      {isEdit && holiday ? (
        <>
          <Input
            label="Tanggal"
            value={formatLongDate(holiday.date)}
            locked
            rightElement={<span className="px-3 small">Terkunci</span>}
          />
          <Input
            label="Nama Hari Libur"
            value={name}
            error={errors.name}
            onChange={(e) => setName(e.target.value)}
          />
          <Alert variant="info">
            Perubahan nama hari libur langsung diperbarui pada Banner Hari
            Libur di seluruh layar jadwal pengguna.
          </Alert>
        </>
      ) : (
        <>
          <div className="mb-3">
            <label className="ui-dropdown__label">Tanggal</label>
            <DatePicker
              value={date}
              error={errors.date ?? (duplicate ? error : undefined)}
              onChange={setDate}
            />
          </div>
          <Input
            label="Nama hari libur"
            value={name}
            error={errors.name}
            onChange={(e) => setName(e.target.value)}
          />
          <p className="text-[13px] text-[#282333] mb-0">
            Jadwal pelajaran tanpa riwayat pada tanggal ini dibatalkan.
          </p>
        </>
      )}
    </Modal>
  );
}
