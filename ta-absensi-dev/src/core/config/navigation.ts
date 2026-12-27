import { needsWebOnlyNotice } from "@/features/auth/utils/deviceInfo";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart2,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Clock,
  Database,
  FileBadge,
  FileCheck,
  FilePlus2,
  FileText,
  Flag,
  Home,
  Layers,
  QrCode,
  RefreshCw,
  Shield,
  TriangleAlert,
  Upload,
  UserCheck,
  Users,
} from "lucide-react";

// Konstanta role sesuai backend (models/role.go)
export const ROLES = {
  ADMIN: "admin",
  WAKA_KURIKULUM: "waka_kurikulum",
  WAKA_KESISWAAN: "waka_kesiswaan",
  GURU_MAPEL: "guru_mapel",
  WALI_KELAS: "wali_kelas",
  SISWA_INTI: "siswa_inti",
  SISWA: "siswa",
} as const;

export type RoleCode = (typeof ROLES)[keyof typeof ROLES];

export const ALL_ROLES: RoleCode[] = [
  ROLES.ADMIN,
  ROLES.WAKA_KURIKULUM,
  ROLES.WAKA_KESISWAAN,
  ROLES.GURU_MAPEL,
  ROLES.WALI_KELAS,
  ROLES.SISWA_INTI,
  ROLES.SISWA,
];

export const ROLE_LABELS: Record<RoleCode, string> = {
  [ROLES.ADMIN]: "Admin",
  [ROLES.WAKA_KURIKULUM]: "Waka Kurikulum",
  [ROLES.WAKA_KESISWAAN]: "Waka Kesiswaan",
  [ROLES.GURU_MAPEL]: "Guru Mapel",
  [ROLES.WALI_KELAS]: "Wali Kelas",
  [ROLES.SISWA_INTI]: "Siswa Inti",
  [ROLES.SISWA]: "Siswa",
};

const ROLE_PRIORITY: RoleCode[] = [
  ROLES.ADMIN,
  ROLES.WAKA_KURIKULUM,
  ROLES.WAKA_KESISWAAN,
  ROLES.WALI_KELAS,
  ROLES.GURU_MAPEL,
  ROLES.SISWA_INTI,
  ROLES.SISWA,
];

export interface NavSubItem {
  id: string;
  label: string;
  path: string;
  roles: RoleCode[];
}

export interface NavItem {
  id: string;
  label: string;
  path?: string;
  icon: LucideIcon;
  roles: RoleCode[];
  badgeKey?: "pendingLeave";
  /** Menu disembunyikan bila akun juga punya peran ini; halamannya dibuka lewat tab. */
  hiddenWith?: RoleCode;
  /** Alamat lain yang ikut menyorot menu ini. */
  activePaths?: string[];
  children?: NavSubItem[];
}

export interface NavGroup {
  id: string;
  items: NavItem[];
}

