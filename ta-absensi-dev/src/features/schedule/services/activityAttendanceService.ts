import { isAxiosError } from "axios";
import api from "@/core/api/api";
import { exportFile } from "@/features/reporting/shared";
import type {
  ActivityAttendancePage,
  ActivityAttendanceRow,
  ActivityClass,
  ActivityOption,
  ActivityRoster,
  CorrectionTarget,
  MyActivities,
} from "../interface/activityAttendance";
import type { CorrectionValues } from "../schemas/activityAttendanceSchema";

export async function fetchActivityAttendances(params: object, signal: AbortSignal): Promise<ActivityAttendancePage> {
  const response = await api.get("/activity-attendances", { signal, params });
  return response.data.data;
}

export async function fetchMyActivities(params: object, signal: AbortSignal): Promise<MyActivities> {
  const response = await api.get("/classes/my/school-activities", { signal, params });
  return response.data.data;
}

/** Semua kegiatan pada rentang ini, untuk pilihan filter. */
export async function fetchActivityOptions(from: string, to: string, signal: AbortSignal): Promise<ActivityOption[]> {
  const options: ActivityOption[] = [];
  for (let page = 1; ; page++) {
    const response = await api.get("/school-activities", { signal, params: { page, limit: 100, date_from: from, date_to: to } });
    const { items, meta } = response.data.data;
    options.push(...(items ?? []));
    if (page >= meta.total_pages || !items?.length) return options;
  }
}

const classPath = ({ activityId, classId }: ActivityClass) => `/school-activities/${activityId}/classes/${classId}`;

export async function fetchRoster(target: ActivityClass, signal: AbortSignal): Promise<ActivityRoster> {
  const response = await api.get(classPath(target) + "/participants", { signal });
  return response.data.data;
}

export async function submitChecklist(
  target: ActivityClass,
  items: { student_id: number; status: string; note: string | null; updated_at: string | null }[],
): Promise<ActivityAttendanceRow[]> {
  const response = await api.post(classPath(target) + "/attendances", { items });
  return response.data.data.items ?? [];
}

export async function saveCorrection(target: CorrectionTarget, { status, note, reason }: CorrectionValues): Promise<void> {
  const body = { status, note: note || null, correction_reason: reason };
  if (target.attendanceId)
    await api.patch(`/activity-attendances/${target.attendanceId}/correct`, { ...body, updated_at: target.updatedAt });
  else
    await api.post("/activity-attendances/correct", {
      ...body,
      school_activity_id: target.activityId,
      class_id: target.classId,
      student_id: target.studentId,
    });
}

/** `false` bila tidak ada data pada filter ini. */
export async function exportActivityAttendances(params: object): Promise<boolean> {
  try {
    await exportFile("/activity-attendances/export", params, "get", "rekap-absensi-kegiatan.xlsx");
    return true;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 422) return false;
    throw error;
  }
}
