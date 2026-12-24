import { useCallback, useEffect, useMemo, useState } from 'react';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { AttendanceStatus, ScheduleAttendanceFormResponse } from '../interface';
import { useToast } from '@/components/ui/Toast';
import type { FormRow } from '../components/AttendanceChecklistForm';
import { getErrorCode, getErrorMessage } from '../utils';

function mapRows(data: ScheduleAttendanceFormResponse): FormRow[] {
  return data.students.map((s) => {
    // Server mengirim "hadir" sebagai bawaan untuk siswa tanpa catatan (05-32).
    const noRecord = s.attendance_id == null && !s.source;
    let selectedStatus: AttendanceStatus | '' = (s.status as AttendanceStatus | null) || '';
    if (noRecord) {
      selectedStatus = s.leave_request_status === 'ditolak' ? 'alpha' : '';
    }
    return { ...s, selectedStatus };
  });
}

export function useAttendanceForm(scheduleId: number, mode: 'guru' | 'fallback') {
  const [data, setData] = useState<ScheduleAttendanceFormResponse | null>(null);
  const [rows, setRows] = useState<FormRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | undefined>();
  const toast = useToast((s) => s.show);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setErrorCode(undefined);
    try {
      const res = await StudentAttendanceService.getAttendanceForm(scheduleId);
      if (res.success && res.data) {
        setData(res.data);
        setRows(mapRows(res.data));
      } else {
        setError(res.message || 'Gagal memuat form absensi.');
      }
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal memuat form absensi.'));
      setErrorCode(getErrorCode(e));
    } finally {
      setLoading(false);
    }
  }, [scheduleId]);

  useEffect(() => { void load(); }, [load]);

  const setStatus = (studentId: number, status: AttendanceStatus) => {
    setRows((prev) => prev.map((r) => (r.student_id === studentId ? { ...r, selectedStatus: status } : r)));
  };

  const selectAllPresent = () => {
    setRows((prev) => prev.map((r) => (!r.selectedStatus ? { ...r, selectedStatus: 'hadir' } : r)));
  };

  const summary = useMemo(() => {
    const counts = { hadir: 0, izin: 0, sakit: 0, alpha: 0, dispensasi: 0, empty: 0 };
    for (const r of rows) {
      if (!r.selectedStatus) counts.empty++;
      else counts[r.selectedStatus]++;
    }
    return counts;
  }, [rows]);

  const submit = async () => {
    setError(null);
    setErrorCode(undefined);
    setSuccess(null);
    const emptyCount = rows.filter((r) => !r.selectedStatus).length;
    if (emptyCount > 0) {
      toast(`${emptyCount} siswa belum memiliki status kehadiran`, 'danger');
      return false;
    }
    setSubmitting(true);
    try {
      const payload = { items: rows.map((r) => ({ student_id: r.student_id, status: r.selectedStatus as AttendanceStatus })) };
      const res = mode === 'fallback'
        ? await StudentAttendanceService.submitAttendancesFallback(scheduleId, payload)
        : await StudentAttendanceService.submitAttendances(scheduleId, payload);
      if (res.success) {
        setSuccess(res.message || 'Absensi berhasil disimpan.');
        await load();
        return true;
      }
      setError(res.message || 'Gagal menyimpan absensi.');
      return false;
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal menyimpan absensi.'));
      setErrorCode(getErrorCode(e));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return { data, rows, loading, submitting, error, errorCode, success, summary, setStatus, selectAllPresent, submit, reload: load };
}