// Konfigurasi menu sidebar sesuai desain Figma "10 · Sidebar POV per Role"
// dan hak akses role dari backend.
export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    id: "primary",
    items: [
      {
        id: "beranda",
        label: "Beranda",
        path: "/dashboard",
        icon: Home,
        roles: ALL_ROLES,
      },
      {
        id: "jadwal",
        label: "Jadwal",
        icon: Calendar,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
        children: [
          {
            id: "daftar-jadwal",
            label: "Daftar Jadwal",
            path: "/jadwal/daftar",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
          },
          {
            id: "pola-mingguan",
            label: "Pola Mingguan",
            path: "/jadwal/pola-mingguan",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
          },
          {
            id: "hari-libur",
            label: "Hari Libur",
            path: "/jadwal/hari-libur",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
          },
        ],
      },
      {
        id: "jadwal-mengajar",
        label: "Jadwal Mengajar",
        path: "/jadwal-mengajar",
        activePaths: ["/jadwal-kelas"],
        icon: Calendar,
        roles: [ROLES.GURU_MAPEL],
      },
      {
        id: "jadwal-kelas",
        label: "Jadwal Kelas",
        path: "/jadwal-kelas",
        hiddenWith: ROLES.GURU_MAPEL,
        icon: Calendar,
        roles: [ROLES.WALI_KELAS, ROLES.SISWA_INTI, ROLES.SISWA],
      },
    ],
  },
  {
    id: "operations",
    items: [
      {
        id: "absensi-siswa",
        label: "Absensi Siswa",
        path: "/absensi-siswa",
        icon: ClipboardCheck,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
      },
      {
        id: "absensi-kelas",
        label: "Absensi Kelas",
        path: "/absensi-kelas",
        icon: ClipboardCheck,
        roles: [ROLES.GURU_MAPEL, ROLES.WALI_KELAS],
      },
      {
        id: "peringatan-alpha",
        label: "Peringatan Alpha",
        path: "/peringatan-alpha",
        icon: TriangleAlert,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN, ROLES.WALI_KELAS],
      },
      {
        id: "riwayat-absensi",
        label: "Riwayat Absensi",
        path: "/riwayat-absensi",
        icon: Clock,
        roles: [ROLES.SISWA_INTI, ROLES.SISWA],
      },
      {
        id: "tinjau-izin",
        label: "Tinjau Izin",
        path: "/tinjau-izin",
        activePaths: ["/tinjau-dispensasi"],
        icon: FileCheck,
        roles: [ROLES.WALI_KELAS],
        badgeKey: "pendingLeave",
      },
      {
        id: "izin-sakit",
        label: "Izin & Sakit",
        path: "/izin-sakit",
        activePaths: ["/leave-requests/status", "/dispensasi"],
        icon: FilePlus2,
        roles: [ROLES.SISWA_INTI, ROLES.SISWA],
      },
      {
        id: "unggah-surat",
        label: "Unggah Surat",
        path: "/unggah-surat",
        icon: Upload,
        roles: [ROLES.SISWA_INTI],
      },
      {
        id: "ajukan-dispensasi",
        label: "Ajukan Dispensasi",
        path: "/permission-letters/ajukan",
        icon: FileBadge,
        roles: [ROLES.SISWA_INTI],
      },
      {
        id: "surat-diunggah",
        label: "Surat Diunggah",
        path: "/permission-letters",
        hiddenWith: ROLES.SISWA_INTI,
        icon: FileText,
        roles: [ROLES.SISWA],
      },
      {
        id: "kegiatan-sekolah",
        label: "Kegiatan Sekolah",
        path: "/kegiatan-sekolah",
        icon: Flag,
        roles: [
          ROLES.ADMIN,
          ROLES.WAKA_KURIKULUM,
          ROLES.WAKA_KESISWAAN,
          ROLES.WALI_KELAS,
        ],
      },
      {
        id: "kehadiran-guru",
        label: "Kehadiran Guru",
        path: "/kehadiran-guru",
        icon: UserCheck,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
      },
      {
        id: "kehadiran-saya",
        label: "Kehadiran",
        path: "/kehadiran",
        activePaths: ["/kehadiran-guru/riwayat"],
        icon: UserCheck,
        roles: [ROLES.GURU_MAPEL],
      },
      {
        id: "generate-qr",
        label: "Generate QR",
        path: "/generate-qr",
        icon: QrCode,
        roles: [ROLES.WALI_KELAS, ROLES.SISWA_INTI],
      },
      {
        id: "kelola-jurnal",
        label: "Kelola Jurnal",
        path: "/kelola-jurnal",
        icon: BookOpen,
        roles: [ROLES.ADMIN],
      },
      {
        id: "rekap-jurnal",
        label: "Rekap Jurnal",
        path: "/rekap-jurnal",
        icon: BookOpen,
        roles: [ROLES.WAKA_KURIKULUM],
      },
      {
        id: "jurnal-mengajar",
        label: "Jurnal Mengajar",
        path: "/jurnal-mengajar",
        icon: BookOpen,
        roles: [ROLES.GURU_MAPEL],
      },
      {
        id: "rekap-terpadu",
        label: "Rekap Terpadu",
        path: "/rekap-terpadu",
        icon: BarChart2,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
      },
      {
        id: "rekap-saya",
        label: "Rekap",
        path: "/rekap",
        icon: BarChart2,
        roles: [ROLES.GURU_MAPEL],
      },
      {
        id: "rekap-kelas",
        label: "Rekap Kelas",
        path: "/rekap-kelas",
        icon: BarChart2,
        roles: [ROLES.WALI_KELAS],
      },
    ],
  },
  {
    id: "management",
    items: [
      {
        id: "data-master",
        label: "Data Master",
        icon: Database,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
        children: [
          {
            id: "master-siswa",
            label: "Siswa",
            path: "/data-master/siswa",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
          },
          {
            id: "master-guru",
            label: "Guru",
            path: "/data-master/guru",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
          },
          {
            id: "master-kelas",
            label: "Kelas",
            path: "/data-master/kelas",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
          },
          {
            id: "master-mapel",
            label: "Mata Pelajaran",
            path: "/data-master/mata-pelajaran",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
          },
          {
            id: "master-tahun-ajaran",
            label: "Tahun Ajaran",
            path: "/data-master/tahun-ajaran",
            roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM],
          },
        ],
      },
      {
        id: "kelas-diajar",
        label: "Kelas yang Diajar",
        path: "/kelas-diajar",
        icon: Layers,
        roles: [ROLES.GURU_MAPEL],
      },
      {
        id: "mapel-saya",
        label: "Mata Pelajaran",
        path: "/mata-pelajaran",
        icon: BookOpen,
        roles: [ROLES.GURU_MAPEL],
      },
      {
        id: "kelas-saya",
        label: "Kelas",
        path: "/kelas",
        icon: Users,
        roles: [ROLES.WALI_KELAS, ROLES.SISWA_INTI, ROLES.SISWA],
      },
      {
        id: "manajemen-wali-kelas",
        label: "Manajemen Wali Kelas",
        path: "/manajemen-wali-kelas",
        icon: Users,
        roles: [ROLES.ADMIN, ROLES.WAKA_KURIKULUM, ROLES.WAKA_KESISWAAN],
      },
      {
        id: "manajemen-akun",
        label: "Manajemen Akun",
        path: "/manajemen-akun",
        icon: Shield,
        roles: [ROLES.ADMIN],
      },
      {
        id: "migrasi-tahun-ajaran",
        label: "Migrasi Tahun Ajaran",
        path: "/migrasi-tahun-ajaran",
        icon: RefreshCw,
        roles: [ROLES.WAKA_KURIKULUM],
      },
      {
        id: "riwayat-migrasi",
        label: "Riwayat Migrasi",
        path: "/riwayat-migrasi",
        icon: RefreshCw,
        roles: [ROLES.ADMIN],
      },
      {
        id: "log-aktivitas",
        label: "Log Aktivitas",
        path: "/log-aktivitas",
        icon: Activity,
        roles: [ROLES.ADMIN],
      },
    ],
  },
];

