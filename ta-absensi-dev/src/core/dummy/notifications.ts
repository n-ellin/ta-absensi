import type { Role } from "@/core/session";
import type { NotificationItem } from "@/features/notifications/types/notification";
import { canOpen, destination, relativeTime } from "@/features/notifications/utils/notification";

const templates = {
  exportReady: {
    kind: "exportReady",
    title: "Export Selesai",
    message: "Export Rekap Terpadu selesai diproses dan siap diunduh (berlaku 24 jam).",
  },
  exportFailed: {
    kind: "exportFailed",
    title: "Export Gagal",
    message: "Export gagal diproses, silakan coba lagi.",
  },
  journal: {
    kind: "journal",
    title: "Jurnal Belum Diisi",
    message: "Anda belum mengisi jurnal untuk Basis Data kelas XI RPL 1 pada 9 Des 2026.",
  },
  journalAlt: {
    kind: "journal",
    title: "Jurnal Belum Diisi",
    message: "Anda (sebagai Guru Pengganti) belum mengisi jurnal untuk Matematika kelas X TKJ 2 pada 9 Des 2026.",
  },
  appointed: {
    kind: "appointed",
    title: "Ditetapkan Siswa Inti",
    message: "Anda ditetapkan sebagai Ketua Kelas kelas XI RPL 1.",
  },
  rejected: {
    kind: "rejected",
    title: "Pengajuan Izin/Sakit Ditolak",
    message: "Pengajuan Sakit Anda untuk tanggal 8 Des 2026 ditolak oleh Wali Kelas. Periksa detail atau ajukan ulang sebelum pukul 09.00.",
  },
  revoked: {
    kind: "revoked",
    title: "Posisi Siswa Inti Dicabut",
    message: "Posisi Anda sebagai Ketua Kelas kelas XI RPL 1 telah dicabut oleh Wali Kelas.",
  },
  activity: {
    kind: "activity",
    title: "Kegiatan Sekolah",
    message: "Pada 10 Des 2026 terdapat kegiatan Upacara Hari Pahlawan (07.00–09.00).",
  },
  approved: {
    kind: "approved",
    title: "Pengajuan Izin/Sakit Disetujui",
    message: "Pengajuan Izin Anda untuk tanggal 8 Des 2026 telah disetujui oleh Wali Kelas.",
  },
  joined: {
    kind: "joined",
    title: "Bergabung ke Kelas",
    message: "Anda telah bergabung ke kelas XI RPL 1.",
  },
  cancelled: {
    kind: "cancelled",
    title: "Kegiatan Dibatalkan",
    message: "Kegiatan Upacara Hari Pahlawan pada 10 Des 2026 telah dibatalkan. Silakan periksa jadwal terbaru.",
  },
  alpha: {
    kind: "alpha",
    title: "Peringatan Alpha",
    message: "Andi Pratama telah mencapai 5 hari Alpha pada tahun ajaran ini.",
  },
} as const;

type Entry = [keyof typeof templates, number];

const exportsFeed: Entry[] = [
  ["exportReady", 5],
  ["exportFailed", 120],
  ["exportReady", 1440],
  ["exportReady", 4320],
  ["exportReady", 5760],
  ["exportFailed", 5760],
  ["exportReady", 5760],
];

const teacher: Entry[] = [
  ["journal", 30],
  ["journalAlt", 60],
  ["exportReady", 1440],
  ["journal", 2880],
  ["journal", 5760],
  ["journalAlt", 5760],
  ["exportReady", 5760],
];

const officer: Entry[] = [
  ["appointed", 20],
  ["rejected", 180],
  ["revoked", 1440],
  ["activity", 2880],
  ["appointed", 5760],
  ["rejected", 5760],
  ["revoked", 5760],
];

const student: Entry[] = [
  ["approved", 15],
  ["activity", 120],
  ["joined", 1440],
  ["cancelled", 2880],
  ["approved", 5760],
  ["activity", 5760],
  ["joined", 5760],
];

const homeroom: Entry[] = [
  ["alpha", 10],
  ["activity", 60],
  ["cancelled", 1440],
  ["exportReady", 2880],
  ["alpha", 5760],
  ["activity", 5760],
  ["cancelled", 5760],
];

const feeds: Record<Role, Entry[]> = {
  admin: exportsFeed,
  waka_kurikulum: exportsFeed,
  waka_kesiswaan: exportsFeed,
  guru_mapel: teacher,
  wali_kelas: homeroom,
  siswa_inti: officer,
  siswa: student,
};

export function sampleNotifications(roles: Role[]): NotificationItem[] {
  const report = ["/rekap-terpadu", "/rekap-kelas", "/rekap"].find(path => canOpen(path, roles));
  const uniqueFeeds = new Set(roles.map(role => feeds[role]));
  return [...uniqueFeeds].flatMap(feed =>
    feed.map(([key, minutes], index) => ({
      ...templates[key],
      id: [feed[0][0], key, index].join("-"),
      minutes,
      time: relativeTime(minutes),
      path: key.startsWith("export") ? report : destination(templates[key].kind),
      read: index >= 2,
      expired: key === "exportReady" && minutes >= 1440,
    }))
  ).sort((a, b) => a.minutes - b.minutes);
}
