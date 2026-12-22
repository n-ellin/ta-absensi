import {
  BookOpen,
  CalendarDays,
  ChartColumn,
  ClipboardCheck,
  Database,
  FileUp,
  Flag,
  GraduationCap,
  History,
  LayoutGrid,
  QrCode,
  Repeat,
  UserCheck,
  UserCog,
} from "lucide-react";
import type { Lesson, Shortcut, StaffRole } from "./types";

const master: Shortcut = {
  label: "Data Master",
  hint: "Siswa, guru, kelas, mapel",
  icon: Database,
  to: "/data-master/siswa",
};
const schedule = {
  label: "Jadwal & Hari Libur",
  hint: "Kelola jadwal",
  icon: CalendarDays,
};
const attendance = {
  label: "Absensi Siswa",
  hint: "Pantau dan koreksi",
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
    icon: ClipboardCheck,
  },
  {
    label: "Generate QR Alternatif",
    hint: "Kapan saja",
    icon: QrCode,
    to: "/generate-qr",
  },
  { label: "Riwayat Kegiatan Kelas", hint: "Absensi kegiatan", to: "/kegiatan-sekolah", icon: History },
  {
    label: "Kelola Kelas",
    hint: "Siswa dan pengurus",
    icon: GraduationCap,
    to: "/kelas",
  },
  { label: "Rekap Kelas", to: "/rekap-kelas", hint: "Rekap kehadiran", icon: ChartColumn },
];
export const studentLinks: Shortcut[] = [
  {
    label: "Ajukan Izin/Sakit",
    hint: "Batas pengajuan pukul 09.00",
    icon: FileUp,
  },
  { label: "Riwayat Absensi", hint: "Lihat kehadiran Anda", icon: History },
  {
    label: "Kelas",
    hint: "Status keanggotaan kelas",
    icon: GraduationCap,
    to: "/kelas",
  },
];
export const upload: Shortcut = {
  label: "Unggah Surat Pulang/Dispensasi",
  hint: "Untuk teman sekelas",
  icon: FileUp,
};
export const teaching: Lesson[] = [
  {
    time: "07.00–08.30",
    subject: "Pemrograman Web",
    detail: "XI RPL 1",
    status: "Terkonfirmasi",
    tone: "green",
  },
  {
    time: "08.30–10.00",
    subject: "Basis Data",
    detail: "X TKJ 2",
    status: "Belum Konfirmasi",
    tone: "amber",
  },
  {
    time: "10.15–11.45",
    subject: "Pemrograman Dasar",
    detail: "XII RPL 2 · menggantikan Ahmad Rizal",
    status: "Guru Pengganti",
    tone: "blue",
  },
  {
    time: "13.00–14.00",
    subject: "Matematika",
    detail: "XI TKJ 1",
    status: "Tidak Hadir",
    tone: "red",
  },
  {
    time: "14.00–15.00",
    subject: "Pentas Seni",
    detail: "Seluruh kelas",
    status: "Kegiatan",
    tone: "blue",
  },
];
export const lessons: Lesson[] = [
  {
    time: "07.00–08.30",
    subject: "Pemrograman Web",
    detail: "Rina Marlina",
    status: "Pelajaran",
    tone: "blue",
  },
  {
    time: "08.30–10.00",
    subject: "Basis Data",
    detail: "Ratna Wulandari",
    status: "Pelajaran",
    tone: "blue",
  },
  {
    time: "10.15–12.00",
    subject: "Pentas Seni",
    detail: "Wali kelas: Budi Santoso",
    status: "Kegiatan",
    tone: "blue",
  },
  {
    time: "13.00–14.30",
    subject: "Bahasa Inggris",
    detail: "Siti Aminah",
    status: "Pelajaran",
    tone: "blue",
  },
];
export const requests = [
  ["Rizky Pratama", "Sakit", "Draft"],
  ["Nadia Putri", "Izin", "Disetujui"],
  ["Galih Prakoso", "Sakit", "Disetujui"],
];
export const activities = [
  { name: "Upacara Bendera", time: "07.00–07.45", filled: 0 },
  { name: "Pentas Seni", time: "10.00–12.00", filled: 20 },
  { name: "Bersih-bersih Kelas", time: "13.00–14.00", filled: 30 },
];
