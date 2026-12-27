import api from '@/core/api/api';
import type { ApiResponse } from '@/features/auth/interface/auth';
import type { ScheduleResponse } from '../interface';
import type { DispensationListFilter, DispensationListResponse, DispensationResponse, LessonPeriod } from '../interface/dispensation';
import { cleanParams, dotTime } from '../utils';

export const dispensationService = {
  async submit(formData: FormData) {
    await api.post('/dispensations', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },

  async list(filter: DispensationListFilter, signal?: AbortSignal) {
    const res = await api.get<ApiResponse<DispensationListResponse>>('/dispensations', { params: cleanParams(filter), signal });
    return res.data.data!;
  },

  async review(id: number, decision: 'approve' | 'reject') {
    await api.patch<ApiResponse<DispensationResponse>>(`/dispensations/${id}/${decision}`);
  },
};

/** Jam pelajaran kelas siswa yang login pada tanggal itu; server membatasi jadwal ke kelasnya sendiri. */
export async function fetchLessonPeriods(date: string, signal?: AbortSignal): Promise<LessonPeriod[]> {
  const res = await api.get<ApiResponse<{ items?: ScheduleResponse[] }>>('/schedules', {
    params: { date_from: date, date_to: date, type: 'pelajaran', limit: 100 }, signal,
  });
  return [...(res.data.data?.items ?? [])]
    .sort((a, b) => a.start_time.localeCompare(b.start_time))
    .map((row, index) => ({ value: String(index + 1), label: `Jam ke-${index + 1} (${dotTime(row.start_time)})`, start: row.start_time, end: row.end_time }));
}
