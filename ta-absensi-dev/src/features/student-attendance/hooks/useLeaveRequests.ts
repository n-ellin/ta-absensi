import { useCallback, useEffect, useState } from 'react';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { LeaveRequestListFilter, LeaveRequestListResponse, LeaveRequestResponse } from '../interface';
import { getErrorMessage } from '../utils';

export function useLeaveRequests(initial: LeaveRequestListFilter, mode: 'list' | 'classToday' = 'list', studentId?: number | null) {
  const [filter, setFilter] = useState<LeaveRequestListFilter>(initial);
  const [data, setData] = useState<LeaveRequestListResponse | null>(null);
  const [classToday, setClassToday] = useState<{ date: string; items: LeaveRequestResponse[]; total_draft: number; total_izin: number; total_sakit: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // studentId null berarti ID siswa belum diketahui; tunggu supaya pengajuan siswa lain tidak ikut tampil.
  const load = useCallback(async () => {
    if (studentId === null) return;
    setLoading(true);
    setError(null);
    try {
      if (mode === 'classToday') {
        const res = await StudentAttendanceService.getClassTodayLeaveSummary(filter.date);
        if (res.success && res.data) setClassToday(res.data);
        else setError(res.message || 'Gagal memuat ringkasan izin/sakit.');
      } else {
        const res = await StudentAttendanceService.listLeaveRequests({ ...filter, student_id: studentId ?? filter.student_id });
        if (res.success && res.data) setData(res.data);
        else setError(res.message || 'Gagal memuat pengajuan izin/sakit.');
      }
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal memuat data izin/sakit.'));
    } finally {
      setLoading(false);
    }
  }, [filter, mode, studentId]);

  useEffect(() => { void load(); }, [load]);

  return { filter, setFilter, data, classToday, loading, error, reload: load };
}
