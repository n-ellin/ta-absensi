import { Button } from "@/components/ui/Button";
import { useState } from "react";
import type { CSSProperties } from "react";
import { Modal } from "@/components/ui/Modal/Modal";
import { useToast } from "@/components/ui/Toast";
import { getErrorMessage } from "../../hooks/useScheduleList";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/select";
import {
  PATTERN_DAYS,
  type PatternDay,
  type PatternSlot,
  type PatternSlotDraft,
} from "../../interface/schedule";
import { patternTeacherOption } from "../../services/patternService";
import { parseTime, todayIso } from "../../utils/date";

export interface PatternSlotDialogProps {
  /** Null/undefined = mode tambah; terisi = mode ubah. */
  slot?: PatternSlot | null;
  classes: string[];
  subjects: string[];
  teachers: string[];
  onClose: () => void;
  onSave: (draft: PatternSlotDraft) => Promise<void>;
}

// Inline style: bootstrap (unlayered) menimpa font-size/radius/padding
// kelas Tailwind pada elemen <Button variant="custom" class="btn">.
const DIALOG_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 600,
  padding: "8px 14px",
  borderRadius: "10px",
} as CSSProperties;

export function PatternSlotDialog({
  slot,
  classes,
  subjects,
  teachers,
  onClose,
  onSave,
}: PatternSlotDialogProps) {
  const isEdit = Boolean(slot);
  const [day, setDay] = useState<PatternDay>(slot?.day ?? "Senin");
  const [timeStart, setTimeStart] = useState(slot?.timeStart ?? "07.00");
  const [timeEnd, setTimeEnd] = useState(slot?.timeEnd ?? "08.30");
  const [className, setClassName] = useState(slot?.className ?? "");
  const [subject, setSubject] = useState(slot?.subject ?? "");
  const [teacher, setTeacher] = useState(slot?.teacher ?? "");
  const [effectiveFrom, setEffectiveFrom] = useState(
    slot?.effectiveFrom ?? todayIso(),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    const start = parseTime(timeStart);
    const end = parseTime(timeEnd);
    if (start === null) next.timeStart = "Format jam tidak valid (HH.MM).";
    if (end === null) next.timeEnd = "Format jam tidak valid (HH.MM).";
    if (start !== null && end !== null && start >= end) {
      next.timeStart = "Jam mulai harus sebelum jam selesai";
      next.timeEnd = "Jam selesai harus lebih besar dari jam mulai";
    }
    if (!className) next.className = "Kelas wajib dipilih.";
    if (!subject) next.subject = "Mata pelajaran wajib dipilih.";
    if (!teacher) next.teacher = "Guru pengampu wajib dipilih.";
    if (isEdit) {
      if (!effectiveFrom) next.effectiveFrom = "Tanggal wajib diisi.";
      else if (effectiveFrom < todayIso())
        next.effectiveFrom = "Tanggal tidak boleh sebelum hari ini.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(
        {
          day,
          timeStart,
          timeEnd,
          className,
          subject,
          teacher,
          ...(isEdit ? { effectiveFrom, updatedAt: slot?.updatedAt } : {}),
        },
        slot?.id,
      );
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
      title={
        isEdit && slot
          ? `Edit Pola Mingguan — ${slot.className}, ${slot.day}`
          : "Tambah Slot Pola Mingguan"
      }
      description={
        isEdit
          ? "Perbarui guru pengampu, jam, atau mata pelajaran untuk slot pola rutin."
          : undefined
      }
      variant="dialog"
      size="md"
      footer={
        <>
          <Button variant="custom"
            type="button"
            className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
            style={DIALOG_BTN_STYLE}
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </Button>
          <Button variant="custom"
            type="button"
            className="btn btn-dark d-inline-flex align-items-center gap-2"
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
            Simpan Perubahan
          </Button>
        </>
      }
    >
      <Select
        label="Hari"
        options={PATTERN_DAYS.map((value) => ({ value, label: value }))}
        value={day}
        onChange={(e) => setDay(e.target.value as PatternDay)}
        className="mb-2"
      />
      <div className="row g-2">
        <div className="col-sm-6">
          <Input
            label={isEdit ? "Jam Mulai" : "Jam mulai"}
            placeholder="07.00"
            value={timeStart}
            error={errors.timeStart}
            onChange={(e) => setTimeStart(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
        <div className="col-sm-6">
          <Input
            label={isEdit ? "Jam Selesai" : "Jam selesai"}
            placeholder="08.30"
            value={timeEnd}
            error={errors.timeEnd}
            onChange={(e) => setTimeEnd(e.target.value)}
            wrapperClassName="mb-2"
          />
        </div>
      </div>
      <Select
        label={isEdit ? "Kelas (TA Aktif)" : "Kelas"}
        options={classes.map((value) => ({ value, label: value }))}
        value={className}
        error={errors.className}
        onChange={(e) => setClassName(e.target.value)}
        className="mb-2"
      />
      <Select
        label={isEdit ? "Mata Pelajaran" : "Mata pelajaran"}
        options={subjects.map((value) => ({ value, label: value }))}
        value={subject}
        error={errors.subject}
        onChange={(e) => setSubject(e.target.value)}
        className="mb-2"
      />
      <Select
        label={isEdit ? "Guru Pengampu" : "Guru pengampu"}
        options={teachers.map((value) => ({
          value,
          label: patternTeacherOption(value),
        }))}
        value={teacher}
        error={errors.teacher}
        onChange={(e) => setTeacher(e.target.value)}
        className="mb-2"
      />
      {isEdit ? (
        <>
          <Input
            label="Tanggal Mulai Efektif"
            type="date"
            value={effectiveFrom}
            min={todayIso()}
            error={errors.effectiveFrom}
            onChange={(e) => setEffectiveFrom(e.target.value)}
            wrapperClassName="mb-2"
          />
          <div className="rounded-[10px] border border-[var(--color-info-border-soft)] bg-[var(--color-info-bg-soft)] px-3 py-2.5">
            <p className="mb-0 text-xs text-[var(--color-info-strong)]">
              Jadwal masa lalu (date &lt; today) dan jadwal hari ini yang sudah
              memiliki absensi/kehadiran guru/jurnal tidak akan diubah demi
              integritas rekap.
            </p>
          </div>
        </>
      ) : (
        <p className="text-[12px] text-[var(--color-text-subtle)] mb-0 mt-1">
          Berlaku mulai hari ini; jadwal masa lalu tetap utuh.
        </p>
      )}
    </Modal>
  );
}
