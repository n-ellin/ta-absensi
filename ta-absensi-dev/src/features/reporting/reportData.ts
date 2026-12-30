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
