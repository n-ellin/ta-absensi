import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_HOLIDAY_FILTERS,
  type Holiday,
  type HolidayDraft,
  type HolidayFilterOptions,
  type HolidayFilters,
} from "../interface/schedule";
import {
  INITIAL_LAST_SYNC,
  addHoliday,
  deleteHoliday,
  fetchHolidayOptions,
  fetchHolidays,
  syncNationalHolidays,
  toggleHoliday,
  updateHoliday,
} from "../services/holidayService";

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const e = err as { response?: { data?: { message?: string } }; message?: string };
    return e.response?.data?.message ?? e.message ?? fallback;
  }
  return fallback;
}

export function useHolidays() {
  const [filters, setFilters] = useState<HolidayFilters>(EMPTY_HOLIDAY_FILTERS);
  const [items, setItems] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [lastSync, setLastSync] = useState(INITIAL_LAST_SYNC);
  const [options, setOptions] = useState<HolidayFilterOptions>({
    years: [],
    months: [],
  });

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      setItems(await fetchHolidays(filters));
    } catch (err) {
      setError(getErrorMessage(err, "Gagal memuat daftar hari libur. Coba lagi."));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void fetchHolidayOptions().then(setOptions);
  }, []);

  const updateFilters = useCallback((patch: Partial<HolidayFilters>) => {
    setSuccessMessage(null);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const saveHoliday = useCallback(
    async (draft: HolidayDraft, id?: string) => {
      setError(null);
      setSuccessMessage(null);
      if (id) {
        const current = items.find((h) => h.id === id);
        await updateHoliday(id, draft, current?.updatedAt);
        setSuccessMessage("Hari libur berhasil diperbarui.");
      } else {
        await addHoliday(draft);
        setSuccessMessage("Hari libur berhasil ditambahkan.");
      }
      await load();
    },
    [items, load],
  );

  const removeHoliday = useCallback(
    async (id: string) => {
      setError(null);
      setSuccessMessage(null);
      try {
        await deleteHoliday(id);
        setSuccessMessage("Hari libur berhasil dihapus.");
        await load();
      } catch (err) {
        setError(getErrorMessage(err, "Gagal menghapus hari libur."));
      }
    },
    [load],
  );

  const toggleStatus = useCallback(
    async (id: string) => {
      setError(null);
      setSuccessMessage(null);
      const current = items.find((h) => h.id === id);
      try {
        await toggleHoliday(id, current?.active, current?.updatedAt);
        setSuccessMessage("Status hari libur berhasil diperbarui.");
        await load();
      } catch (err) {
        setError(getErrorMessage(err, "Gagal mengubah status hari libur."));
      }
    },
    [items, load],
  );

  const sync = useCallback(async () => {
    setError(null);
    setSuccessMessage(null);
    try {
      const stamp = await syncNationalHolidays(
        filters.year ? Number(filters.year) : undefined,
      );
      setLastSync(stamp);
      setSuccessMessage("Sinkronisasi hari libur nasional selesai.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Gagal menyinkronkan hari libur nasional."));
    }
  }, [filters.year, load]);

  return {
    filters,
    updateFilters,
    items,
    loading,
    error,
    successMessage,
    clearSuccess: () => setSuccessMessage(null),
    options,
    lastSync,
    saveHoliday,
    removeHoliday,
    toggleStatus,
    sync,
    reload: load,
  };
}
