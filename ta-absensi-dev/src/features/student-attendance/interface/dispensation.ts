import type { LeaveRequestStatus, PaginationMeta, ScheduleClassSummary, StudentSummary } from './index';

export interface DispensationResponse {
  id: number;
  student_id: number;
  student?: StudentSummary;
  class_id: number;
  class?: ScheduleClassSummary;
  date: string;
  end_date?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  purpose: string;
  evidence_file_url: string;
  status: LeaveRequestStatus;
  requested_by: number;
  requester_name?: string;
  created_at: string;
}

export interface DispensationListFilter {
  page?: number;
  limit?: number;
  date_from?: string;
  date_to?: string;
  class_id?: number;
  status?: LeaveRequestStatus | '';
}

export interface DispensationListResponse {
  items: DispensationResponse[];
  meta: PaginationMeta;
}

/** Satu jam pelajaran pada hari yang dipilih. */
export interface LessonPeriod {
  value: string;
  label: string;
  start: string;
  end: string;
}
