import { useCallback, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { hasAnyRole, ROLES } from "@/core/config/navigation";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useData, useDemo } from "@/features/reporting/shared";
import type { ActivityAttendancePage, ActivityClass, ActivityOption, CorrectionTarget } from "../interface/activityAttendance";
import { dateRangeSchema } from "../schemas/activityAttendanceSchema";
import {
  exportActivityAttendances,
  fetchActivityAttendances,
  fetchActivityOptions,
  fetchMyActivities,
} from "../services/activityAttendanceService";
import { thisMonth } from "../utils/activityAttendance";

export const RECAP_PAGE_SIZE = 10;

const EMPTY = { classId: "", activityId: "", status: "", source: "" };

/** Data, filter, export, dan panel pada tabel absensi semua kegiatan. `enabled` false selama tabelnya tidak tampil. */
export function useActivityRecap(enabled: boolean) {
  const demo = useDemo();
  const { user } = useAuth();
  const staff = hasAnyRole(user?.roles, [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN]);
  const toast = useToast((s) => s.show);
  const [range, setRangeState] = useState(thisMonth);
  const [filters, setFilters] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [roster, setRoster] = useState<ActivityClass | null>(null);
  const [correcting, setCorrecting] = useState<CorrectionTarget | null>(null);
  const valid = dateRangeSchema.safeParse(range).success;

  const params = useCallback(
    () => ({
      start_date: range.start,
      end_date: range.end,
      class_id: filters.classId || undefined,
      activity_id: filters.activityId || undefined,
      status: filters.status || undefined,
      source: filters.source || undefined,
    }),
    [range, filters],
  );

  const load = useCallback(
    async (signal: AbortSignal): Promise<ActivityAttendancePage> =>
      demo
        ? { items: [], meta: { total: 0, total_pages: 1 } }
        : fetchActivityAttendances({ ...params(), page, limit: RECAP_PAGE_SIZE }, signal),
    [demo, params, page],
  );
  const { data, error, retry } = useData(load, enabled && valid);

  const loadOptions = useCallback(
    async (signal: AbortSignal): Promise<ActivityOption[]> => {
      if (demo) return [];
      if (staff) return fetchActivityOptions(range.start, range.end, signal);
      const { activities } = await fetchMyActivities({ start_date: range.start, end_date: range.end }, signal);
      return activities.map((a) => ({
        id: a.school_activity_id,
        name: a.name,
        date: a.date,
        classes: [{ id: a.class_id, name: a.class_name }],
      }));
    },
    [demo, staff, range],
  );
  const options = useData(loadOptions, enabled && valid);

  const download = async () => {
    setExporting(true);
    try {
      if (await exportActivityAttendances(params())) toast("File tersimpan di Unduhan", "success");
      else toast("Tidak ada data pada rentang ini untuk diekspor.", "warning");
    } catch {
      toast("Rekap gagal diunduh. Coba lagi.", "danger");
    } finally {
      setExporting(false);
    }
  };

  return {
    range,
    valid,
    filters,
    page,
    data,
    error,
    retry,
    options,
    activity: options.data?.find((a) => String(a.id) === filters.activityId),
    exporting,
    roster,
    correcting,
    setPage,
    setRoster,
    setCorrecting,
    download,
    setRange: (next: { start: string; end: string }) => {
      setRangeState(next);
      // Kegiatan yang dipilih bisa berada di luar rentang baru.
      setFilters((f) => ({ ...f, activityId: "" }));
      setPage(1);
    },
    setFilter: (key: keyof typeof EMPTY, value: string) => {
      setFilters((f) => ({ ...f, [key]: value }));
      setPage(1);
    },
    reload: () => {
      setCorrecting(null);
      retry();
    },
  };
}
