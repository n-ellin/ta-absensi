import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/Toast';
import { leaveRequestSchema, type LeaveRequestValues } from '../schemas/leaveRequestSchema';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorCode, getErrorMessage, minutesUntilLeaveDeadline, todayIso } from '../utils';
import { useMyLeaveRequests } from './useMyLeaveRequests';

export function useLeaveRequestSubmit() {
  const mine = useMyLeaveRequests();
  const toast = useToast((s) => s.show);
  const [minutesLeft, setMinutesLeft] = useState(() => minutesUntilLeaveDeadline());
  const [failure, setFailure] = useState<string | null>(null);
  const [noSchedule, setNoSchedule] = useState<boolean>();
  const { register, handleSubmit, control, setValue, formState } = useForm<LeaveRequestValues>({
    resolver: zodResolver(leaveRequestSchema),
    defaultValues: { reason: '' },
  });
  const type = useWatch({ control, name: 'type' });
  const evidence = useWatch({ control, name: 'evidence' }) as File | undefined;

  useEffect(() => {
    const timer = setInterval(() => setMinutesLeft(minutesUntilLeaveDeadline()), 15_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Gagal memeriksa jadwal: form tetap dibuka, server memeriksa lagi saat dikirim.
    StudentAttendanceService.hasScheduleOn(todayIso()).then((has) => setNoSchedule(!has), () => setNoSchedule(false));
  }, []);

  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      const fd = new FormData();
      fd.append('type', values.type);
      fd.append('date', todayIso());
      fd.append('reason', values.reason);
      fd.append('evidence_file', values.evidence);
      await StudentAttendanceService.submitLeaveRequest(fd);
      toast('Pengajuan izin/sakit berhasil dikirim.', 'success');
      await mine.reload();
    } catch (e) {
      if (getErrorCode(e) === 'NO_ACTIVE_SCHEDULE_ON_DATE') setNoSchedule(true);
      else setFailure(getErrorMessage(e, 'Gagal mengirim pengajuan.'));
    }
  });

  const status = mine.today?.status;
  const state = mine.loading ? 'loading' as const
    : status === 'draft' ? 'review' as const
    : status === 'disetujui' ? 'approved' as const
    : minutesLeft <= 0 ? 'closed' as const
    : noSchedule === undefined ? 'loading' as const
    : noSchedule ? 'holiday' as const
    : 'open' as const;

  return {
    state,
    rejected: status === 'ditolak',
    timeLeft: `${Math.floor(minutesLeft / 60)} jam ${minutesLeft % 60} menit`,
    failure,
    submit,
    submitting: formState.isSubmitting,
    errors: formState.errors,
    type,
    evidence,
    setType: (value: LeaveRequestValues['type']) => setValue('type', value, { shouldValidate: true }),
    setEvidence: (file?: File) => setValue('evidence', file as File, { shouldValidate: true }),
    reasonField: register('reason'),
  };
}
