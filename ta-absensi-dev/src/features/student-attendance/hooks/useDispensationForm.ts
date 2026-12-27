import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/Toast';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import { dispensationSchema, type DispensationValues } from '../schemas/dispensationSchema';
import type { DurationValues } from '../schemas/durationSchema';
import { dispensationService } from '../services/dispensationService';
import { getErrorMessage, todayIso } from '../utils';
import { useDispensations } from './useDispensations';
import { appendDuration, useLessonPeriods } from './useLessonPeriods';

const empty = (): Partial<DispensationValues> & { duration: DurationValues } => ({
  studentIds: [], duration: { date: todayIso(), endDate: todayIso(), span: 'penuh', from: '', to: '' }, purpose: '', evidence: undefined,
});

export function useDispensationForm() {
  useMasterSync();
  const classId = useMaster(currentClassId);
  const siswa = useMaster((s) => s.siswa);
  const history = useDispensations();
  const toast = useToast((s) => s.show);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, control, setValue, getValues, reset, formState } = useForm<DispensationValues>({
    resolver: zodResolver(dispensationSchema),
    defaultValues: empty(),
  });
  const duration = useWatch({ control, name: 'duration' });
  const periods = useLessonPeriods(duration.date, duration.span === 'jam');

  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      const fd = new FormData();
      for (const id of values.studentIds) fd.append('student_ids[]', id);
      appendDuration(fd, values.duration, periods.data);
      fd.append('purpose', values.purpose);
      fd.append('evidence_file', values.evidence);
      await dispensationService.submit(fd);
      toast('Dispensasi berhasil diajukan.', 'success');
      reset(empty());
      history.change({});
    } catch (e) {
      setFailure(getErrorMessage(e, 'Gagal mengajukan dispensasi.'));
    }
  });

  return {
    history,
    failure,
    submit,
    submitting: formState.isSubmitting,
    errors: formState.errors,
    duration,
    periods,
    studentIds: useWatch({ control, name: 'studentIds' }),
    evidence: useWatch({ control, name: 'evidence' }) as File | undefined,
    studentOptions: siswa.filter((s) => s.kelasId === classId && s.aktif).map((s) => ({ value: s.id.replace(/\D/g, ''), label: s.nama })),
    setStudents: (value: string[]) => setValue('studentIds', value, { shouldValidate: true }),
    setDuration: (patch: Partial<DurationValues>) => setValue('duration', { ...getValues('duration'), ...patch }, { shouldValidate: formState.isSubmitted }),
    setEvidence: (file?: File) => setValue('evidence', file as File, { shouldValidate: true }),
    purposeField: register('purpose'),
  };
}
