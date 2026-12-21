import { useCallback, useEffect, useState } from "react";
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

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const e = err as { response?: { data?: { message?: string } }; message?: string };
    return e.response?.data?.message ?? e.message ?? fallback;
  }
  return fallback;
}

export function useSchoolActivities() {
  const [filters, setFilters] = useState<SchoolActivityFilters>(EMPTY_ACTIVITY_FILTERS);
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

  useEffect(() => {
    void fetchActivityClassOptions()
      .then((list) => setClasses(list.map((c) => c.label)))
      .catch(() => {});
  }, []);

  const updateFilters = useCallback((patch: Partial<SchoolActivityFilters>) => {
    setSuccessMessage(null);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const addActivity = useCallback(
    async (draft: SchoolActivityDraft) => {
      setError(null);
      setSuccessMessage(null);
      await createSchoolActivity(draft);
      setSuccessMessage("Kegiatan sekolah berhasil ditambahkan.");
      await load();
    },
    [load],
  );

  const editActivity = useCallback(
    async (id: string, draft: { name: string; timeStart: string; timeEnd: string }) => {
      setError(null);
      setSuccessMessage(null);
      const current = items.find((i) => i.id === id);
      await updateSchoolActivity(id, { ...draft, updatedAt: current?.updatedAt });
      setSuccessMessage("Kegiatan sekolah berhasil diperbarui.");
      await load();
    },
    [items, load],
  );

  const cancelActivity = useCallback(
    async (id: string) => {
      setError(null);
      setSuccessMessage(null);
      try {
        await deleteSchoolActivity(id);
        setSuccessMessage("Kegiatan sekolah berhasil dibatalkan.");
        await load();
      } catch (err) {
        setError(getErrorMessage(err, "Gagal membatalkan kegiatan sekolah."));
      }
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
