import { useLocation } from 'react-router-dom';
import { useSessionRoles } from '@/core/dummy/session';
import { useAuthStore } from '@/core/store/authStore';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import type { StudentAttendanceResponse } from '../interface';
import { todayIso } from '../utils';
import { canEditRow, hasRole } from '../utils/roles';
import { useAttendanceList } from './useAttendanceList';
import { useEditAttendance } from './useEditAttendance';

export function useAttendanceListPage() {
  useMasterSync();
  const roles = useSessionRoles();
  // Beranda mengirim status supaya daftarnya sama dengan angka di kartu.
  const { pathname, state: from } = useLocation();
  const userId = useAuthStore((s) => s.user?.id);
  const homeroomId = useMaster(currentClassId);
  const kelas = useMaster((s) => s.kelas);
  const siswa = useMaster((s) => s.siswa);

  const staff = hasRole(roles, ['admin', 'waka_kurikulum', 'waka_kesiswaan']);
  const schoolView = pathname === '/absensi-siswa' || (pathname === '/attendance' && staff);
  const teaches = roles.includes('guru_mapel');
  const today = todayIso();
  const list = useAttendanceList({ page: 1, limit: 20, date_from: today, date_to: today, status: from?.status });
  const { filter, setFilter } = list;
  const edit = useEditAttendance(list.reload);

  const canEdit = schoolView ? hasRole(roles, ['admin', 'waka_kurikulum']) : hasRole(roles, ['guru_mapel', 'wali_kelas']);
  // Wali hanya punya satu kelas; daftar siswa ditolak server (403) untuk guru mapel.
  const showClass = schoolView || teaches;
  const showStudent = schoolView || !teaches;
  const homeroomName = teaches ? undefined : kelas.find((k) => k.id === homeroomId)?.nama;

  return {
    ...list,
    edit,
    schoolView,
    canEdit,
    showClass,
    showStudent,
    title: schoolView ? 'Absensi Siswa' : `Absensi Kelas${homeroomName ? ` — ${homeroomName}` : ''}`,
    subtitle: !schoolView
      ? 'Daftar absensi per siswa per jam pelajaran'
      : canEdit ? 'Pantau dan koreksi absensi seluruh kelas' : 'Pantau absensi seluruh kelas',
    classOptions: [{ value: '', label: 'Semua kelas' }, ...kelas.map((k) => ({ value: k.id, label: k.nama }))],
    studentOptions: [
      { value: '', label: 'Semua siswa' },
      ...siswa.filter((s) => !filter.class_id || s.kelasId === String(filter.class_id)).map((s) => ({ value: s.id, label: s.nama })),
    ],
    change: (patch: Partial<typeof filter>) => setFilter((f) => ({ ...f, ...patch, page: 1 })),
    setRange: ({ start, end }: { start: string; end: string }) =>
      setFilter((f) => ({ ...f, page: 1, date_from: start || today, date_to: end || today })),
    canEditItem: (item: StudentAttendanceResponse) => canEdit && canEditRow(roles, item, { userId, homeroomId, today }),
  };
}
