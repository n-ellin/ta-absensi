import type { StudentAttendanceResponse } from '../interface';

export function hasRole(userRoles: string[] | undefined, roles: string[]) {
  if (!userRoles?.length) return false;
  return roles.some((r) => userRoles.includes(r));
}

export function isStaffAdminRole(role: string) {
  return ['admin', 'waka_kurikulum', 'waka_kesiswaan'].includes(role);
}

export function canEditAttendance(role: string) {
  return ['admin', 'waka_kurikulum', 'wali_kelas', 'guru_mapel'].includes(role);
}

/** Sama dengan aturan server untuk PATCH /attendances/{id}, supaya tombol "Ubah" tidak muncul di baris yang pasti ditolak. */
export function canEditRow(
  roles: string[],
  row: Pick<StudentAttendanceResponse, 'class_id' | 'created_by' | 'schedule'>,
  me: { userId?: number; homeroomId: string; today: string },
) {
  if (hasRole(roles, ['admin', 'waka_kurikulum'])) return true;
  if (roles.includes('wali_kelas') && String(row.class_id) === me.homeroomId) return true;
  return roles.includes('guru_mapel') && row.created_by === me.userId && row.schedule?.date?.slice(0, 10) === me.today;
}

export function canReviewLeave(role: string) {
  return role === 'wali_kelas';
}

export function canSubmitLeave(role: string) {
  return role === 'siswa' || role === 'siswa_inti';
}

export function canUploadPermissionLetter(role: string) {
  return role === 'siswa_inti';
}

export function canAccessRecap(role: string) {
  return ['admin', 'waka_kurikulum', 'waka_kesiswaan', 'guru_mapel', 'wali_kelas'].includes(role);
}
