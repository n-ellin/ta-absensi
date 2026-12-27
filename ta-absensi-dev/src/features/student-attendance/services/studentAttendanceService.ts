import api from '@/core/api/api';
import type { ApiResponse } from '@/features/auth/interface/auth';
import type {
  AlphaWarningListResponse,
  ClassTodayLeaveSummaryResponse,
  LeaveRequestListFilter,
  LeaveRequestListResponse,
  LeaveRequestResponse,
  PermissionLetterListFilter,
  PermissionLetterListResponse,
  PermissionLetterResponse,
  ScheduleAttendanceFormResponse,
  StudentAttendanceListFilter,
  StudentAttendanceListResponse,
  StudentAttendanceRecapResponse,
  StudentAttendanceResponse,
  SubmitScheduleAttendancesPayload,
  SubmitScheduleAttendancesResponse,
  UpdateStudentAttendancePayload,
} from '../interface';
import { cleanParams } from '../utils';
import {
  mockAlphaWarnings,
  mockAttendanceForm,
  mockAttendanceList,
  mockClassTodayLeaveSummary,
  mockLeaveList,
  mockPermissionLetters,
  mockRecap,
  mockSubmitResponse,
  ok,
  USE_DUMMY_ATTENDANCE as USE_DUMMY,
} from '@/core/dummyData';
import { useAuthStore } from '@/core/store/authStore';
import { teacherAttendanceService } from '@/features/teacher-attendance/services/teacherAttendanceService';

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

function currentUser() {
  return useAuthStore.getState().user;
}
function isStudentRole() {
  const roles = currentUser()?.roles ?? [];
  return roles.includes('siswa') || roles.includes('siswa_inti');
}
function myStudentId() {
  // dummy mapping: Emil (301) / siswa inti (302) use their own id; others fallback to 1
  return currentUser()?.id ?? 301;
}

function filterAttendancesForStudent(data: StudentAttendanceListResponse): StudentAttendanceListResponse {
  const sid = myStudentId();
  const items = data.items
    .filter((i) => i.student_id === sid || i.student?.user_id === sid)
    .map((i) => ({ ...i, student: { ...(i.student ?? { id: sid, user_id: sid, name: currentUser()?.name ?? 'Siswa', nisn: '00610099', class_id: i.class_id, is_active: true }), id: sid, user_id: sid, name: currentUser()?.name ?? i.student?.name ?? 'Siswa' } }));
  // if no match in mock, build own records from template
  const finalItems = items.length ? items : data.items.slice(0, 3).map((i, idx) => ({
    ...i,
    id: 9000 + idx,
    student_id: sid,
    student: { id: sid, user_id: sid, name: currentUser()?.name ?? 'Siswa', nisn: '00610099', class_id: i.class_id, is_active: true },
  }));
  const summary = finalItems.reduce((acc, it) => { acc.total++; (acc as any)[it.status] = ((acc as any)[it.status] ?? 0) + 1; return acc; }, { total: 0, hadir: 0, izin: 0, sakit: 0, alpha: 0, dispensasi: 0 });
  return { ...data, items: finalItems, summary, meta: { ...data.meta, total: finalItems.length, total_pages: 1 } };
}

function filterLeaveForStudent(data: LeaveRequestListResponse): LeaveRequestListResponse {
  const sid = myStudentId();
  const items = data.items.filter((i) => i.student_id === sid || i.student?.user_id === sid);
  const finalItems = items.length ? items : data.items.slice(0, 1).map((i) => ({ ...i, student_id: sid, student: { ...(i.student ?? { id: sid, user_id: sid, name: currentUser()?.name ?? 'Siswa', nisn: '00610099', class_id: i.class_id, is_active: true }), id: sid, user_id: sid, name: currentUser()?.name ?? 'Siswa' } }));
  return { ...data, items: finalItems, meta: { ...data.meta, total: finalItems.length, total_pages: 1 } };
}

