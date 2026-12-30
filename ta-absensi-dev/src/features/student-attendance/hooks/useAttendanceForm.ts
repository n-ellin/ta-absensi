import { useCallback, useEffect, useMemo, useState } from 'react';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { AttendanceStatus, ScheduleAttendanceFormResponse } from '../interface';
import { useToast } from '@/components/ui/Toast';
import { useSessionRoles } from '@/core/session';
import { useAuthStore } from '@/core/store/authStore';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import type { FormRow } from '../components/AttendanceChecklistForm';
import { getErrorCode, getErrorMessage, pendingLabel, todayIso } from '../utils';
import { lateReasonSchema } from '../schemas/lateAttendanceSchema';
import { canEditRow } from '../utils/roles';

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

export type ChecklistMode = 'guru' | 'fallback' | 'terlambat';

export function useAttendanceForm(scheduleId: number, mode: ChecklistMode) {
  const [data, setData] = useState<ScheduleAttendanceFormResponse | null>(null);
  const [rows, setRows] = useState<FormRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | undefined>();
  const toast = useToast((s) => s.show);
  const [success, setSuccess] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string>();
  useMasterSync();
  const roles = useSessionRoles();
  const userId = useAuthStore((s) => s.user?.id);
  const homeroomId = useMaster(currentClassId);

  const recorded = Boolean(data?.is_already_recorded);
  // Form hanya terbuka untuk guru yang mengisinya, jadi created_by dianggap akun ini; server tetap memeriksa tiap baris.
  const canEdit = recorded && !!data && canEditRow(
    roles,
    { class_id: data.schedule.class_id, created_by: userId ?? 0, schedule: data.schedule },
    { userId, homeroomId, today: todayIso() },
  );
  const changed = recorded ? rows.filter((r) => r.attendance_id && r.selectedStatus !== r.status) : [];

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
    setRows((prev) => prev.map((r) => (!r.selectedStatus && !pendingLabel(r) ? { ...r, selectedStatus: 'hadir' } : r)));
  };

  const summary = useMemo(() => {
    const counts = { hadir: 0, izin: 0, sakit: 0, alpha: 0, dispensasi: 0, empty: 0 };
    for (const r of rows) {
      if (!r.selectedStatus) counts.empty++;
      else counts[r.selectedStatus]++;
    }
    return counts;
  }, [rows]);

  /** Ceklis yang sudah tercatat tidak bisa dikirim ulang; server hanya menerima perubahan per siswa. */
  const saveChanges = async () => {
    setSubmitting(true);
    const failed: string[] = [];
    for (const r of changed) {
      try {
        await StudentAttendanceService.updateAttendance(r.attendance_id!, { status: r.selectedStatus as AttendanceStatus, updated_at: r.updated_at! });
      } catch (e) {
        failed.push(`${r.name}: ${getErrorMessage(e, 'Gagal memperbarui absensi.')}`);
      }
    }
    await load();
    if (failed.length) setError(`${failed.length} dari ${changed.length} perubahan belum tersimpan. ${failed.join(' · ')}`);
    else setSuccess('Perubahan absensi berhasil disimpan.');
    setSubmitting(false);
    return !failed.length;
  };

  const submit = async () => {
    setError(null);
    setErrorCode(undefined);
    setSuccess(null);
    if (recorded) return saveChanges();
    const emptyCount = rows.filter((r) => !r.selectedStatus).length;
    if (emptyCount > 0) {
      toast(`${emptyCount} siswa belum memiliki status kehadiran`, 'danger');
      return false;
    }
    if (mode === 'terlambat') {
      const check = lateReasonSchema.safeParse(reason);
      setReasonError(check.error?.issues[0].message);
      if (!check.success) return false;
    }
    setSubmitting(true);
    try {
      const payload = { ...(mode === 'terlambat' && { correction_reason: reason.trim() }), items: rows.map((r) => ({ student_id: r.student_id, status: r.selectedStatus as AttendanceStatus, note: r.note })) };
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

  return { data, rows, loading, submitting, error, errorCode, success, summary, recorded, canEdit, changedCount: changed.length, setStatus, selectAllPresent, submit, reload: load, reason, reasonError, setReason: (value: string) => { setReason(value); setReasonError(undefined); } };
}
