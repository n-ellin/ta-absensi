import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { useState, type CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { TimeInput } from "@/components/ui/TimeInput";
import { useModalAction } from "../../hooks/useModalAction";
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

const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 14px",
  borderRadius: "10px",
};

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
  const { saving, error, run } = useModalAction(onClose, "Gagal menyimpan perubahan. Coba lagi.");

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!date) next.date = "Tanggal wajib diisi.";
    const start = parseTime(timeStart);
    const end = parseTime(timeEnd);
    if (start === null) next.timeStart = "Format jam tidak valid (HH:MM).";
    if (end === null) next.timeEnd = "Format jam tidak valid (HH:MM).";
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
    await run(() =>
      onSave(item.id, {
        date,
        timeStart,
        timeEnd,
        className,
        subject,
        teacher,
        updatedAt: item.updatedAt,
      }),
    );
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
            Simpan
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-3">{error}</Alert>}
      <div className="row gx-3">
        <div className="col-12">
          <div className="ui-field mb-3">
            <label className="ui-field__label" htmlFor="edit-schedule-date">
              Tanggal
            </label>
            <DatePicker
              id="edit-schedule-date"
              mode="single"
              value={date}
              onChange={(next) => {
                setDate(next);
                setErrors((prev) => ({ ...prev, date: "" }));
              }}
              error={errors.date}
            />
          </div>
        </div>
        <div className="col-sm-6">
          <TimeInput
            label="Jam mulai"
            value={timeStart}
            error={errors.timeStart}
            onChange={setTimeStart}
          />
        </div>
        <div className="col-sm-6">
          <TimeInput
            label="Jam selesai"
            value={timeEnd}
            error={errors.timeEnd}
            onChange={setTimeEnd}
          />
        </div>
        <div className="col-12">
          <Dropdown
            label="Kelas"
            options={classes.map((value) => ({ value, label: value }))}
            value={className}
            error={errors.className}
            onChange={setClassName}
          />
        </div>
        <div className="col-12">
          <Dropdown
            label="Mata pelajaran"
            options={subjects.map((value) => ({ value, label: value }))}
            value={subject}
            error={errors.subject}
            onChange={setSubject}
          />
        </div>
        <div className="col-12">
          <Dropdown
            label="Guru"
            options={teachers.map((value) => ({ value, label: value }))}
            value={teacher}
            error={errors.teacher}
            onChange={setTeacher}
          />
          {teacher && (
            <p className="text-secondary small mb-0">{emailOf(teacher)}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}
