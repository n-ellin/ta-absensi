import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSessionRoles } from '@/core/session';
import { useAuthStore } from '@/core/store/authStore';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import { useData } from '@/features/reporting/shared';
import type { StudentAttendanceResponse } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';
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

  // Guru yang juga wali: server mencampur kedua cakupan bila kelasnya tidak dikirim, jadi tiap tab memilih kelasnya.
  const demo = useAuthStore((s) => !s.token || s.token.startsWith('dummy-token-'));
  const dual = !demo && !schoolView && teaches && roles.includes('wali_kelas');
  const [scope, setScope] = useState<'ajar' | 'wali'>('ajar');
  const [taughtId, setTaughtId] = useState('');
  const taughtIds = useMaster((s) => s.taughtIds);
  const ready = useMaster((s) => !s.loading && s.loadedForToken !== null);
  const failed = useMaster((s) => s.failed.some((key) => key === 'kelas' || key === 'taughtIds'));
  const homeroom = dual && scope === 'wali';
  // shortcut: kelas perwalian yang juga diajar hanya tampil di tab perwalian, pisahkan bila server punya saringan guru.
  const taught = kelas.filter((k) => taughtIds.includes(k.id) && k.id !== homeroomId);
  const activeClass = homeroom ? homeroomId : taughtId || taught[0]?.id;
  const list = useAttendanceList({ page: 1, limit: 20, date_from: today, date_to: today, status: from?.status }, dual ? Number(activeClass) || null : undefined);
  const { filter, setFilter } = list;
  const edit = useEditAttendance(list.reload);
  const dateFrom = filter.date_from ?? today;
  const dateTo = filter.date_to ?? today;
  const unfilled = useData(
    useCallback(() => StudentAttendanceService.listUnfilled(Number(userId), dateFrom, dateTo), [userId, dateFrom, dateTo]),
    !demo && !schoolView && teaches && !!userId,
  );

  const canEdit = schoolView ? hasRole(roles, ['admin', 'waka_kurikulum']) : hasRole(roles, ['guru_mapel', 'wali_kelas']);
  // Wali hanya punya satu kelas; daftar siswa ditolak server (403) untuk guru mapel.
  const showClass = schoolView || (teaches && !homeroom);
  const showStudent = schoolView || !teaches;
  const homeroomName = teaches && !homeroom ? undefined : kelas.find((k) => k.id === homeroomId)?.nama;

  return {
    ...list,
    edit,
    unfilled,
    schoolView,
    scope: dual ? scope : undefined,
    setScope: (next: 'ajar' | 'wali') => {
      setScope(next);
      setFilter((f) => ({ ...f, page: 1 }));
    },
    notice: !dual || !ready || Number(activeClass) ? undefined
      : failed ? 'Daftar kelas gagal dimuat. Muat ulang halaman.'
      : homeroom ? 'Anda belum ditugaskan sebagai wali kelas. Hubungi Admin untuk penugasannya.'
      : taughtIds.length ? 'Satu-satunya kelas yang Anda ajar adalah kelas perwalian Anda. Buka tab Kelas Perwalian.'
      : 'Belum ada jadwal mengajar untuk Anda minggu ini.',
    canEdit,
    showClass,
    showStudent,
    title: schoolView ? 'Absensi Siswa' : `Absensi Kelas${homeroomName ? ` — ${homeroomName}` : ''}`,
    subtitle: !schoolView
      ? 'Daftar absensi per siswa per jam pelajaran'
      : canEdit ? 'Pantau dan koreksi absensi seluruh kelas' : 'Pantau absensi seluruh kelas',
    classId: dual ? activeClass ?? '' : String(filter.class_id ?? ''),
    setClass: (id: string) => {
      if (dual) setTaughtId(id);
      setFilter((f) => ({ ...f, page: 1, class_id: Number(id) || undefined, student_id: undefined }));
    },
    classOptions: [...(dual ? [] : [{ value: '', label: 'Semua kelas' }]), ...(dual ? taught : kelas).map((k) => ({ value: k.id, label: k.nama }))],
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
