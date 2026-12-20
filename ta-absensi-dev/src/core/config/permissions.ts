import { ROLES, type RoleCode } from "./navigation";

// Pusat izin fitur (Epic 4 – Schedule Management).
// Sumber daftar role: analisis frame Figma per role (E4-03, E4-25/26,
// E4-Waka Kesiswaan, E4-Admin/Waka Kurikulum Pola & Hari Libur).
// Semua entri bertanda ? belum dikonfirmasi kontrak backend-nya.
export const PERMISSIONS = {
  // --- Daftar Jadwal (/jadwal/daftar) ---
  // ? Q1: tombol "Import Pola Jadwal" hanya tampil di frame admin (E4-03);
  // waka kurikulum (E4-25/26) dan waka kesiswaan tidak memilikinya.
  "schedule.list.importPola": [ROLES.ADMIN],
  // ? Q2: tombol "Hapus Jadwal per Tanggal" hanya ada di frame admin.
  "schedule.list.bulkDelete": [ROLES.ADMIN],
  // ? Q3: tombol "+ Tambah Kegiatan Khusus" tampil di admin & waka kurikulum;
  // waka kesiswaan hanya melihat (view-only).
  "schedule.list.addKegiatan": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  // ? Q4: aksi baris "Ubah jadwal / Ubah jadi kegiatan" (ikon pensil) tampil
  // di admin & waka kurikulum; waka kesiswaan tanpa kolom aksi.
  "schedule.list.rowEdit": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  // ? Q4: tombol hapus baris (ikon tempat sampah) muncul di admin & waka
  // kurikulum (frame E4-03 & E4-25 memuat tombol ini pada baris contoh).
  "schedule.list.rowDelete": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  // ? Q4: aksi bulk "Ubah jadi Kegiatan" pada baris terpilih (E4-Err-08 &
  // frame waka kurikulum memuat teks "Ubah jadi kegiatan").
  "schedule.list.bulkConvert": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],

  // --- Pola Mingguan (/jadwal/pola-mingguan) ---
  // ? Q1: "+ Import Pola Excel" ada di frame admin DAN waka kurikulum.
  "schedule.pattern.importExcel": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "schedule.pattern.addSlot": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "schedule.pattern.edit": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "schedule.pattern.toggle": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],

  // --- Hari Libur (/jadwal/hari-libur) ---
  // Admin & waka kurikulum penuh; waka kesiswaan view-only (tanpa aksi).
  "schedule.holiday.sync": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "schedule.holiday.add": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "schedule.holiday.edit": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "schedule.holiday.delete": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
} as const satisfies Record<string, readonly RoleCode[]>;

export type PermissionKey = keyof typeof PERMISSIONS;

// Akses halaman (dipakai RoleRoute; daftar role dari config navigation).
export const PAGE_PERMISSIONS = {
  "page.schedule.list": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
  // ? Q1: wizard import dicapai dari dua tombol: "Import Pola Jadwal" (frame
  // admin E4-03) dan "+ Import Pola Excel" (frame admin & waka kurikulum
  // Pola Mingguan E4-Admin/E4-Waka Kurikulum 3223:154396).
  "page.schedule.import": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "page.schedule.pattern": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
  "page.schedule.holiday": [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
  "page.schedule.teaching": [ROLES.GURU_MAPEL],
  "page.activityLog": [ROLES.ADMIN],
} as const satisfies Record<string, readonly RoleCode[]>;

export type PagePermissionKey = keyof typeof PAGE_PERMISSIONS;

export function hasPermission(
  userRoles: string[] | undefined,
  permission: PermissionKey,
): boolean {
  return hasAnyOf(userRoles, PERMISSIONS[permission]);
}

export function hasPagePermission(
  userRoles: string[] | undefined,
  permission: PagePermissionKey,
): boolean {
  return hasAnyOf(userRoles, PAGE_PERMISSIONS[permission]);
}

function hasAnyOf(
  userRoles: string[] | undefined,
  allowed: readonly RoleCode[],
): boolean {
  if (!userRoles?.length) return false;
  return userRoles.some((role) => allowed.includes(role as RoleCode));
}
