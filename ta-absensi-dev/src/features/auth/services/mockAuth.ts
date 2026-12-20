import type { AuthData, User } from '../interface/auth';

type DummyAccount = {
  email: string;
  username: string; // alias untuk login (selain email)
  password: string;
  user: User;
};

export const DUMMY_ACCOUNTS: DummyAccount[] = [
  {
    email: 'emil@gmail.com',
    username: 'siswa',
    password: 'Siswa1234',
    user: {
      id: 301,
      email: 'Emil@gmail.com',
      name: 'Emil Siswa',
      is_active: true,
      roles: ['siswa'],
    },
  },
  {
    email: 'guru@gmail.com',
    username: 'guru',
    password: 'Guru1234',
    user: {
      id: 200,
      email: 'guru@gmail.com',
      name: 'Budi Guru Mapel',
      is_active: true,
      roles: ['guru_mapel'],
    },
  },
  {
    email: 'walikelas@gmail.com',
    username: 'walikelas',
    password: 'Wali1234',
    user: {
      id: 201,
      email: 'walikelas@gmail.com',
      name: 'Sari Wali Kelas',
      is_active: true,
      roles: ['wali_kelas'],
    },
  },
  {
    email: 'admin@gmail.com',
    username: 'admin',
    password: 'Admin1234',
    user: {
      id: 1,
      email: 'admin@gmail.com',
      name: 'Admin Sekolah',
      is_active: true,
      roles: ['admin'],
    },
  },
  {
    email: 'siswainti@gmail.com',
    username: 'siswainti',
    password: 'Siswa1234',
    user: {
      id: 302,
      email: 'siswainti@gmail.com',
      name: 'Intan Siswa Inti',
      is_active: true,
      roles: ['siswa_inti'],
    },
  },
];

export function findDummyAccount(identifier: string, password: string) {
  const v = identifier.trim().toLowerCase();
  return DUMMY_ACCOUNTS.find(
    (a) => a.password === password && (a.email === v || a.username === v),
  ) ?? null;
}

export function toDummyAuthData(user: User): AuthData {
  return {
    access_token: `dummy-access-${user.id}`,
    refresh_token: `dummy-refresh-${user.id}`,
    token_type: 'Bearer',
    expires_in: 60 * 60 * 8,
    user,
  };
}

export function isDummyAuthEnabled() {
  // Dummy hanya untuk pengembangan/pengujian. Aktifkan via .env.local:
  // VITE_USE_DUMMY_AUTH=true
  return import.meta.env.VITE_USE_DUMMY_AUTH === 'true';
}
