import { useCallback, useEffect, useState } from 'react';
import type { PermissionLetterListFilter, PermissionLetterListResponse, PermissionLetterType } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorMessage } from '../utils';

export function usePermissionLetters(type?: PermissionLetterType) {
  const [filter, setFilter] = useState<PermissionLetterListFilter>({ page: 1, limit: 20, type });
  const [data, setData] = useState<PermissionLetterListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await StudentAttendanceService.listPermissionLetters(filter);
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'Gagal memuat surat.');
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal memuat surat.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { void reload(); }, [reload]);

  return {
    filter, data, loading, error, reload,
    change: (patch: Partial<PermissionLetterListFilter>) => setFilter((f) => ({ ...f, page: 1, ...patch })),
  };
}
