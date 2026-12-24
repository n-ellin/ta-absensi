import type { Role } from "@/core/dummy/session";

export const base = "/manajemen-akun";
export const staffRoles: Role[] = [
  "admin",
  "waka_kurikulum",
  "waka_kesiswaan",
  "guru_mapel",
];
export type Account = {
  id: string;
  name: string;
  email: string;
  roles: Role[];
  active: boolean;
  archived?: boolean;
  archivedAt?: string;
  reason?: string;
  since?: string;
  nisn?: string;
  history?: boolean;
  scheduled?: number;
  updatedAt?: string;
};
export type AccountAction = "roles" | "status" | "delete";
export const isStudent = (a: Account) =>
  a.roles.some((r) => r === "siswa" || r === "siswa_inti");

// Backend hanya menerima kode deactivation_reason, bukan teks bebas.
export const REASON_LABELS: Record<string, string> = {
  graduated: "Lulus",
  transferred: "Keluar / Mutasi",
  manual_admin: "Lainnya / Manual Admin",
};
export const reasonLabel = (code?: string) =>
  code ? (REASON_LABELS[code] ?? code) : "-";
// "Lulus" hanya untuk siswa (backend menolak untuk non-siswa).
export const reasonOptions = (student: boolean) =>
  Object.entries(REASON_LABELS)
    .filter(([value]) => student || value !== "graduated")
    .map(([value, label]) => ({ value, label }));
