import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_HOLIDAY_FILTERS,
  type HolidayDraft,
  type HolidayFilterOptions,
  type HolidayFilters,
  type Holiday,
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

export function useHolidays() {
  const [filters, setFilters] = useState<HolidayFilters>(EMPTY_HOLIDAY_FILTERS);
  const [items, setItems] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastSync, setLastSync] = useState(INITIAL_LAST_SYNC);
  const [options, setOptions] = useState<HolidayFilterOptions>({
    years: [],
    months: [],
  });

  const load = useCallback(async () => {
    try {
      setItems(await fetchHolidays(filters));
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
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  /** Bisa melempar (duplikat tanggal) — biarkan pemanggil menangkap pesan. */
  const saveHoliday = useCallback(
    async (draft: HolidayDraft, id?: string) => {
      if (id) await updateHoliday(id, draft);
      else await addHoliday(draft);
      setLoading(true);
      await load();
    },
    [load],
  );

  const removeHoliday = useCallback(
    async (id: string) => {
      setLoading(true);
      await deleteHoliday(id);
      await load();
    },
    [load],
  );

  const toggleStatus = useCallback(
    async (id: string) => {
      setLoading(true);
      await toggleHoliday(id);
      await load();
    },
    [load],
  );

  const sync = useCallback(async () => {
    setLastSync(await syncNationalHolidays());
  }, []);

  return {
    filters,
    updateFilters,
    items,
    loading,
    options,
    lastSync,
    saveHoliday,
    removeHoliday,
    toggleStatus,
    sync,
  };
}