export function hasAnyRole(
  userRoles: string[] | undefined,
  allowedRoles: readonly RoleCode[],
): boolean {
  if (!userRoles?.length) return false;
  return userRoles.some((r) => allowedRoles.includes(r as RoleCode) && !needsWebOnlyNotice([r], navigator));
}

export function getNavigationForRoles(userRoles?: string[]): NavGroup[] {
  if (!userRoles?.length) return [];

  return NAVIGATION_GROUPS.map((group) => {
    const items: NavItem[] = [];
    for (const item of group.items) {
      if (!hasAnyRole(userRoles, item.roles)) continue;
      if (item.hiddenWith && hasAnyRole(userRoles, [item.hiddenWith])) continue;
      if (item.children) {
        const visibleChildren = item.children.filter((sub) =>
          hasAnyRole(userRoles, sub.roles),
        );
        if (visibleChildren.length > 0) {
          items.push({ ...item, children: visibleChildren });
        }
      } else {
        items.push(item);
      }
    }
    return { ...group, items };
  }).filter((group) => group.items.length > 0);
}

export function formatRoleLabel(userRoles?: string[]): string {
  if (!userRoles?.length) return "Pengguna";
  const sorted = [...userRoles].sort((a, b) => {
    const ia = ROLE_PRIORITY.indexOf(a as RoleCode);
    const ib = ROLE_PRIORITY.indexOf(b as RoleCode);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  return sorted
    .map((r) => ROLE_LABELS[r as RoleCode] ?? r.replace(/_/g, " "))
    .join(" · ");
}

export function getUserInitials(name?: string): string {
  if (!name?.trim()) return "EA";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getBreadcrumbForPath(pathname: string): string[] {
  if (pathname === "/dashboard" || pathname === "/" || pathname === "") {
    return ["Beranda"];
  }
  if (pathname.startsWith("/notifikasi")) return ["Beranda", "Notifikasi"];
  if (pathname.startsWith("/profil")) return ["Profil"];
  if (pathname.startsWith("/change-password")) return ["Ganti Kata Sandi"];

  for (const group of NAVIGATION_GROUPS) {
    for (const item of group.items) {
      if (item.path && item.path !== "/" && pathname.startsWith(item.path)) {
        return [item.label];
      }
      if (item.children) {
        for (const sub of item.children) {
          if (pathname.startsWith(sub.path)) {
            return [item.label, sub.label];
          }
        }
      }
    }
  }

  return ["Beranda"];
}
