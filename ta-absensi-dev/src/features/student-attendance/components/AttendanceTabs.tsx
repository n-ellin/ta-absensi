import { NavLink } from 'react-router-dom';
import { useSessionRoles } from '@/core/dummy/session';
import { hasRole } from '../utils/roles';

export function AttendanceTabs() {
  const roles = useSessionRoles();
  const tabs = [
    hasRole(roles, ['admin', 'waka_kurikulum', 'waka_kesiswaan']) && { to: '/absensi-siswa', label: 'Absensi Siswa' },
    hasRole(roles, ['guru_mapel', 'wali_kelas']) && { to: '/absensi-kelas', label: 'Absensi Kelas' },
    hasRole(roles, ['wali_kelas']) && { to: '/tinjau-izin', label: 'Tinjau Izin/Sakit' },
    { to: '/attendance/recap', label: 'Rekap Absensi' },
    { to: '/permission-letters', label: 'Surat Diunggah' },
  ].filter((tab) => !!tab);

  return (
    <nav className="d-flex flex-wrap gap-2" aria-label="Halaman absensi">
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={({ isActive }) => `btn btn-sm ${isActive ? 'btn-dark' : 'btn-outline-secondary bg-white'}`}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
