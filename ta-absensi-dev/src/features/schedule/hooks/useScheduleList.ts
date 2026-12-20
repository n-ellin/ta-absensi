import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_FILTERS,
  type PagedSchedules,
  type ScheduleFilterOptions,
  type ScheduleFilters,
  type ScheduleItem,
} from "../interface/schedule";
import {
  addActivity,
  convertToActivity,
  deleteByDate,
  deleteSchedules,
  fetchFilterOptions,
  fetchSchedules,
  updateSchedule,
  type ActivityDraft,
  type SchedulePatch,
} from "../services/scheduleService";

const INITIAL_DATA: PagedSchedules = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 10,
};

export function useScheduleList() {
  const [filters, setFilters] = useState<ScheduleFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [data, setData] = useState<PagedSchedules>(INITIAL_DATA);
  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState<ScheduleFilterOptions>({
    classes: [],
    subjects: [],
    teachers: [],
  });
  const [selected, setSelected] = useState<Map<string, ScheduleItem>>(new Map());

  const load = useCallback(async () => {
    try {
      const result = await fetchSchedules(filters, page, pageSize);
      setData(result);
    } finally {
      setLoading(false);
    }
  }, [filters, page, pageSize]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void fetchFilterOptions().then(setOptions);
  }, []);

  const updateFilters = useCallback((patch: Partial<ScheduleFilters>) => {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
    setSelected(new Map());
  }, []);

  const changePage = useCallback((next: number) => {
    setLoading(true);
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
      setLoading(true);
      await deleteSchedules(ids);
      clearSelection();
      await load();
    },
    [clearSelection, load],
  );

  const removeByDate = useCallback(
    async (date: string, className: string) => {
      setLoading(true);
      const removed = await deleteByDate(date, className);
      await load();
      return removed;
    },
    [load],
  );

  const saveEdit = useCallback(
    async (id: string, patch: SchedulePatch) => {
      setLoading(true);
      await updateSchedule(id, patch);
      await load();
    },
    [load],
  );

  const createActivity = useCallback(
    async (draft: ActivityDraft) => {
      setLoading(true);
      await addActivity(draft);
      await load();
    },
    [load],
  );

  const convertSelected = useCallback(async () => {
    setLoading(true);
    await convertToActivity([...selected.keys()]);
    clearSelection();
    await load();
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
