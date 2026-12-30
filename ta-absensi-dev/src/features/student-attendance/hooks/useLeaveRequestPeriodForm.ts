import { useCallback, useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/Toast';
import { useData } from '@/features/reporting/shared';
import type { DurationValues } from '../schemas/durationSchema';
import { leaveRequestPeriodSchema, type LeaveRequestPeriodValues } from '../schemas/leaveRequestSchema';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorMessage, minutesUntilLeaveDeadline, todayIso } from '../utils';
import { addDays } from '../utils/date';
import { appendDuration, useLessonPeriods } from './useLessonPeriods';
import { useMyLeaveRequests } from './useMyLeaveRequests';

export function useLeaveRequestPeriodForm() {
  const mine = useMyLeaveRequests();
  const toast = useToast((s) => s.show);
  const [minutesLeft, setMinutesLeft] = useState(() => minutesUntilLeaveDeadline());
  const [failure, setFailure] = useState<string | null>(null);
  // Lewat pukul 09.00 hanya izin untuk hari berikutnya yang masih bisa diajukan.
  const firstDate = minutesLeft > 0 ? todayIso() : addDays(todayIso(), 1);
  const { register, handleSubmit, control, setValue, getValues, formState } = useForm<LeaveRequestPeriodValues>({
    resolver: zodResolver(leaveRequestPeriodSchema),
    defaultValues: { reason: '', duration: { date: firstDate, endDate: firstDate, span: 'penuh', from: '', to: '' } },
  });
  const type = useWatch({ control, name: 'type' });
  const duration = useWatch({ control, name: 'duration' });
  const periods = useLessonPeriods(duration.date, duration.span === 'jam');

  useEffect(() => {
    const timer = setInterval(() => setMinutesLeft(minutesUntilLeaveDeadline()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const { date, endDate } = duration;
  const checkSchedule = useCallback(() => StudentAttendanceService.hasScheduleOn(date), [date]);
  // Gagal memeriksa jadwal: form tetap terbuka, server memeriksa lagi saat dikirim.
  const schedule = useData(checkSchedule);

  const overlap = mine.items.find((item) =>
    item.status !== 'ditolak' && item.date.slice(0, 10) <= endDate && (item.end_date ?? item.date).slice(0, 10) >= date);
  const blocked = overlap
    ? overlap.status === 'draft' ? 'Anda sudah memiliki pengajuan yang sedang ditinjau untuk tanggal ini.' : 'Pengajuan Anda untuk tanggal ini sudah disetujui.'
    : date === todayIso() && minutesLeft <= 0 ? 'Pengajuan untuk hari ini sudah ditutup (batas pukul 09.00).'
    : schedule.data === false ? 'Tidak ada jadwal pelajaran atau kegiatan sekolah pada tanggal ini.'
    : null;

  const setDuration = (patch: Partial<DurationValues>) =>
    setValue('duration', { ...getValues('duration'), ...patch }, { shouldValidate: formState.isSubmitted });

  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      const fd = new FormData();
      fd.append('type', values.type);
      appendDuration(fd, values.duration, periods.data);
      fd.append('reason', values.reason);
      fd.append('evidence_file', values.evidence);
      await StudentAttendanceService.submitLeaveRequest(fd);
      toast('Pengajuan izin/sakit berhasil dikirim.', 'success');
      await mine.reload();
    } catch (e) {
      setFailure(getErrorMessage(e, 'Gagal mengirim pengajuan.'));
    }
  });

  return {
    loading: mine.loading,
    blocked,
    rejected: !overlap && mine.today?.status === 'ditolak' && date === todayIso(),
    timeLeft: minutesLeft > 0 && date === todayIso() ? `${Math.floor(minutesLeft / 60)} jam ${minutesLeft % 60} menit` : null,
    failure,
    submit,
    submitting: formState.isSubmitting,
    errors: formState.errors,
    type,
    duration,
    setDuration,
    periods,
    evidence: useWatch({ control, name: 'evidence' }) as File | undefined,
    setType: (value: LeaveRequestPeriodValues['type']) => {
      setValue('type', value, { shouldValidate: true });
      // Sakit selalu mulai hari ini; izin selalu satu hari.
      if (value === 'sakit') setDuration({ date: todayIso(), endDate: todayIso(), from: '', to: '' });
      else setDuration({ endDate: getValues('duration.date') });
    },
    setEvidence: (file?: File) => setValue('evidence', file as File, { shouldValidate: true }),
    reasonField: register('reason'),
  };
}
