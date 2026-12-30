import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorCode, getErrorMessage, todayIso } from '../utils';
import { useLeaveRequests } from './useLeaveRequests';

const OUTDATED = ['LEAVE_REQUEST_ALREADY_REVIEWED', 'LEAVE_REQUEST_NOT_FOUND'];

export function useLeaveReview() {
  const today = todayIso();
  // Bukan /classes/my/leave-summary: endpoint itu menyembunyikan alasan dan bukti.
  const { filter, setFilter, data, loading, error, reload } = useLeaveRequests({ date: today, page: 1, limit: 100 });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirming, setConfirming] = useState<'approve' | 'reject' | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<{ message: string; outdated: boolean } | null>(null);
  const toast = useToast((s) => s.show);

  const items = [...(data?.items ?? [])].sort((a, b) => Number(b.status === 'draft') - Number(a.status === 'draft'));
  const selected = items.find((item) => item.id === selectedId) ?? items[0];
  const date = filter.date ?? today;

  const ask = (kind: 'approve' | 'reject') => { setFailure(null); setConfirming(kind); };
  const cancel = () => { if (!saving) setConfirming(null); };
  const refresh = () => { setConfirming(null); void reload(); };

  const confirm = async () => {
    if (!selected || !confirming) return;
    setSaving(true);
    setFailure(null);
    try {
      if (confirming === 'approve') await StudentAttendanceService.approveLeaveRequest(selected.id);
      else await StudentAttendanceService.rejectLeaveRequest(selected.id);
      toast(confirming === 'approve' ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.', 'success');
      setSelectedId(null);
      refresh();
    } catch (e) {
      setFailure({ message: getErrorMessage(e, 'Gagal memproses pengajuan.'), outdated: OUTDATED.includes(getErrorCode(e) ?? '') });
    } finally {
      setSaving(false);
    }
  };

  return {
    date,
    isToday: date === today,
    setDate: (value: string) => { setSelectedId(null); setFilter((f) => ({ ...f, date: value || today })); },
    items,
    drafts: items.filter((item) => item.status === 'draft').length,
    selected,
    select: setSelectedId,
    loading: loading || (!data && !error),
    error,
    reload,
    confirming, ask, cancel, confirm, refresh, saving, failure,
  };
}
