import api from "@/core/api/api";

type ApiEnvelope<T> = {
  success: boolean;
  code: string;
  message: string;
  data: T;
};

export interface Schedule {
  id: number;
  class_id: number; teacher_id: number; type: string;
  date: string;
  start_time: string;
  end_time: string;
  subject?: { name: string };
  class?: { name: string };
  teacher?: { name: string };
}

export interface Attendance {
  id: number;
  schedule_id: number; scheduled_teacher_id: number;
  schedule?: Schedule;
  status: "hadir" | "guru_pengganti" | "tidak_hadir";
  scheduled_teacher?: { user_id: number; name: string };
  confirmed_teacher?: { user_id: number; name: string };
  generated_by?: { name: string; role?: string };
  corrected_by_user_id?: number;
  correction_reason?: string;
  is_self_confirmed: boolean;
  confirmation_method?: string;
  confirmed_at?: string;
  updated_at: string;
  keterangan?: string;
}

export const teacherAttendanceService = {
  async generateQr(payload?: { schedule_id?: number; class_id?: number }) {
    const res = await api.post<ApiEnvelope<{ qr_token: string; backup_code: string; expires_in_seconds: number; schedule: Schedule }>>(
      "/teacher-attendance/qr/generate",
      payload ?? {},
    );
    return res.data.data;
  },

  async getActiveSchedule(params?: { schedule_id?: number; class_id?: number }) {
    const res = await api.get<ApiEnvelope<{ schedule: Schedule | null; status: string | null; confirmed_teacher?: { name: string } }>>(
      "/teacher-attendance/qr/active-schedule",
      { params },
    );
    return res.data.data;
  },

  async confirm(payload: { qr_token?: string; backup_code?: string }) {
    const res = await api.post<ApiEnvelope<Attendance>>(
      "/teacher-attendance/confirm",
      payload,
    );
    return res.data.data;
  },

  async list(params?: {
    page?: number;
    limit?: number;
    date_from?: string;
    date_to?: string;
    preset?: string;
    teacher_id?: number | string;
    class_id?: number | string;
    status?: string;
  }) {
    const res = await api.get<ApiEnvelope<{ date_from: string; date_to: string; items: Attendance[]; meta: { total: number; total_pages: number } }>>(
      "/teacher-attendance",
      { params },
    );
    return res.data.data;
  },

  /** Semua kehadiran yang dikonfirmasi guru ini, termasuk sebagai pengganti. */
  async listConfirmedBy(userId: number, date_from: string, date_to: string) {
    const rows: Attendance[] = [];
    for (let page = 1; ; page++) {
      const { items, meta } = await this.list({ date_from, date_to, page, limit: 100 });
      rows.push(...(items ?? []).filter((r) => r.status !== "tidak_hadir" && r.confirmed_teacher?.user_id === userId));
      if (page >= meta.total_pages) return rows;
    }
  },

  async getById(id: string | number) {
    const res = await api.get<ApiEnvelope<Attendance>>(
      `/teacher-attendance/${id}`,
    );
    return res.data.data;
  },

  async updateKeterangan(
    id: string | number,
    payload: { keterangan: string; updated_at: string },
  ) {
    const res = await api.patch<ApiEnvelope<Attendance>>(
      `/teacher-attendance/${id}/keterangan`,
      payload,
    );
    return res.data.data;
  },

  async correct(
    id: string | number,
    payload: { status: string; correction_reason: string; confirmed_teacher_id?: number; updated_at: string },
  ) {
    const res = await api.patch<ApiEnvelope<Attendance>>(
      `/teacher-attendance/${id}/correct`,
      payload,
    );
    return res.data.data;
  },

  async schedules(params: { date_from: string; date_to: string; page: number; teacher_id?: string; class_id?: string }) {
    const res = await api.get<ApiEnvelope<{ items: Schedule[]; meta: {total_pages: number} }>>("/schedules", {params: {...params, type: "pelajaran", limit: 100}});
    return res.data.data;
  },

  async manual(payload: {schedule_id: number; status: string; correction_reason: string; confirmed_teacher_id?: number}) {
    await api.post("/teacher-attendance/manual", payload);
  },

  async exportXlsx(params?: {
    date_from?: string;
    date_to?: string;
    preset?: string;
    teacher_id?: number | string;
    class_id?: number | string;
    status?: string;
  }): Promise<Blob> {
    const res = await api.get("/teacher-attendance/export", {
      params,
      responseType: "blob",
    });
    return res.data as Blob;
  },
};
