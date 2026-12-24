import { useSessionRoles } from '@/core/dummy/session';
import { useMaster, useMasterSync } from '@/features/master-data/data/store';
import { hasRole } from '../utils/roles';
import { useAttendanceRecap } from './useAttendanceRecap';

export function useAttendanceRecapPage() {
  useMasterSync();
  const roles = useSessionRoles();
  const kelas = useMaster((s) => s.kelas);
  const recap = useAttendanceRecap({ page: 1, limit: 20, preset: 'this_month' });
  const { filter, setFilter, data } = recap;
  const staff = hasRole(roles, ['admin', 'waka_kurikulum', 'waka_kesiswaan']);
  const teaches = roles.includes('guru_mapel');

  return {
    ...recap,
    empty: data?.summary.total === 0,
    subtitle: staff ? 'Status per slot pelajaran, Hari Alpha per hari' : teaches ? 'Kehadiran siswa pada jadwal yang Anda ajar' : 'Kehadiran siswa kelas perwalian Anda',
    showClass: staff || teaches,
    classOptions: [{ value: '', label: staff ? 'Semua kelas' : 'Semua kelas ajar' }, ...kelas.map((k) => ({ value: k.id, label: k.nama }))],
    // Rentang untuk "Minggu Ini"/"Bulan Ini" dihitung server.
    range: { start: filter.date_from ?? data?.date_from ?? '', end: filter.date_to ?? data?.date_to ?? '' },
    setPreset: (preset: 'this_week' | 'this_month') => setFilter((f) => ({ ...f, page: 1, preset, date_from: undefined, date_to: undefined })),
    setRange: ({ start, end }: { start: string; end: string }) =>
      setFilter((f) => ({ ...f, page: 1, preset: start ? undefined : 'this_month', date_from: start || undefined, date_to: end || undefined })),
    setClass: (id: string) => setFilter((f) => ({ ...f, page: 1, class_id: Number(id) || undefined })),
    setPage: (page: number) => setFilter((f) => ({ ...f, page })),
  };
}
