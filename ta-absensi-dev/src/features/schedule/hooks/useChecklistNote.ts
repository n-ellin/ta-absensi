import { useState } from "react";
import { checklistRowSchema } from "../schemas/activityAttendanceSchema";
import type { ChecklistRow } from "./useActivityChecklist";

/** Isian catatan satu siswa di HP; baru masuk ke form saat "Simpan catatan". */
export function useChecklistNote(onSave: (studentId: number, note: string) => void) {
  const [target, setTarget] = useState<ChecklistRow | null>(null);
  const [value, setValue] = useState("");
  const check = checklistRowSchema.shape.note.safeParse(value);

  return {
    target,
    value,
    setValue,
    error: check.success ? undefined : check.error.issues[0].message,
    open: (row: ChecklistRow) => {
      setTarget(row);
      setValue(row.note);
    },
    close: () => setTarget(null),
    save: () => {
      if (!target || !check.success) return;
      onSave(target.student_id, check.data);
      setTarget(null);
    },
  };
}
