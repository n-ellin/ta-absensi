import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { dispensationService } from '../services/dispensationService';
import { getErrorCode, getErrorMessage } from '../utils';
import { useDispensations } from './useDispensations';

const OUTDATED = ['DISPENSATION_ALREADY_REVIEWED', 'DISPENSATION_NOT_FOUND'];

/** Hanya yang masih Draft, dari semua tanggal, karena dispensasi bisa diajukan jauh hari. Hasilnya dilihat di Riwayat Dispensasi. */
export function useDispensationReview() {
  const list = useDispensations({ status: 'draft' });
  const toast = useToast((s) => s.show);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [confirming, setConfirming] = useState<'approve' | 'reject' | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<{ message: string; outdated: boolean } | null>(null);
  const items = list.data?.items ?? [];
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  const refresh = () => { setConfirming(null); setSelectedId(null); list.change({}); };

  const confirm = async () => {
    if (!selected || !confirming) return;
    setSaving(true);
    setFailure(null);
    try {
      await dispensationService.review(selected.id, confirming);
      toast(confirming === 'approve' ? 'Dispensasi disetujui.' : 'Dispensasi ditolak.', 'success');
      refresh();
    } catch (e) {
      setFailure({ message: getErrorMessage(e, 'Gagal memproses dispensasi.'), outdated: OUTDATED.includes(getErrorCode(e) ?? '') });
    } finally {
      setSaving(false);
    }
  };

  return {
    list, items, selected, confirming, saving, failure, refresh, confirm,
    select: setSelectedId,
    ask: (kind: 'approve' | 'reject') => { setFailure(null); setConfirming(kind); },
    cancel: () => { if (!saving) setConfirming(null); },
  };
}
