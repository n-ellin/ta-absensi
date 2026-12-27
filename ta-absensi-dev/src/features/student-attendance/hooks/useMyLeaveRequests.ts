import { useAuthStore } from '@/core/store/authStore';
import { useMaster, useMasterSync } from '@/features/master-data/data/store';
import { todayIso } from '../utils';
import { useLeaveRequests } from './useLeaveRequests';

/** Pengajuan milik siswa yang login. Untuk siswa inti, server mengirim pengajuan sekelas, jadi disaring dengan ID siswanya. */
export function useMyLeaveRequests(limit = 20) {
  useMasterSync();
  const user = useAuthStore((s) => s.user);
  const inti = user?.roles.includes('siswa_inti') ?? false;
  const loaded = useMaster((s) => !s.loading && s.loadedForToken !== null);
  const ownId = useMaster((s) => s.siswa.find((item) => item.userId === String(user?.id))?.id);
  const list = useLeaveRequests({ page: 1, limit }, 'list', inti ? Number(ownId) || null : undefined);

  const today = todayIso();
  const items = list.data?.items ?? [];
  const missing = inti && loaded && !ownId;
  const error = missing ? 'Data siswa Anda gagal dimuat. Muat ulang halaman.' : list.error;
  return {
    ...list,
    items,
    today: items.find((item) => item.date.slice(0, 10) <= today && (item.end_date ?? item.date).slice(0, 10) >= today),
    error,
    loading: !error && (list.loading || !list.data),
  };
}
