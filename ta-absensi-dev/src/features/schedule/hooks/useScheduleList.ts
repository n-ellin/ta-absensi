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
  revertActivity,
  updateSchedule,
} from "../services/scheduleService";
import { updateSchoolActivity } from "../services/activityService";
import { getErrorMessage } from "../utils/error";
import { useLoadOptions } from "./useLoadOptions";

const INITIAL_DATA: PagedSchedules = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 10,
};

/** `withOptions`: muat pilihan kelas, mapel, dan guru; server menolaknya untuk waka kesiswaan. */
export function useScheduleList(withOptions: boolean) {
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

  useLoadOptions(fetchFilterOptions, setOptions, withOptions);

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
      setSuccessMessage(null);
      await deleteSchedules(ids);
      clearSelection();
      setSuccessMessage("Jadwal berhasil dihapus.");
      await load();
    },
    [clearSelection, load],
  );

  const removeByDate = useCallback(
    async (date: string, className: string) => {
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
      setSuccessMessage(null);
      await updateSchedule(id, patch);
      setSuccessMessage("Jadwal berhasil diperbarui.");
      await load();
    },
    [load],
  );

  const editActivity = useCallback(
    async (...args: Parameters<typeof updateSchoolActivity>) => {
      setSuccessMessage(null);
      await updateSchoolActivity(...args);
      setSuccessMessage("Kegiatan sekolah berhasil diperbarui.");
      await load();
    },
    [load],
  );

  const createActivity = useCallback(
    async (draft: ActivityDraft) => {
      setSuccessMessage(null);
      await addActivity(draft);
      setSuccessMessage("Kegiatan khusus berhasil ditambahkan.");
      await load();
    },
    [load],
  );

  const convertSelected = useCallback(
    async (name: string) => {
      setSuccessMessage(null);
      await convertToActivity([...selected.keys()], name);
      setSuccessMessage("Slot jadwal terpilih berhasil diubah menjadi kegiatan.");
      await load();
      clearSelection(); // terakhir: modal masih menampilkan jadwal terpilih
    },
    [selected, clearSelection, load],
  );

  const revertRow = useCallback(
    async (item: ScheduleItem) => {
      setSuccessMessage(null);
      await revertActivity(item);
      clearSelection();
      setSuccessMessage("Kegiatan berhasil dikembalikan ke jadwal pelajaran.");
      await load();
    },
    [clearSelection, load],
  );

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
    editActivity,
    createActivity,
    convertSelected,
    revertRow,
    reload: load,
  };
}
