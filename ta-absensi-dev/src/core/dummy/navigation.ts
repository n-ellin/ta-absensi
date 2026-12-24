import {
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Repeat,
  ScanLine,
  Users,
  School,
  BookOpen,
  CalendarRange,
  type LucideIcon,
} from "lucide-react";
import { ALL_ROLES, type Role } from "@/core/session";

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  roles: Role[];
}

const A: Role = "admin";
const WKU: Role = "waka_kurikulum";
const WKS: Role = "waka_kesiswaan";
const GM: Role = "guru_mapel";
const WK: Role = "wali_kelas";
const SI: Role = "siswa_inti";
const S: Role = "siswa";

// Menu hanya untuk Epic 3, 6, 10 (epic lain menyusul).
export const NAV_ITEMS: NavItem[] = [
  { label: "Beranda", to: "/dashboard", icon: LayoutDashboard, roles: ALL_ROLES },
  // Epic 3
  { label: "Siswa", to: "/data-master/siswa", icon: GraduationCap, roles: [A, WKU, WKS] },
  { label: "Guru", to: "/data-master/guru", icon: Users, roles: [A, WKU] },
  { label: "Kelas", to: "/data-master/kelas", icon: School, roles: [A, WKU, WKS] },
  { label: "Mata Pelajaran", to: "/data-master/mapel", icon: BookOpen, roles: [A, WKU] },
  { label: "Tahun Ajaran", to: "/data-master/tahun-ajaran", icon: CalendarRange, roles: [A, WKU] },
  { label: "Kelas yang Diajar", to: "/kelas-diajar", icon: School, roles: [GM] },
  { label: "Mata Pelajaran Saya", to: "/mapel-saya", icon: BookOpen, roles: [GM] },
  { label: "Siswa Kelas Saya", to: "/kelas-saya/siswa", icon: GraduationCap, roles: [WK] },
  { label: "Kelas Saya", to: "/kelas-saya", icon: School, roles: [WK, SI, S] },
  // Epic 6
  { label: "Kehadiran Guru", to: "/kehadiran-guru", icon: ClipboardCheck, roles: [A, WKU] },
  { label: "Scan Kehadiran", to: "/kehadiran-guru/scan", icon: ScanLine, roles: [GM] },
  { label: "Riwayat Kehadiran", to: "/kehadiran-guru/riwayat", icon: ClipboardCheck, roles: [GM] },
  { label: "Konfirmasi Kehadiran Guru", to: "/kehadiran-guru/konfirmasi", icon: ClipboardCheck, roles: [WK, SI] },
  // Epic 10
  { label: "Migrasi", to: "/migrasi", icon: Repeat, roles: [A, WKU] },
];
