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
  fetchPatternOptions,
  fetchPatternSlots,
  togglePatternSlot,
  updatePatternSlot,
} from "../services/patternService";

export function usePatternSlots() {
  const [filters, setFilters] = useState<PatternFilters>(EMPTY_PATTERN_FILTERS);
  const [items, setItems] = useState<PatternSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState<PatternFilterOptions>({
    classes: [],
    subjects: [],
    teachers: [],
  });

  const load = useCallback(async () => {
    try {
      setItems(await fetchPatternSlots(filters));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    void fetchPatternOptions().then(setOptions);
  }, []);

  const updateFilters = useCallback((patch: Partial<PatternFilters>) => {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const saveSlot = useCallback(
    async (draft: PatternSlotDraft, id?: string) => {
      setLoading(true);
      if (id) await updatePatternSlot(id, draft);
      else await addPatternSlot(draft);
      await load();
    },
    [load],
  );

  const toggleSlot = useCallback(
    async (id: string) => {
      setLoading(true);
      await togglePatternSlot(id);
      await load();
    },
    [load],
  );

  return {
    filters,
    updateFilters,
    items,
    loading,
    options,
    saveSlot,
    toggleSlot,
    reload: load,
  };
}
