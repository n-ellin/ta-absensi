import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_PATTERN_FILTERS,
  type PatternFilterOptions,
  type PatternFilters,
  type PatternSlot,
  type PatternSlotDraft,
} from "../interface/schedule";
import {
  addPatternSlot,
  deletePatternSlot,
  fetchPatternOptions,
  fetchPatternSlots,
  togglePatternSlot,
  updatePatternSlot,
} from "../services/patternService";

function getErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === "object" && err !== null) {
    const e = err as { response?: { data?: { message?: string } }; message?: string };
    return e.response?.data?.message ?? e.message ?? fallback;
  }
  return fallback;
}

export function usePatternSlots() {
  const [filters, setFilters] = useState<PatternFilters>(EMPTY_PATTERN_FILTERS);
  const [items, setItems] = useState<PatternSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [options, setOptions] = useState<PatternFilterOptions>({
    classes: [],
    subjects: [],
    teachers: [],
  });

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      setItems(await fetchPatternSlots(filters));
    } catch (err) {
      setError(getErrorMessage(err, "Gagal memuat data jadwal. Coba Lagi"));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void fetchPatternOptions()
      .then(setOptions)
      .catch(() => {});
  }, []);

  const updateFilters = useCallback((patch: Partial<PatternFilters>) => {
    setSuccessMessage(null);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const saveSlot = useCallback(
    async (draft: PatternSlotDraft, id?: string) => {
      setError(null);
      setSuccessMessage(null);
      if (id) {
        await updatePatternSlot(id, draft, draft.updatedAt);
        setSuccessMessage("Slot pola jadwal berhasil diperbarui.");
      } else {
        await addPatternSlot(draft);
        setSuccessMessage("Slot pola jadwal berhasil ditambahkan.");
      }
      await load();
    },
    [load],
  );

  const toggleSlot = useCallback(
    async (id: string) => {
      setError(null);
      setSuccessMessage(null);
      const current = items.find((slot) => slot.id === id);
      try {
        await togglePatternSlot(id, current?.status === "aktif", current?.updatedAt);
        setSuccessMessage("Status slot pola berhasil diperbarui.");
        await load();
      } catch (err) {
        setError(getErrorMessage(err, "Gagal mengubah status slot pola."));
      }
    },
    [items, load],
  );

  const removeSlot = useCallback(
    async (id: string) => {
      setError(null);
      setSuccessMessage(null);
      try {
        await deletePatternSlot(id);
        setSuccessMessage("Slot pola jadwal berhasil dihapus.");
        await load();
      } catch (err) {
        setError(getErrorMessage(err, "Gagal menghapus slot pola."));
      }
    },
    [load],
  );

  return {
    filters,
    updateFilters,
    items,
    loading,
    error,
    successMessage,
    clearSuccess: () => setSuccessMessage(null),
    options,
    saveSlot,
    toggleSlot,
    removeSlot,
    reload: load,
  };
}
