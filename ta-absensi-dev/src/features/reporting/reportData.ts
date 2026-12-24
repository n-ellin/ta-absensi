import { dateString } from "./shared";
import { formatJournalDate } from "./utils/journal";

export type ReportScope = "all" | "self" | "class";
export type ReportTab = "student_attendance" | "teacher_attendance" | "teaching_journal" | "school_activity_attendance";
/** Tabel rincian di bawah kartu Rekap (guru) dan Rekap Kelas (wali kelas). */
export type ReportDetail = "taught_classes" | "my_journals" | "class_students" | "class_activities";
export type ReportTableKind = ReportTab | ReportDetail;
export type Counts = Record<string, number>;
export type Summary = Record<string, Counts | undefined>;
export type Cell = string | number;

export interface ReportQuery {
  start_date: string;
  end_date: string;
  class_id?: string;
  student_id?: string;
  subject_id?: string;
  teacher_id?: string;
}

/** `total` kosong berarti `rows` sudah memuat semua baris, bukan satu halaman. */
export interface ReportRows {
  rows: Cell[][];
  total?: number;
}

export interface MyClass {
  id: number;
  name: string;
  year?: string;
}

export interface ExportJob {
  id: number;
  scope: string;
  platform_scope: string;
  status: "pending" | "processing" | "completed" | "failed";
  filters: Partial<ReportQuery> | null;
  error_message?: string | null;
  is_expired: boolean;
  expires_at?: string | null;
  /** Sisa masa berlaku saat daftar diambil. */
  hours_left?: number;
  created_at: string;
}

const STUDENT_HEADS = ["Siswa", "Hadir", "Izin", "Sakit", "Alpha", "Dispensasi"];

export const TABLES: Record<ReportTableKind, { heads: string[]; empty: string }> = {
  student_attendance: { heads: ["Siswa", "Kelas", ...STUDENT_HEADS.slice(1)], empty: "Belum ada data absensi siswa pada rentang ini" },
  teacher_attendance: { heads: ["Tanggal", "Guru", "Kelas", "Mata Pelajaran", "Status", "Konfirmasi"], empty: "Belum ada data kehadiran guru pada rentang ini" },
  teaching_journal: { heads: ["Guru", "Mata Pelajaran", "Terisi", "Wajib diisi", "Diisi Guru Pengganti"], empty: "Belum ada data jurnal pada rentang ini" },
  school_activity_attendance: { heads: ["Tanggal", "Kegiatan", "Peserta", "Hadir", "Persentase"], empty: "Belum ada data kegiatan sekolah pada rentang ini" },
  taught_classes: { heads: ["Kelas", ...STUDENT_HEADS.slice(1)], empty: "Belum ada data absensi siswa pada rentang ini" },
  my_journals: { heads: ["Tanggal", "Kelas", "Mata Pelajaran", "Keterangan"], empty: "Belum ada data jurnal pada rentang ini" },
  class_students: { heads: STUDENT_HEADS, empty: "Belum ada data absensi pelajaran pada rentang ini" },
  class_activities: { heads: ["Tanggal", "Kegiatan", "Hadir", "Persentase"], empty: "Belum ada kegiatan sekolah pada rentang ini" },
};

export const TABS: { id: ReportTab; label: string; filters: ("teacher_id" | "class_id" | "student_id" | "subject_id")[] }[] = [
  { id: "student_attendance", label: "Absensi Siswa", filters: ["class_id", "student_id", "subject_id"] },
  { id: "teacher_attendance", label: "Kehadiran Guru", filters: ["teacher_id"] },
  { id: "teaching_journal", label: "Jurnal", filters: ["teacher_id", "class_id", "subject_id"] },
  { id: "school_activity_attendance", label: "Kegiatan Sekolah", filters: ["class_id", "student_id"] },
];

const ATTENDANCE: Counts = { total_records: 100, hadir_count: 92, izin_count: 3, sakit_count: 2, alpha_count: 2, dispensasi_count: 1 };
const JOURNALS: Counts = { total_required_schedules: 20, total_filled: 18 };

/** Angka contoh untuk akun demo; setiap tabel contoh berjumlah sama dengan ringkasannya. */
export const SAMPLE_SUMMARY: Summary = {
  student_attendance: ATTENDANCE,
  lesson_attendance: ATTENDANCE,
  teacher_attendance: { total_schedules: 1, hadir_count: 1, guru_pengganti_count: 0, tidak_hadir_count: 0, self_confirmed_count: 1 },
  teaching_journal: JOURNALS,
  my_journals: JOURNALS,
  school_activity_attendance: { ...ATTENDANCE, total_activities: 1 },
  activity_attendance: { ...ATTENDANCE, total_activities: 1 },
};

export function sampleRows(kind: ReportTableKind): ReportRows {
  const today = formatJournalDate(dateString(new Date()));
  const rows: Record<ReportTableKind, Cell[]> = {
    student_attendance: ["Andi Pratama", "XI RPL 1", 92, 3, 2, 2, 1],
    teacher_attendance: [today, "Rina Marlina", "XI RPL 1", "Basis Data", "Hadir", "Konfirmasi Mandiri"],
    teaching_journal: ["Rina Marlina", "Basis Data", 18, 20, 0],
    school_activity_attendance: [today, "Upacara Bendera", 100, 92, "92%"],
    taught_classes: ["XI RPL 1", "92%", "3%", "2%", "2%", "1%"],
    my_journals: [today, "XI RPL 1", "Basis Data", "Terisi"],
    class_students: ["Andi Pratama", 92, 3, 2, 2, 1],
    class_activities: [today, "Upacara Bendera", "92 dari 100", "92%"],
  };
  return { rows: [rows[kind]] };
}
