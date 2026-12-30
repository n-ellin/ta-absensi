import { useCallback, useState } from "react";
import { isAxiosError } from "axios";
import { useToast } from "@/components/ui/Toast";
import { useData } from "@/features/reporting/shared";
import type { AttendanceStatus } from "@/features/student-attendance/interface";
import type { ActivityAttendanceRow, ActivityClass, ActivityRoster } from "../interface/activityAttendance";
import { checklistRowSchema } from "../schemas/activityAttendanceSchema";
import { fetchRoster, submitChecklist } from "../services/activityAttendanceService";
import { getErrorCode, getErrorMessage } from "../utils/error";

type Draft = { status?: AttendanceStatus; note?: string };
type Blocked = "missing" | "not-participant" | "forbidden";

function blockedReason(error: unknown): Blocked | undefined {
  const code = getErrorCode(error);
  if (code === "ACTIVITY_NOT_FOUND" || code === "CLASS_NOT_FOUND") return "missing";
  if (code === "CLASS_NOT_PART_OF_ACTIVITY") return "not-participant";
  if (isAxiosError(error) && error.response?.status === 403) return "forbidden";
}

/** Form ceklis absensi kegiatan milik wali kelas. */
export function useActivityChecklist({ activityId, classId }: ActivityClass) {
  const toast = useToast((s) => s.show);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [saved, setSaved] = useState<Record<number, ActivityAttendanceRow>>({});
  const [conflicts, setConflicts] = useState<number[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const load = useCallback(
    async (signal: AbortSignal): Promise<{ roster?: ActivityRoster; blocked?: Blocked }> => {
      try {
        return { roster: await fetchRoster({ activityId, classId }, signal) };
      } catch (error) {
        const blocked = blockedReason(error);
        if (blocked) return { blocked };
        throw error;
      }
    },
    [activityId, classId],
  );
  const { data, error, retry } = useData(load);

  const rows = (data?.roster?.participants ?? []).map((participant) => {
    const fresh = saved[participant.student_id];
    const current = fresh ? { ...participant, ...fresh } : participant;
    const draft = drafts[participant.student_id];
    const status = draft?.status ?? current.status ?? current.prefilled_status ?? "";
    const note = draft?.note ?? current.note ?? "";
    const check = checklistRowSchema.safeParse({ status, note });
    return {
      ...current,
      status,
      note,
      changed: status !== (current.status ?? "") || note.trim() !== (current.note ?? ""),
      edited: draft?.status !== undefined && draft.status !== (current.status ?? current.prefilled_status),
      error: check.success ? undefined : check.error.issues[0].message,
      conflicted: conflicts?.includes(participant.student_id) ?? false,
    };
  });
  const pending = rows.filter((row) => row.changed && row.status);
  const invalid = rows.some((row) => row.error);

  const edit = (studentId: number, patch: Draft) =>
    setDrafts((d) => ({ ...d, [studentId]: { ...d[studentId], ...patch } }));

  const save = async () => {
    setSaving(true);
    setSaveError("");
    try {
      const items = await submitChecklist(
        { activityId, classId },
        pending.map((row) => ({
          student_id: row.student_id,
          status: row.status,
          note: row.note.trim() || null,
          updated_at: row.updated_at,
        })),
      );
      setSaved(Object.fromEntries(items.map((item) => [item.student_id, item])));
      setDrafts({});
      toast("Absensi kegiatan tersimpan", "success");
    } catch (err) {
      if (getErrorCode(err) === "STALE_DATA")
        setConflicts((isAxiosError(err) && err.response?.data?.data?.conflicted_student_ids) || []);
      else setSaveError(getErrorMessage(err, "Gagal menyimpan absensi. Coba lagi."));
    } finally {
      setSaving(false);
    }
  };

  return {
    roster: data?.roster,
    blocked: data?.blocked,
    error,
    retry,
    rows,
    filled: rows.filter((row) => row.status).length,
    conflict: conflicts !== null,
    saving,
    saveError,
    canSave: pending.length > 0 && !invalid && !saving && conflicts === null,
    setStatus: (studentId: number, status: AttendanceStatus) => edit(studentId, { status }),
    setNote: (studentId: number, note: string) => edit(studentId, { note }),
    markAllPresent: () =>
      setDrafts((d) => {
        const next = { ...d };
        for (const row of rows) if (!row.status) next[row.student_id] = { ...next[row.student_id], status: "hadir" };
        return next;
      }),
    save,
    /** Isian siswa yang tidak bentrok tetap dipertahankan. */
    reload: () => {
      setDrafts((d) => Object.fromEntries(Object.entries(d).filter(([id]) => !conflicts?.includes(Number(id)))));
      setSaved({});
      setConflicts(null);
      retry();
    },
  };
}

export type ChecklistRow = ReturnType<typeof useActivityChecklist>["rows"][number];
