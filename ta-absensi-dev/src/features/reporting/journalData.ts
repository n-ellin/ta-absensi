import { dateString } from "./shared";
export type Named = { id: number; name: string };
export interface Entry {
  schedule_id: number;
  date: string;
  start_time: string;
  end_time: string;
  teacher?: Named;
  class?: Named;
  subject?: Named;
  status_label: string;
  is_read_only: boolean;
  journal: null | {
    id: number;
    materi: string;
    deskripsi_kegiatan: string;
    updated_at: string;
    correction_reason?: string;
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
    return {
      schedule_id: i + 1,
      date: dateString(day),
      start_time: group ? "08:30" : "07:00",
      end_time: group ? "10:00" : "08:30",
      teacher: {
        id: teacher + 1,
        name: ["Rina Marlina", "Agus Setiawan"][teacher],
      },
      class: { id: group + 1, name: ["XI RPL 1", "XI RPL 2"][group] },
      subject: {
        id: teacher + 1,
        name: ["Pemrograman Web", "Basis Data"][teacher],
      },
      is_read_only: i >= 4,
      status_label: filled
        ? "Terisi"
        : i < 4
          ? "Belum Diisi"
          : "Tidak Mengisi Jurnal",
      journal: filled
        ? {
            id: i + 1,
            materi: teacher ? "Normalisasi basis data" : "Dasar routing",
            deskripsi_kegiatan: "Diskusi dan latihan praktik berkelompok.",
            updated_at: day.toISOString(),
          }
        : null,
    };
  });
}
