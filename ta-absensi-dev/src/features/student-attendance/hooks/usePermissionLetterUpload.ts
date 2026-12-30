import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/Toast';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import type { PermissionLetterType } from '../interface';
import { permissionLetterSchema, type PermissionLetterValues } from '../schemas/permissionLetterSchema';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorMessage, todayIso } from '../utils';
import { usePermissionLetters } from './usePermissionLetters';

export function usePermissionLetterUpload(type: PermissionLetterType) {
  useMasterSync();
  const classId = useMaster(currentClassId);
  const siswa = useMaster((s) => s.siswa);
  const letters = usePermissionLetters(type);
  const toast = useToast((s) => s.show);
  const [failure, setFailure] = useState<string | null>(null);
  const { register, handleSubmit, control, setValue, reset, formState } = useForm<PermissionLetterValues>({
    resolver: zodResolver(permissionLetterSchema(type)),
    defaultValues: { studentId: '', letterDate: todayIso(), leaveTime: '', note: '' },
  });
  const evidence = useWatch({ control, name: 'evidence' }) as File | undefined;
  const studentId = useWatch({ control, name: 'studentId' });

  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      const fd = new FormData();
      fd.append('student_id', values.studentId);
      fd.append('type', type);
      fd.append('letter_date', values.letterDate);
      if (values.leaveTime) fd.append('leave_time', values.leaveTime.replace('.', ':'));
      if (values.note) fd.append('note', values.note);
      fd.append('evidence_file', values.evidence);
      await StudentAttendanceService.uploadPermissionLetter(fd);
      toast('Surat berhasil diunggah.', 'success');
      reset();
      await letters.reload();
    } catch (e) {
      setFailure(getErrorMessage(e, 'Gagal mengunggah surat.'));
    }
  });

  return {
    letters,
    studentId,
    letterDate: useWatch({ control, name: 'letterDate' }),
    setLetterDate: (value: string) => setValue('letterDate', value, { shouldValidate: formState.isSubmitted }),
    leaveTime: useWatch({ control, name: 'leaveTime' }),
    setLeaveTime: (value: string) => setValue('leaveTime', value, { shouldValidate: formState.isSubmitted }),
    failure,
    evidence,
    submit,
    submitting: formState.isSubmitting,
    errors: formState.errors,
    // ID demo berbentuk "s12"; ID server sudah angka.
    studentOptions: siswa.filter((s) => s.kelasId === classId && s.aktif).map((s) => ({ value: s.id.replace(/\D/g, ''), label: s.nama })),
    setStudent: (value: string) => setValue('studentId', value, { shouldValidate: true }),
    setEvidence: (file?: File) => setValue('evidence', file as File, { shouldValidate: true }),
    dateField: register('letterDate'),
    noteField: register('note'),
  };
}
