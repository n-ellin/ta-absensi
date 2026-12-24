import { useCallback, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useData } from "@/features/reporting/shared";
import { dateRangeSchema } from "../schemas/activityAttendanceSchema";
import { exportActivityAttendances, fetchMyActivities } from "../services/activityAttendanceService";
import { thisMonth, thisSemester } from "../utils/activityAttendance";
import { todayIso } from "../utils/date";
import { useModalAction } from "./useModalAction";

export const HISTORY_PAGE_SIZE = 8;

const initialRange = () => {
  const now = new Date();
  return { start: thisMonth(new Date(now.getFullYear(), now.getMonth() - 1, 1)).start, end: todayIso() };
};

/** Kegiatan hari ini di kelas perwalian. */
export function useTodayActivities() {
  return useData(useCallback((signal: AbortSignal) => fetchMyActivities({ scope: "today" }, signal), []));
}

export type HistoryView = "kegiatan" | "siswa";

/** Riwayat kegiatan kelas perwalian; semua kegiatan dalam rentang dikirim sekaligus oleh server. */
export function useActivityHistory() {
  const [applied, setApplied] = useState(() => ({ range: initialRange(), name: "" }));
  const [draft, setDraft] = useState(applied);
  const [page, setPage] = useState(1);
  const [view, setView] = useState<HistoryView>("kegiatan");
  const { range, name } = applied;
  const valid = dateRangeSchema.safeParse(range).success;

  const load = useCallback(
    (signal: AbortSignal) => fetchMyActivities({ start_date: range.start, end_date: range.end }, signal),
    [range],
  );
  const { data, error, retry } = useData(load, valid);
  const activities = data?.activities ?? [];
  const matches = activities.filter((a) => !name || a.name === name);
  const offset = (page - 1) * HISTORY_PAGE_SIZE;

  const apply = (next: typeof applied) => {
    setApplied(next);
    setPage(1);
  };

  return {
    view,
    setView,
    range,
    name,
    valid,
    error,
    retry,
    loading: valid && !data && !error,
    className: data?.class_name,
    names: [...new Set(activities.map((a) => a.name))],
    total: matches.length,
    rows: matches.slice(offset, offset + HISTORY_PAGE_SIZE),
    offset,
    page,
    pages: Math.ceil(matches.length / HISTORY_PAGE_SIZE),
    setPage,
    setRange: (next: typeof range) => apply({ range: next, name: "" }),
    setName: (next: string) => apply({ range, name: next }),
    sheet: {
      draft,
      valid: dateRangeSchema.safeParse(draft.range).success,
      open: () => setDraft(applied),
      setRange: (next: typeof range) => setDraft({ range: next, name: "" }),
      setName: (next: string) => setDraft((d) => ({ ...d, name: next })),
      reset: () => apply({ range: initialRange(), name: "" }),
      apply: () => apply(draft),
    },
  };
}

export type RangePreset = "bulan" | "semester" | "khusus";

export function useActivityExport(onClose: () => void) {
  const toast = useToast((s) => s.show);
  const [preset, setPreset] = useState<RangePreset>("bulan");
  const [custom, setCustom] = useState(thisMonth);
  const { saving, error, run, clearError } = useModalAction(onClose, "Rekap gagal diunduh. Coba lagi.");
  const range = preset === "bulan" ? thisMonth() : preset === "semester" ? thisSemester() : custom;

  return {
    preset,
    custom,
    valid: dateRangeSchema.safeParse(range).success,
    saving,
    error,
    setPreset: (next: RangePreset) => {
      clearError();
      setPreset(next);
    },
    setCustom: (next: typeof custom) => {
      clearError();
      setCustom(next);
    },
    download: () =>
      run(async () => {
        if (!(await exportActivityAttendances({ start_date: range.start, end_date: range.end })))
          throw new Error("Tidak ada data pada rentang ini untuk diekspor.");
        toast("File tersimpan di Unduhan", "success");
      }),
  };
}
