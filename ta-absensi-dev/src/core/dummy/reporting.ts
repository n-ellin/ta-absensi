import type { Entry } from "@/features/reporting/journalData";
import type { Cell, Counts, ReportRows, ReportTableKind, Summary } from "@/features/reporting/reportData";
import { dateString } from "@/features/reporting/shared";
import { formatJournalDate } from "@/features/reporting/utils/journal";

export const REPORT_LISTS = {
  teachers: ["Rina Marlina", "Agus Setiawan"],
  classes: ["XI RPL 1", "XI RPL 2"],
  students: ["Andi Pratama", "Siti Aminah"],
  subjects: ["Pemrograman Web", "Basis Data"],
};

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

export function sampleJournals(): Entry[] {
  return Array.from({ length: 24 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - Math.floor(i / 4));
    const teacher = i % 2,
      group = Math.floor(i / 2) % 2,
      filled = i % 5 !== 0;
    const isSubstitute = i === 1 || i === 7;
    const isCorrected = i === 2 || i === 6;
    const isManual = i === 4;
    return {
      schedule_id: i + 1,
      date: dateString(day),
      start_time: group ? "08:30" : "07:00",
      end_time: group ? "10:00" : "08:30",
      teacher: {
        id: teacher + 1,
        name: ["Rina Marlina", "Agus Setiawan"][teacher],
      },
      substitute_teacher: isSubstitute
        ? { id: 3, name: "Yusuf Hidayat" }
        : undefined,
      class: { id: group + 1, name: ["XI RPL 1", "XI RPL 2"][group] },
      subject: {
        id: teacher + 1,
        name: ["Pemrograman Web", "Basis Data"][teacher],
      },
      is_read_only: i >= 4 || isSubstitute,
      status_label: filled
        ? "Terisi"
        : i < 4
          ? "Belum Diisi"
          : "Tidak Mengisi Jurnal",
      journal: filled
        ? {
            id: i + 1,
            materi: teacher
              ? "Normalisasi 1NF sampai 3NF"
              : "Dasar Routing pada Laravel",
            deskripsi_kegiatan:
              "Siswa mempelajari konsep inti dan praktik langsung pada studi kasus modul absensi.",
            updated_at: day.toISOString(),
            correction_reason: isCorrected
              ? "Materi disesuaikan dengan modul pembelajaran"
              : isManual
                ? "Guru berhalangan hadir dan sudah menyerahkan catatan fisik"
                : undefined,
            is_manual: isManual,
          }
        : null,
    };
  });
}
