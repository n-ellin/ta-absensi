import { needsWebOnlyNotice } from "@/features/auth/utils/deviceInfo";
import { useMemo } from "react";
import { useAuthStore } from "@/core/store/authStore";

export const ROLE_LABEL = {
  admin: "Admin",
  waka_kurikulum: "Waka Kurikulum",
  waka_kesiswaan: "Waka Kesiswaan",
  guru_mapel: "Guru Mata Pelajaran",
  wali_kelas: "Wali Kelas",
  siswa_inti: "Siswa Inti",
  siswa: "Siswa",
} as const;

export type Role = keyof typeof ROLE_LABEL;
export const ALL_ROLES = Object.keys(ROLE_LABEL) as Role[];

const VALID_ROLES = new Set<string>(ALL_ROLES);

export function normalizeRoles(raw?: string[] | null): Role[] {
  if (!raw?.length) return [];
  return raw
    .map((r) => r.trim().toLowerCase().replace(/[\s-]+/g, "_"))
    .filter((r): r is Role => VALID_ROLES.has(r));
}

export function useSessionRoles(): Role[] {
  const raw = useAuthStore((s) => s.user?.roles);
  return useMemo(() => normalizeRoles(raw).filter(role => !needsWebOnlyNotice([role], navigator)), [raw]);
}

export function useHasRole(...allowed: Role[]): boolean {
  const roles = useSessionRoles();
  return roles.some((r) => allowed.includes(r));
}
