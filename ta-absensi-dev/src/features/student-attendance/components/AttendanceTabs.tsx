import { RouteTabs } from '@/components/ui/RouteTabs';
import { PRD_REVISI } from '@/core/prdRevisi';
import { useSessionRoles } from '@/core/session';
import { hasRole } from '../utils/roles';

export function AttendanceTabs() {
  const roles = useSessionRoles();
  const tabs = [
    hasRole(roles, ['admin', 'waka_kurikulum', 'waka_kesiswaan']) && { to: '/absensi-siswa', label: 'Absensi Siswa' },
    hasRole(roles, ['guru_mapel', 'wali_kelas']) && { to: '/absensi-kelas', label: 'Absensi Kelas' },
    hasRole(roles, ['wali_kelas']) && { to: '/tinjau-izin', label: 'Tinjau Izin/Sakit' },
    { to: '/attendance/recap', label: 'Rekap Absensi' },
    { to: '/permission-letters', label: 'Surat Diunggah' },
    PRD_REVISI && { to: '/dispensasi', label: 'Dispensasi' },
  ].filter((tab) => !!tab);

  return <RouteTabs label="Halaman absensi" tabs={tabs} />;
}
