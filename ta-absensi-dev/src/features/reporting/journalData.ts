import { dateString } from "./shared";
export type Named = { id: number; name: string; user_id?: number };
export interface Entry {
  schedule_id: number;
  date: string;
  start_time: string;
  end_time: string;
  teacher?: Named;
  substitute_teacher?: Named;
  class?: Named;
  subject?: Named;
  status_label: string;
  is_read_only: boolean;
  journal: null | {
    id: number;
    materi: string;
    deskripsi_kegiatan: string;
    updated_at: string;
    correction_reason?: string | null;
    corrected_by_user_id?: number | null;
    filled_by_teacher_id?: number | null;
    is_manual?: boolean;
  };
}
export interface JournalList {
  items: Entry[];
  summary: {
    total_schedules: number;
    total_filled: number;
    total_unfilled: number;
    completion_rate_percent: number;
  };
  meta: { total_pages: number; total: number };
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
