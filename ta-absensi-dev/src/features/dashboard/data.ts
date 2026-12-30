import {
  BookOpen,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  Database,
  FilePlus2,
  FileBadge,
  FileUp,
  Flag,
  GraduationCap,
  History,
  LayoutGrid,
  QrCode,
  Repeat,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";
import { ROLE_LABEL } from "@/core/session";
import type { Shortcut, StaffRole } from "./types";

export const roleLabels = { ...ROLE_LABEL, guru_mapel: "Guru Mapel" };

const master: Shortcut = {
  label: "Data Master",
  hint: "Siswa, guru, kelas, mapel",
  icon: Database,
  to: "/data-master/siswa",
};
const schedule = {
  label: "Jadwal & Hari Libur",
  hint: "Kelola jadwal",
  to: "/jadwal/daftar",
  icon: CalendarDays,
};
const attendance = {
  label: "Absensi Siswa",
  hint: "Pantau dan koreksi",
  to: "/absensi-siswa",
  icon: ClipboardCheck,
};
const teachers = {
  label: "Kehadiran Guru",
  hint: "Konfirmasi harian",
  icon: UserCheck,
  to: "/kehadiran-guru",
};
const events = {
  label: "Kegiatan Sekolah",
  hint: "Jadwal kegiatan",
  to: "/kegiatan-sekolah",
  icon: Flag,
};
const recap = { label: "Rekap Terpadu", to: "/rekap-terpadu", hint: "4 domain", icon: LayoutGrid };
export const staffLinks: Record<StaffRole, Shortcut[]> = {
  admin: [
    {
      label: "Manajemen Akun",
      hint: "Akun dan hak akses",
      icon: UserCog,
      to: "/manajemen-akun",
    },
    master,
    schedule,
    attendance,
    teachers,
    { label: "Kelola Jurnal", to: "/kelola-jurnal", hint: "Jurnal mengajar", icon: BookOpen },
    events,
    {
      label: "Manajemen Wali Kelas",
      hint: "Penugasan wali kelas",
      icon: GraduationCap,
      to: "/manajemen-wali-kelas",
    },
    {
      label: "Riwayat Migrasi",
      hint: "Tahun ajaran",
      icon: History,
      to: "/riwayat-migrasi",
    },
    recap,
  ],
  waka_kurikulum: [
    master,
    schedule,
    attendance,
    teachers,
    { label: "Rekap Jurnal", to: "/rekap-jurnal", hint: "Jurnal mengajar", icon: BookOpen },
    events,
    {
      label: "Migrasi Tahun Ajaran",
      hint: "Naik kelas dan lulus",
      icon: Repeat,
      to: "/migrasi-tahun-ajaran",
    },
    recap,
  ],
  waka_kesiswaan: [
    { ...master, label: "Data Siswa & Kelas" },
    schedule,
    { ...attendance, label: "Absensi Siswa & Surat" },
    events,
  ]
    .map((link) => ({ ...link, hint: "Lihat saja" }))
    .concat([{ ...recap, hint: "2 domain" }]),
};
export const teacherLinks: Shortcut[] = [
  { label: "Rekap", to: "/rekap", hint: "Rekap mengajar", icon: ChartColumn },
  {
    label: "Riwayat Kehadiran",
    hint: "Konfirmasi kehadiran",
    icon: UserCheck,
    to: "/kehadiran-guru/riwayat",
  },
];
export const homeroomLinks: Shortcut[] = [
  {
    label: "Absensi Kelas",
    hint: "Isi dan ubah absensi",
    to: "/absensi-kelas",
    icon: ClipboardCheck,
  },
  {
    label: "Generate QR Alternatif",
    hint: "Kapan saja",
    icon: QrCode,
    to: "/generate-qr",
  },
  { label: "Riwayat Kegiatan Kelas", hint: "Absensi kegiatan", to: "/kegiatan-sekolah/riwayat", icon: History },
  {
    label: "Kelola Kelas",
    hint: "Siswa dan pengurus",
    icon: Users,
    to: "/kelas",
  },
  { label: "Rekap Kelas", to: "/rekap-kelas", hint: "Rekap kehadiran", icon: ChartColumn },
];
export const studentLinks: Shortcut[] = [
  {
    label: "Ajukan Izin/Sakit",
    hint: "Batas pengajuan pukul 09.00",
    icon: FilePlus2,
    to: "/izin-sakit",
  },
  { label: "Riwayat Absensi", hint: "Lihat kehadiran Anda", icon: History, to: "/riwayat-absensi" },
  {
    label: "Kelas",
    hint: "Status keanggotaan kelas",
    icon: GraduationCap,
    to: "/kelas",
  },
];
export const coreLinks: Shortcut[] = [
  { label: "Unggah Surat Pulang", hint: "Untuk teman sekelas", icon: FileUp, to: "/unggah-surat" },
  { label: "Ajukan Dispensasi", hint: "Untuk teman sekelas", icon: FileBadge, to: "/permission-letters/ajukan" },
];
