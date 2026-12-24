import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useState, type CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Input } from "@/components/ui/Input";
import { TimeInput } from "@/components/ui/TimeInput";
import { useModalAction } from "../../hooks/useModalAction";
import { parseTime, todayIso } from "../../utils/date";

export interface AddActivityModalProps {
  classes: string[];
  onClose: () => void;
  onConfirm: (draft: {
    date: string;
    name: string;
    timeStart: string;
    timeEnd: string;
    className: string;
  }) => Promise<void>;
}

const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 14px",
  borderRadius: "10px",
};

export function AddActivityModal({
  classes,
  onClose,
  onConfirm,
}: AddActivityModalProps) {
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [timeStart, setTimeStart] = useState("07.00");
  const [timeEnd, setTimeEnd] = useState("09.00");
  const [className, setClassName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { saving, error, run } = useModalAction(onClose, "Gagal menyimpan kegiatan. Coba lagi.");

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!date) next.date = "Tanggal wajib diisi.";
    else if (date < todayIso()) next.date = "Tanggal tidak boleh sebelum hari ini";
    if (!name.trim()) next.name = "Nama kegiatan wajib diisi.";
    const start = parseTime(timeStart);
    const end = parseTime(timeEnd);
    if (start === null) next.timeStart = "Format jam tidak valid (HH:MM).";
    if (end === null) next.timeEnd = "Format jam tidak valid (HH:MM).";
    if (start !== null && end !== null && start >= end) {
      next.timeEnd = "Jam mulai harus sebelum jam selesai";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await run(() =>
      onConfirm({
        date,
        name: name.trim(),
        timeStart,
        timeEnd,
        className: className || "Semua Kelas",
      }),
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Tambah Kegiatan Sekolah Khusus"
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
            className="btn btn-dark"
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
            Simpan Kegiatan
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-3">{error}</Alert>}
      <div className="ui-field mb-3">
        <label className="ui-field__label" htmlFor="add-activity-date">
          Tanggal
        </label>
        <DatePicker
          id="add-activity-date"
          mode="single"
          value={date}
          onChange={(next) => {
            setDate(next);
            setErrors((prev) => ({ ...prev, date: "" }));
          }}
          error={errors.date}
        />
      </div>
      <Input
        label="Nama kegiatan"
        placeholder="Upacara Bendera"
        value={name}
        error={errors.name}
        onChange={(e) => setName(e.target.value)}
      />
      <TimeInput
        label="Jam mulai"
        value={timeStart}
        error={errors.timeStart}
        onChange={setTimeStart}
      />
      <TimeInput
        label="Jam selesai"
        value={timeEnd}
        error={errors.timeEnd}
        onChange={setTimeEnd}
      />
      <Dropdown
        label="Kelas peserta"
        options={[
          { value: "", label: "Semua kelas aktif" },
          ...classes.map((value) => ({ value, label: value })),
        ]}
        value={className}
        error={errors.className}
        onChange={setClassName}
      />
    </Modal>
  );
}
