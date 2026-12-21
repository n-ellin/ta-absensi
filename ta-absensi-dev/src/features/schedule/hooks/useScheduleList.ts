import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_FILTERS,
  type ActivityDraft,
  type PagedSchedules,
  type ScheduleFilterOptions,
  type ScheduleFilters,
  type ScheduleItem,
  type SchedulePatch,
} from "../interface/schedule";
import {
  addActivity,
  convertToActivity,
  deleteByDate,
  deleteSchedules,
  fetchFilterOptions,
  fetchSchedules,
  updateSchedule,
} from "../services/scheduleService";

const INITIAL_DATA: PagedSchedules = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 10,
};

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const e = err as { response?: { data?: { message?: string } }; message?: string };
    return e.response?.data?.message ?? e.message ?? fallback;
  }
  return fallback;
}

export function useScheduleList() {
  const [filters, setFilters] = useState<ScheduleFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [data, setData] = useState<PagedSchedules>(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [options, setOptions] = useState<ScheduleFilterOptions>({
    classes: [],
    subjects: [],
    teachers: [],
  });
  const [selected, setSelected] = useState<Map<string, ScheduleItem>>(new Map());

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await fetchSchedules(filters, page, pageSize);
      setData(result);
    } catch (err) {
      setError(getErrorMessage(err, "Gagal memuat data jadwal. Coba lagi."));
    } finally {
      setLoading(false);
    }
  }, [filters, page, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void fetchFilterOptions()
      .then(setOptions)
      .catch(() => {
        // Biarkan filter tetap usable walau opsi dropdown gagal dimuat.
      });
  }, []);

  const updateFilters = useCallback((patch: Partial<ScheduleFilters>) => {
    setSuccessMessage(null);
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
    setSelected(new Map());
  }, []);

  const changePage = useCallback((next: number) => {
    setPage(next);
  }, []);

  const pageIds = data.items.map((item) => item.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const toggleRow = useCallback((item: ScheduleItem) => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(item.id)) next.delete(item.id);
      else next.set(item.id, item);
      return next;
    });
  }, []);

  const toggleAllPage = useCallback(() => {
    setSelected((prev) => {
      const next = new Map(prev);
      const ids = data.items.map((item) => item.id);
      const everySelected = ids.length > 0 && ids.every((id) => next.has(id));
      if (everySelected) {
        ids.forEach((id) => next.delete(id));
      } else {
        data.items.forEach((item) => next.set(item.id, item));
      }
      return next;
    });
  }, [data.items]);

  const clearSelection = useCallback(() => setSelected(new Map()), []);

  const removeRows = useCallback(
    async (ids: string[]) => {
      setError(null);
      setSuccessMessage(null);
      try {
        await deleteSchedules(ids);
        clearSelection();
        setSuccessMessage("Jadwal berhasil dihapus.");
        await load();
      } catch (err) {
        setError(getErrorMessage(err, "Gagal menghapus jadwal."));
      }
    },
    [clearSelection, load],
  );

  const removeByDate = useCallback(
    async (date: string, className: string) => {
      setError(null);
      setSuccessMessage(null);
      const removed = await deleteByDate(date, className);
      setSuccessMessage(`${removed} jadwal berhasil dihapus.`);
      await load();
      return removed;
    },
    [load],
  );

  const saveEdit = useCallback(
    async (id: string, patch: SchedulePatch) => {
      setError(null);
      setSuccessMessage(null);
      const current = data.items.find((item) => item.id === id);
      await updateSchedule(id, {
        ...patch,
        updatedAt: patch.updatedAt ?? current?.updatedAt,
      });
      setSuccessMessage("Jadwal berhasil diperbarui.");
      await load();
    },
    [data.items, load],
  );

  const createActivity = useCallback(
    async (draft: ActivityDraft) => {
      setError(null);
      setSuccessMessage(null);
      await addActivity(draft);
      setSuccessMessage("Kegiatan khusus berhasil ditambahkan.");
      await load();
    },
    [load],
  );

  const convertSelected = useCallback(async () => {
    setError(null);
    setSuccessMessage(null);
    try {
      await convertToActivity([...selected.keys()]);
      clearSelection();
      setSuccessMessage("Slot jadwal terpilih berhasil diubah menjadi kegiatan.");
      await load();
    } catch (err) {
      setError(getErrorMessage(err, "Gagal mengubah jadwal menjadi kegiatan."));
    }
  }, [selected, clearSelection, load]);

  const selectedItems = [...selected.values()];
  const selectedDates = new Set(selectedItems.map((item) => item.date));

  return {
    filters,
    updateFilters,
    page,
    changePage,
    pageSize,
    data,
    loading,
    error,
    successMessage,
    clearSuccess: () => setSuccessMessage(null),
    options,
    selectedItems,
    selectedDateCount: selectedDates.size,
    allPageSelected,
    toggleRow,
    toggleAllPage,
    clearSelection,
    removeRows,
    removeByDate,
    saveEdit,
    createActivity,
    convertSelected,
    reload: load,
  };
}
