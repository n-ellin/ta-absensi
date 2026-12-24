import type { Counts, ReportDetail, ReportScope, Summary } from "../reportData";

const oneDecimal = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

/** Bagian dari jumlah catatan. Dispensasi tidak ikut dihitung hadir, supaya kelima status berjumlah 100%. */
export const share = (count: number, total: number) => (total ? `${oneDecimal.format((100 * count) / total)}%` : "-");

export const formatCount = (value: number) => value.toLocaleString("id-ID");

export const STATUSES = [
  ["hadir_count", "Hadir"],
  ["izin_count", "Izin"],
  ["sakit_count", "Sakit"],
  ["alpha_count", "Alpha"],
  ["dispensasi_count", "Dispensasi"],
] as const;

export const statusShares = (counts: Counts) => STATUSES.map(([key]) => share(counts[key], counts.total_records));

export interface Card {
  id: ReportDetail;
  title: string;
  /** Isi pengganti saat tidak ada data. */
  empty?: string;
  value: string;
  label: string;
  note: string;
}

function attendance(counts: Counts) {
  const [present, ...rest] = statusShares(counts);
  return { value: present, label: "Hadir", note: rest.map((value, i) => `${STATUSES[i + 1][1]} ${value}`).join("  ·  ") };
}

export function detailCards(scope: ReportScope, data?: Summary): Card[] {
  if (!data) return [];
  if (scope === "self") {
    const students = data.student_attendance ?? {};
    const journals = data.my_journals ?? {};
    const none = journals.total_required_schedules ? undefined : "Belum ada jadwal mengajar pada rentang ini";
    return [
      { id: "taught_classes", title: "Absensi Siswa yang Diajar", empty: students.total_records ? undefined : (none ?? "Belum ada data absensi siswa pada rentang ini"), ...attendance(students) },
      { id: "my_journals", title: "Jurnal", empty: none, value: `${journals.total_filled}/${journals.total_required_schedules}`, label: "jadwal jurnal terisi", note: "Termasuk jurnal sebagai Guru Pengganti" },
    ];
  }
  const lessons = data.lesson_attendance ?? {};
  const activity = data.activity_attendance ?? {};
  return [
    { id: "class_students", title: "Absensi Pelajaran", empty: lessons.total_records ? undefined : "Belum ada data absensi pelajaran pada rentang ini", ...attendance(lessons) },
    { id: "class_activities", title: "Absensi Kegiatan", empty: activity.total_activities ? undefined : "Belum ada kegiatan sekolah pada rentang ini", ...attendance(activity), note: `${activity.total_activities} kegiatan sekolah` },
  ];
}

/** State navigasi ke halaman rekap yang menampilkan banner tautan kedaluwarsa. */
export const LINK_EXPIRED = { linkKedaluwarsa: true };
export const LINK_EXPIRED_TEXT = "Link unduh sudah kedaluwarsa, silakan export ulang";
