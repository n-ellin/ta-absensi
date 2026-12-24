import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import type { AttendanceStatus, StudentAttendanceResponse } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorCode, getErrorMessage } from '../utils';

const OUTDATED = ['STALE_DATA', 'ATTENDANCE_NOT_FOUND'];

export function useEditAttendance(reload: () => void) {
  const [editing, setEditing] = useState<StudentAttendanceResponse | null>(null);
  const [status, setStatus] = useState<AttendanceStatus>('hadir');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<{ message: string; outdated: boolean } | null>(null);
  const toast = useToast((s) => s.show);

  const open = (item: StudentAttendanceResponse) => {
    setEditing(item);
    setStatus(item.status);
    setNote(item.note ?? '');
    setFailure(null);
  };
  const close = () => { if (!saving) setEditing(null); };
  const refresh = () => { setEditing(null); reload(); };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setFailure(null);
    try {
      await StudentAttendanceService.updateAttendance(editing.id, { status, note: note.trim(), updated_at: editing.updated_at });
      toast('Status absensi berhasil diperbarui.', 'success');
      refresh();
    } catch (e) {
      setFailure({ message: getErrorMessage(e, 'Gagal memperbarui absensi.'), outdated: OUTDATED.includes(getErrorCode(e) ?? '') });
    } finally {
      setSaving(false);
    }
  };

  return { editing, status, setStatus, note, setNote, saving, failure, open, close, refresh, save };
}
