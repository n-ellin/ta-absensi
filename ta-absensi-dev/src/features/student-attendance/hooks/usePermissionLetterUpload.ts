import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/components/ui/Toast';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import { permissionLetterSchema, type PermissionLetterValues } from '../schemas/permissionLetterSchema';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorMessage, todayIso } from '../utils';
import { usePermissionLetters } from './usePermissionLetters';

export function usePermissionLetterUpload() {
  useMasterSync();
  const classId = useMaster(currentClassId);
  const siswa = useMaster((s) => s.siswa);
  const letters = usePermissionLetters();
  const toast = useToast((s) => s.show);
  const [failure, setFailure] = useState<string | null>(null);
  // Isian file tidak bisa dikosongkan lewat nilai, jadi elemennya dibuat ulang setelah berhasil.
  const [fileKey, setFileKey] = useState(0);
  const { register, handleSubmit, control, setValue, reset, formState } = useForm<PermissionLetterValues>({
    resolver: zodResolver(permissionLetterSchema),
    defaultValues: { type: 'pulang_tatib', studentId: '', letterDate: todayIso(), note: '' },
  });
  const type = useWatch({ control, name: 'type' });
  const studentId = useWatch({ control, name: 'studentId' });

  const submit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      const fd = new FormData();
      fd.append('student_id', values.studentId);
      fd.append('type', values.type);
      fd.append('letter_date', values.letterDate);
      if (values.note) fd.append('note', values.note);
      fd.append('evidence_file', values.evidence);
      await StudentAttendanceService.uploadPermissionLetter(fd);
      toast('Surat berhasil diunggah.', 'success');
      reset();
      setFileKey((key) => key + 1);
      await letters.reload();
    } catch (e) {
      setFailure(getErrorMessage(e, 'Gagal mengunggah surat.'));
    }
  });

  return {
    letters,
    type,
    studentId,
    failure,
    fileKey,
    submit,
    submitting: formState.isSubmitting,
    errors: formState.errors,
    // ID demo berbentuk "s12"; ID server sudah angka.
    studentOptions: siswa.filter((s) => s.kelasId === classId && s.aktif).map((s) => ({ value: s.id.replace(/\D/g, ''), label: s.nama })),
    setType: (value: PermissionLetterValues['type']) => setValue('type', value),
    setStudent: (value: string) => setValue('studentId', value, { shouldValidate: true }),
    setEvidence: (file?: File) => setValue('evidence', file as File, { shouldValidate: true }),
    dateField: register('letterDate'),
    noteField: register('note'),
  };
}