export const StudentAttendanceService = {
  async getAttendanceForm(_scheduleId: number) {
    if (USE_DUMMY) { await delay(); return ok<ScheduleAttendanceFormResponse>(mockAttendanceForm); }
    const res = await api.get<ApiResponse<ScheduleAttendanceFormResponse>>(`/schedules/${_scheduleId}/attendance-form`);
    return res.data;
  },

  /**
   * Jadwal yang kehadirannya sudah dikonfirmasi guru ini, tetapi absensi siswanya belum disimpan.
   * shortcut: hanya 20 jadwal terbaru yang diperiksa karena server tidak punya saringannya; pindahkan ke server bila perlu rentang panjang.
   */
  async listUnfilled(userId: number, from: string, to: string) {
    const confirmed = (await teacherAttendanceService.listConfirmedBy(userId, from, to)).slice(0, 20);
    const forms = await Promise.all(confirmed.map((row) => this.getAttendanceForm(row.schedule_id)));
    return forms.flatMap(({ data }) => (data && !data.is_already_recorded ? [data.schedule] : []));
  },

  async submitAttendances(_scheduleId: number, _payload: SubmitScheduleAttendancesPayload) {
    if (USE_DUMMY) { await delay(); return ok<SubmitScheduleAttendancesResponse>(mockSubmitResponse, 'Absensi berhasil disimpan (dummy).'); }
    const res = await api.post<ApiResponse<SubmitScheduleAttendancesResponse>>(`/schedules/${_scheduleId}/attendances`, _payload);
    return res.data;
  },

  async submitAttendancesFallback(_scheduleId: number, _payload: SubmitScheduleAttendancesPayload) {
    if (USE_DUMMY) { await delay(); return ok<SubmitScheduleAttendancesResponse>({ ...mockSubmitResponse, source: 'fallback_wali_kelas' }, 'Absensi fallback berhasil disimpan (dummy).'); }
    const res = await api.post<ApiResponse<SubmitScheduleAttendancesResponse>>(`/schedules/${_scheduleId}/attendances/fallback`, _payload);
    return res.data;
  },

  async listAttendances(filter: StudentAttendanceListFilter) {
    if (USE_DUMMY) { await delay(); const data = isStudentRole() ? filterAttendancesForStudent(mockAttendanceList) : mockAttendanceList; return ok<StudentAttendanceListResponse>(data); }
    const res = await api.get<ApiResponse<StudentAttendanceListResponse>>('/attendances', { params: cleanParams(filter) });
    return res.data;
  },

  /** Semua halaman untuk rentang pendek, misalnya satu bulan milik satu siswa. */
  async listAllAttendances(filter: StudentAttendanceListFilter) {
    const rows: StudentAttendanceResponse[] = [];
    for (let page = 1; ; page++) {
      const { data } = await this.listAttendances({ ...filter, page, limit: 100 });
      rows.push(...(data?.items ?? []));
      if (page >= (data?.meta.total_pages ?? 1)) return rows;
    }
  },

  async recapAttendances(filter: StudentAttendanceListFilter) {
    if (USE_DUMMY) {
      await delay();
      if (isStudentRole()) {
        const sid = myStudentId();
        const mine = mockRecap.items.find((i) => i.student_id === sid || i.user_id === sid) ?? { ...mockRecap.items[0], student_id: sid, user_id: sid, student_name: currentUser()?.name ?? 'Siswa' };
        const data: StudentAttendanceRecapResponse = { ...mockRecap, items: [{ ...mine, student_id: sid, user_id: sid, student_name: currentUser()?.name ?? mine.student_name }], meta: { ...mockRecap.meta, total: 1, total_pages: 1 } };
        return ok<StudentAttendanceRecapResponse>(data);
      }
      return ok<StudentAttendanceRecapResponse>(mockRecap);
    }
    const res = await api.get<ApiResponse<StudentAttendanceRecapResponse>>('/attendances/recap', { params: cleanParams(filter) });
    return res.data;
  },

  async exportAttendances(filter: StudentAttendanceListFilter) {
    if (USE_DUMMY) {
      await delay();
      const source = isStudentRole() ? (await this.recapAttendances(filter)).data!.items : mockRecap.items;
      const header = 'Nama,NISN,Kelas,Hadir,Izin,Sakit,Alpha,Dispensasi,Total,%Hadir\n';
      const rows = source.map((i) => [i.student_name,i.nisn,i.class_name,i.hadir_sessions,i.izin_sessions,i.sakit_sessions,i.alpha_sessions,i.dispensasi_sessions,i.total_sessions,i.attendance_rate_percent].join(',')).join('\n');
      return { data: new Blob([header + rows], { type: 'text/csv' }), headers: { 'content-disposition': 'attachment; filename="rekap-absensi-dummy.csv"' } } as any;
    }
    const res = await api.get<Blob>('/attendances/export', { params: cleanParams(filter), responseType: 'blob' });
    return res;
  },

  async updateAttendance(_id: number, payload: UpdateStudentAttendancePayload) {
    if (USE_DUMMY) { await delay(); return ok<StudentAttendanceResponse>({ ...mockAttendanceList.items[0], status: payload.status, updated_at: new Date().toISOString() }, 'Status absensi diperbarui (dummy).'); }
    const res = await api.patch<ApiResponse<StudentAttendanceResponse>>(`/attendances/${_id}`, payload);
    return res.data;
  },

  async listAlphaWarnings(_params: { threshold?: number; academic_year_id?: number; class_id?: number; page?: number; limit?: number }) {
    if (USE_DUMMY) {
      await delay();
      const items = mockAlphaWarnings.items.filter((i) => i.threshold >= (_params.threshold ?? 0));
      return ok<AlphaWarningListResponse>({ items, meta: { ...mockAlphaWarnings.meta, total: items.length } });
    }
    const res = await api.get<ApiResponse<AlphaWarningListResponse>>('/attendances/alpha-warnings', { params: cleanParams(_params) });
    return res.data;
  },

  /**
   * Aturan yang sama dengan server: ada pelajaran di luar hari libur, atau ada kegiatan sekolah.
   * shortcut: kegiatan kelas lain ikut dihitung karena server tidak menyaringnya; pengajuan tetap diperiksa server saat dikirim.
   */
  async hasScheduleOn(date: string) {
    if (USE_DUMMY) return true;
    const params = { date_from: date, date_to: date, limit: 1 };
    const [schedules, activities] = await Promise.all([
      api.get<ApiResponse<{ is_holiday?: boolean; meta: { total: number } }>>('/schedules', { params: { ...params, type: 'pelajaran' } }),
      api.get<ApiResponse<{ meta: { total: number } }>>('/school-activities', { params }),
    ]);
    const lessons = schedules.data.data;
    const events = activities.data.data;
    if (!lessons || !events) return true;
    return (!lessons.is_holiday && lessons.meta.total > 0) || events.meta.total > 0;
  },

  async submitLeaveRequest(_formData: FormData) {
    if (USE_DUMMY) { await delay(); return ok<LeaveRequestResponse>(mockLeaveList.items[0], 'Pengajuan izin/sakit berhasil dikirim (dummy).'); }
    const res = await api.post<ApiResponse<LeaveRequestResponse>>('/leave-requests', _formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async listLeaveRequests(_filter: LeaveRequestListFilter) {
    if (USE_DUMMY) { await delay(); const data = isStudentRole() ? filterLeaveForStudent(mockLeaveList) : mockLeaveList; return ok<LeaveRequestListResponse>(data); }
    const res = await api.get<ApiResponse<LeaveRequestListResponse>>('/leave-requests', { params: cleanParams(_filter) });
    return res.data;
  },

  async getClassTodayLeaveSummary(date?: string) {
    if (USE_DUMMY) { await delay(); return ok<ClassTodayLeaveSummaryResponse>({ ...mockClassTodayLeaveSummary, date: date || mockClassTodayLeaveSummary.date }); }
    const res = await api.get<ApiResponse<ClassTodayLeaveSummaryResponse>>('/classes/my/leave-summary', { params: cleanParams({ date }) });
    return res.data;
  },

  async approveLeaveRequest(id: number) {
    if (USE_DUMMY) { await delay(); const item = mockLeaveList.items.find((i) => i.id === id) ?? mockLeaveList.items[0]; return ok<LeaveRequestResponse>({ ...item, status: 'disetujui' }, 'Pengajuan disetujui (dummy).'); }
    const res = await api.patch<ApiResponse<LeaveRequestResponse>>(`/leave-requests/${id}/approve`);
    return res.data;
  },

  async rejectLeaveRequest(id: number) {
    if (USE_DUMMY) { await delay(); const item = mockLeaveList.items.find((i) => i.id === id) ?? mockLeaveList.items[0]; return ok<LeaveRequestResponse>({ ...item, status: 'ditolak' }, 'Pengajuan ditolak (dummy).'); }
    const res = await api.patch<ApiResponse<LeaveRequestResponse>>(`/leave-requests/${id}/reject`);
    return res.data;
  },

  async uploadPermissionLetter(_formData: FormData) {
    if (USE_DUMMY) { await delay(); return ok<PermissionLetterResponse>(mockPermissionLetters.items[0], 'Surat izin berhasil diunggah (dummy).'); }
    const res = await api.post<ApiResponse<PermissionLetterResponse>>('/permission-letters', _formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  async listPermissionLetters(_filter: PermissionLetterListFilter) {
    if (USE_DUMMY) { await delay(); return ok<PermissionLetterListResponse>(mockPermissionLetters); }
    const res = await api.get<ApiResponse<PermissionLetterListResponse>>('/permission-letters', { params: cleanParams(_filter) });
    return res.data;
  },
};


