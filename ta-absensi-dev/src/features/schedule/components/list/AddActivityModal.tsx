import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/Input";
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
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!date) next.date = "Tanggal wajib diisi.";
    else if (date < todayIso()) next.date = "Tanggal tidak boleh sebelum hari ini";
    if (!name.trim()) next.name = "Nama kegiatan wajib diisi.";
    const start = parseTime(timeStart);
    const end = parseTime(timeEnd);
    if (start === null) next.timeStart = "Format jam tidak valid (HH.MM).";
    if (end === null) next.timeEnd = "Format jam tidak valid (HH.MM).";
    if (start !== null && end !== null && start >= end) {
      next.timeEnd = "Jam mulai harus sebelum jam selesai";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onConfirm({
        date,
        name: name.trim(),
        timeStart,
        timeEnd,
        className: className || "Semua Kelas",
      });
      onClose();
    } finally {
      setSaving(false);
    }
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
            className="btn btn-outline-secondary flex-grow-1 py-2 fw-semibold"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button variant="custom"
            type="button"
            className="btn btn-dark flex-grow-1 py-2 fw-semibold"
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
      <div className="row g-2">
        <div className="col-sm-6">
          <Input
            label="Tanggal"
            type="date"
            value={date}
            error={errors.date}
            onChange={(e) => {
              setDate(e.target.value);
              setErrors((prev) => ({ ...prev, date: "" }));
            }}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-6">
          <Input
            label="Nama kegiatan"
            placeholder="Upacara Bendera"
            value={name}
            error={errors.name}
            onChange={(e) => setName(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-3">
          <Input
            label="Jam mulai"
            placeholder="07.00"
            value={timeStart}
            error={errors.timeStart}
            onChange={(e) => setTimeStart(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-3">
          <Input
            label="Jam selesai"
            placeholder="09.00"
            value={timeEnd}
            error={errors.timeEnd}
            onChange={(e) => setTimeEnd(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-6">
          <Select
            label="Kelas peserta"
            options={[
              { value: "", label: "Semua kelas aktif (12)" },
              ...classes.map((value) => ({ value, label: value })),
            ]}
            value={className}
            error={errors.className}
            onChange={(e) => setClassName(e.target.value)}
            className="mb-2"
          />
        </div>
      </div>
    </Modal>
  );
}
