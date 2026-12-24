import { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  EMPTY_ACTIVITY_FILTERS,
  type SchoolActivityDraft,
  type SchoolActivityFilters,
  type SchoolActivityItem,
} from "../interface/schedule";
import {
  createSchoolActivity,
  deleteSchoolActivity,
  fetchActivityClassOptions,
  fetchSchoolActivities,
  updateSchoolActivity,
} from "../services/activityService";
import { todayIso } from "../utils/date";
import { getErrorMessage } from "../utils/error";
import { useLoadOptions } from "./useLoadOptions";

const fetchClassNames = async () => (await fetchActivityClassOptions()).map((c) => c.label);

export function useSchoolActivities() {
  const fromToday = useLocation().state?.today ? todayIso() : "";
  const [filters, setFilters] = useState<SchoolActivityFilters>({ ...EMPTY_ACTIVITY_FILTERS, startDate: fromToday, endDate: fromToday });
  const [items, setItems] = useState<SchoolActivityItem[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      setItems(await fetchSchoolActivities(filters));
    } catch (err) {
      setError(getErrorMessage(err, "Gagal memuat daftar kegiatan sekolah. Coba lagi."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  useLoadOptions(fetchClassNames, setClasses);

  const updateFilters = useCallback((patch: Partial<SchoolActivityFilters>) => {
    setSuccessMessage(null);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const addActivity = useCallback(
    async (draft: SchoolActivityDraft) => {
      setSuccessMessage(null);
      await createSchoolActivity(draft);
      setSuccessMessage("Kegiatan sekolah berhasil ditambahkan.");
      await load();
    },
    [load],
  );

  const editActivity = useCallback(
    async (id: string, draft: { name: string; timeStart: string; timeEnd: string; updatedAt?: string }) => {
      setSuccessMessage(null);
      await updateSchoolActivity(id, draft);
      setSuccessMessage("Kegiatan sekolah berhasil diperbarui.");
      await load();
    },
    [load],
  );

  const cancelActivity = useCallback(
    async (id: string) => {
      setSuccessMessage(null);
      await deleteSchoolActivity(id);
      setSuccessMessage("Kegiatan sekolah berhasil dibatalkan.");
      await load();
    },
    [load],
  );

  return {
    filters,
    updateFilters,
    items,
    classes,
    loading,
    error,
    successMessage,
    clearSuccess: () => setSuccessMessage(null),
    addActivity,
    editActivity,
    cancelActivity,
    reload: load,
  };
}
