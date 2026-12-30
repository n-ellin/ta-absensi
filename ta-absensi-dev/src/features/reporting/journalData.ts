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
