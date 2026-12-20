import { useCallback, useEffect, useState } from 'react';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { StudentAttendanceListFilter, StudentAttendanceListResponse } from '../interface';
import { getErrorMessage } from '../utils';

export function useAttendanceList(initial: StudentAttendanceListFilter) {
  const [filter, setFilter] = useState<StudentAttendanceListFilter>(initial);
  const [data, setData] = useState<StudentAttendanceListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (f: StudentAttendanceListFilter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await StudentAttendanceService.listAttendances(f);
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'Gagal memuat daftar absensi.');
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal memuat daftar absensi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(filter); }, [filter, load]);

  return { filter, setFilter, data, loading, error, reload: () => load(filter) };
}
