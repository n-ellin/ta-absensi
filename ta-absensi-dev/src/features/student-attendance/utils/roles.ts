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
