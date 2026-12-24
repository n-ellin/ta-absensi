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
