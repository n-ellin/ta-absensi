import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/Toast";
import { getErrorMessage } from "../../hooks/useScheduleList";
import { Input } from "@/components/ui/Input";
import type { ScheduleItem } from "../../interface/schedule";
import { emailOf } from "../../services/scheduleService";
import { parseTime } from "../../utils/date";

export interface EditScheduleModalProps {
  item: ScheduleItem;
  classes: string[];
  subjects: string[];
  teachers: string[];
  onClose: () => void;
  onSave: (
    id: string,
    patch: {
      date: string;
      timeStart: string;
      timeEnd: string;
      className: string;
      subject: string;
      teacher: string;
      updatedAt?: string;
    },
  ) => Promise<void>;
}

export function EditScheduleModal({
  item,
  classes,
  subjects,
  teachers,
  onClose,
  onSave,
}: EditScheduleModalProps) {
  const [date, setDate] = useState(item.date);
  const [timeStart, setTimeStart] = useState(item.timeStart);
  const [timeEnd, setTimeEnd] = useState(item.timeEnd);
  const [className, setClassName] = useState(item.className);
  const [subject, setSubject] = useState(item.subject);
  const [teacher, setTeacher] = useState(item.teacher);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!date) next.date = "Tanggal wajib diisi.";
    const start = parseTime(timeStart);
    const end = parseTime(timeEnd);
    if (start === null) next.timeStart = "Format jam tidak valid (HH.MM).";
    if (end === null) next.timeEnd = "Format jam tidak valid (HH.MM).";
    if (start !== null && end !== null && start >= end) {
      next.timeEnd = "Jam mulai harus sebelum jam selesai";
    }
    if (!className) next.className = "Kelas wajib dipilih.";
    if (!subject) next.subject = "Mata pelajaran wajib dipilih.";
    if (!teacher) next.teacher = "Guru wajib dipilih.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(item.id, {
        date,
        timeStart,
        timeEnd,
        className,
        subject,
        teacher,
        updatedAt: item.updatedAt,
      });
      onClose();
    } catch (err) {
      useToast.getState().show(getErrorMessage(err, "Gagal menyimpan perubahan."), "danger");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Ubah jadwal"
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
            Simpan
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
            onChange={(e) => setDate(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-3">
          <Input
            label="Jam mulai"
            placeholder="08.40"
            value={timeStart}
            error={errors.timeStart}
            onChange={(e) => setTimeStart(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-3">
          <Input
            label="Jam selesai"
            placeholder="09.25"
            value={timeEnd}
            error={errors.timeEnd}
            onChange={(e) => setTimeEnd(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-6">
          <Select
            label="Kelas"
            options={classes.map((value) => ({ value, label: value }))}
            value={className}
            error={errors.className}
            onChange={(e) => setClassName(e.target.value)}
            className="mb-2"
          />
        </div>
        <div className="col-sm-6">
          <Select
            label="Mata pelajaran"
            options={subjects.map((value) => ({ value, label: value }))}
            value={subject}
            error={errors.subject}
            onChange={(e) => setSubject(e.target.value)}
            className="mb-2"
          />
        </div>
        <div className="col-12">
          <Select
            label="Guru"
            options={teachers.map((value) => ({ value, label: value }))}
            value={teacher}
            error={errors.teacher}
            onChange={(e) => setTeacher(e.target.value)}
            className="mb-1"
          />
          {teacher && (
            <p className="text-secondary small mb-0">{emailOf(teacher)}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
