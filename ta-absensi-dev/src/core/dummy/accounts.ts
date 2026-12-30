import type { AuthData, User } from "@/features/auth/interface/auth";
import { ALL_ROLES, type Role } from "@/core/session";

export interface DummyAccount {
  email: string;
  password: string;
  user: User & { roles: Role[] };
}

export const DUMMY_PASSWORD = "password123";

export const DUMMY_ACCOUNTS: DummyAccount[] = [
  {
    email: "admin@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 1,
      name: "Admin Sekolah",
      email: "admin@smk.sch.id",
      is_active: true,
      roles: ["admin"],
    },
  },
  {
    email: "wakakur@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 2,
      name: "Budi Santoso (Waka Kurikulum)",
      email: "wakakur@smk.sch.id",
      is_active: true,
      roles: ["waka_kurikulum"],
    },
  },
  {
    email: "wakasis@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 3,
      name: "Siti Rahayu (Waka Kesiswaan)",
      email: "wakasis@smk.sch.id",
      is_active: true,
      roles: ["waka_kesiswaan"],
    },
  },
  {
    email: "guru@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 4,
      name: "Rina Marlina",
      email: "guru@smk.sch.id",
      is_active: true,
      roles: ["guru_mapel"],
    },
  },
  {
    email: "walikelas@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 5,
      name: "Dedi Kurniawan",
      email: "walikelas@smk.sch.id",
      is_active: true,
      roles: ["wali_kelas"],
    },
  },
  {
    email: "guruwali@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 6,
      name: "Hendri Pratama",
      email: "guruwali@smk.sch.id",
      is_active: true,
      roles: ["guru_mapel", "wali_kelas"],
    },
  },
  {
    email: "siswainti@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 7,
      name: "Nadia Putri",
      email: "siswainti@smk.sch.id",
      nisn: "0071234567",
      is_active: true,
      roles: ["siswa_inti"],
    },
  },
  {
    email: "siswa@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 8,
      name: "Fajar Ramadhan",
      email: "siswa@smk.sch.id",
      nisn: "0079876543",
      is_active: true,
      roles: ["siswa"],
    },
  },
  {
    email: "gabungan@smk.sch.id",
    password: DUMMY_PASSWORD,
    user: {
      id: 9,
      name: "Akun Gabungan (Semua Role)",
      email: "gabungan@smk.sch.id",
      is_active: true,
      roles: [...ALL_ROLES],
    },
  },
];

export function matchDummyAccount(
  identifier: string,
  password: string,
): AuthData | null {
  const normalized = identifier.trim().toLowerCase();
  const found = DUMMY_ACCOUNTS.find(
    (a) => a.email.toLowerCase() === normalized && a.password === password,
  );
  if (!found) return null;
  return {
    user: found.user,
    access_token: `dummy-token-${found.user.id}`,
    refresh_token: "",
    token_type: "Bearer",
    expires_in: 60 * 60 * 24,
  };
}
