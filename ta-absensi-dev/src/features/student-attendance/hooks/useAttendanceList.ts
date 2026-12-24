import { useCallback, useEffect, useRef, useState } from 'react';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { StudentAttendanceListFilter, StudentAttendanceListResponse } from '../interface';
import { getErrorMessage } from '../utils';

/** `classId`: kelas yang ditentukan halaman; null berarti belum diketahui, jadi belum memuat. */
export function useAttendanceList(initial: StudentAttendanceListFilter, classId?: number | null) {
  const [filter, setFilter] = useState<StudentAttendanceListFilter>(initial);
  const [data, setData] = useState<StudentAttendanceListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const load = useCallback(async (f: StudentAttendanceListFilter) => {
    // Jawaban permintaan lama tidak boleh menimpa yang baru.
    const request = ++latest.current;
    if (classId === null) return;
    setLoading(true);
    setError(null);
    try {
      const res = await StudentAttendanceService.listAttendances({ ...f, class_id: classId ?? f.class_id });
      if (request !== latest.current) return;
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'Gagal memuat daftar absensi.');
    } catch (e) {
      if (request === latest.current) setError(getErrorMessage(e, 'Gagal memuat daftar absensi.'));
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, [classId]);

  useEffect(() => { void load(filter); }, [filter, load]);

  return { filter, setFilter, data, loading, error, reload: () => load(filter) };
}
