import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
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
import { getErrorMessage } from "../utils/error";
import { useLoadOptions } from "./useLoadOptions";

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

  useLoadOptions(fetchPatternOptions, setOptions);

  const updateFilters = useCallback((patch: Partial<PatternFilters>) => {
    setSuccessMessage(null);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const saveSlot = useCallback(
    async (draft: PatternSlotDraft, id?: string) => {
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
      setSuccessMessage(null);
      const current = items.find((slot) => slot.id === id);
      await togglePatternSlot(id, current?.status === "aktif", current?.updatedAt);
      setSuccessMessage("Status slot pola berhasil diperbarui.");
      await load();
    },
    [items, load],
  );

  /** Aktifkan langsung dari tabel; tanpa modal, jadi pesan gagal tampil sebagai toast. */
  const activateSlot = useCallback(
    (id: string) =>
      toggleSlot(id).catch((err) =>
        useToast.getState().show(getErrorMessage(err, "Gagal mengaktifkan slot pola."), "danger"),
      ),
    [toggleSlot],
  );

  const removeSlot = useCallback(
    async (id: string) => {
      setSuccessMessage(null);
      await deletePatternSlot(id);
      setSuccessMessage("Slot pola jadwal berhasil dihapus.");
      await load();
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
    activateSlot,
    removeSlot,
    reload: load,
  };
}
