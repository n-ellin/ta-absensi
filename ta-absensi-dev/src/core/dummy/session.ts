import { create } from "zustand";

// Sesi DUMMY untuk slicing UI (Epic 3, 6, 10). Ganti dengan authStore saat API siap.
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

interface DummySession {
  roles: Role[];
  setRoles: (roles: Role[]) => void;
  hasRole: (...allowed: Role[]) => boolean;
}

export const useDummySession = create<DummySession>((set, get) => ({
  roles: ["admin"],
  setRoles: (roles) => set({ roles }),
  hasRole: (...allowed) => get().roles.some((r) => allowed.includes(r)),
}));
