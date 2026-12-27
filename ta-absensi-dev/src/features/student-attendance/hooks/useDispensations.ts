import { useCallback, useState } from 'react';
import { useSessionRoles } from '@/core/session';
import { useMaster, useMasterSync } from '@/features/master-data/data/store';
import { useData } from '@/features/reporting/shared';
import type { DispensationListFilter, DispensationResponse } from '../interface/dispensation';
import { dispensationService } from '../services/dispensationService';
import { hasRole } from '../utils/roles';

export function useDispensations(initial: DispensationListFilter = {}) {
  const [filter, setFilter] = useState<DispensationListFilter>({ page: 1, limit: 20, ...initial });
  const load = useCallback((signal: AbortSignal) => dispensationService.list(filter, signal), [filter]);
  return {
    ...useData(load),
    filter,
    change: (patch: DispensationListFilter) => setFilter((f) => ({ ...f, page: 1, ...patch })),
  };
}

export function useDispensationHistory() {
  useMasterSync();
  const roles = useSessionRoles();
  const kelas = useMaster((s) => s.kelas);
  const [preview, setPreview] = useState<DispensationResponse | null>(null);
  const staff = hasRole(roles, ['admin', 'waka_kurikulum', 'waka_kesiswaan']);
  const teaches = roles.includes('guru_mapel');
  return {
    ...useDispensations(),
    preview,
    setPreview,
    own: !staff && !hasRole(roles, ['guru_mapel', 'wali_kelas']),
    subtitle: staff ? 'Dispensasi seluruh kelas' : teaches ? 'Dispensasi siswa di kelas yang Anda ajar' : 'Dispensasi siswa di kelas perwalian Anda',
    showClass: staff || teaches,
    classOptions: [{ value: '', label: 'Semua kelas' }, ...kelas.map((k) => ({ value: k.id, label: k.nama }))],
    className: (item: DispensationResponse) => item.class?.name ?? kelas.find((k) => k.id === String(item.class_id))?.nama ?? '-',
  };
}
