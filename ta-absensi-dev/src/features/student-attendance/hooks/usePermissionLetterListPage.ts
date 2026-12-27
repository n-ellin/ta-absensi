import { useState } from 'react';
import { useSessionRoles } from '@/core/session';
import { useMaster, useMasterSync } from '@/features/master-data/data/store';
import type { PermissionLetterResponse } from '../interface';
import { hasRole } from '../utils/roles';
import { usePermissionLetters } from './usePermissionLetters';

export function usePermissionLetterListPage() {
  useMasterSync();
  const roles = useSessionRoles();
  const kelas = useMaster((s) => s.kelas);
  const [preview, setPreview] = useState<PermissionLetterResponse | null>(null);
  const staff = hasRole(roles, ['admin', 'waka_kurikulum', 'waka_kesiswaan']);
  const teaches = roles.includes('guru_mapel');
  // Server hanya mengirim surat milik siswa itu sendiri.
  const own = roles.includes('siswa');

  return {
    ...usePermissionLetters(),
    preview,
    setPreview,
    own,
    subtitle: own ? 'Surat pulang dan dispensasi atas nama Anda' : staff ? 'Surat pulang dan dispensasi seluruh kelas' : teaches ? 'Surat pulang dan dispensasi dari Siswa Inti' : 'Surat dari kelas perwalian Anda',
    showClass: staff || teaches,
    classOptions: [{ value: '', label: 'Semua kelas' }, ...kelas.map((k) => ({ value: k.id, label: k.nama }))],
    className: (id: number) => kelas.find((k) => k.id === String(id))?.nama ?? '-',
  };
}
