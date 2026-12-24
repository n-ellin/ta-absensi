import api from "@/core/api/api";
import type { Entry, JournalList } from "../journalData";
import type { JournalForm } from "../schemas/journalSchema";

export type JournalParams = {
  date_from: string;
  date_to: string;
  is_filled?: string;
  teacher_id?: string;
  class_id?: string;
  subject_id?: string;
};

/** Isi manual = dicatat admin tanpa pernah diisi guru. */
const withManualFlag = (row: Entry): Entry =>
  row.journal
    ? {
        ...row,
        journal: {
          ...row.journal,
          is_manual: !!row.journal.corrected_by_user_id && !row.journal.filled_by_teacher_id,
        },
      }
    : row;

export const journalService = {
  async list(params: JournalParams & { page?: number; limit: number }, signal?: AbortSignal): Promise<JournalList> {
    const response = await api.get("/journals", { signal, params });
    const list: JournalList = response.data.data;
    return { ...list, items: list.items.map(withManualFlag) };
  },

  save(entry: Entry, values: JournalForm, admin: boolean) {
    const body = {
      materi: values.materi,
      deskripsi_kegiatan: values.deskripsi,
      correction_reason: admin ? values.alasan : undefined,
      updated_at: entry.journal?.updated_at,
    };
    return entry.journal
      ? api.patch(`/journals/${entry.journal.id}${admin ? "/correct" : ""}`, body)
      : api.post(`/schedules/${entry.schedule_id}/journal${admin ? "/admin-fill" : ""}`, body);
  },
};
