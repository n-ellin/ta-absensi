import api from "@/core/api/api";
import { buildDummyActivities, DUMMY_CLASSES, USE_DUMMY } from "@/core/dummyData";
import type {
  ApiEnvelope,
  BeSchoolActivityListPayload,
  BeSchoolActivityResponse,
  SchoolActivityDraft,
  SchoolActivityFilters,
  SchoolActivityItem,
  SelectOptionItem,
} from "../interface/schedule";
import { timeRangeLabel } from "../utils/date";

const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let dummyStore = buildDummyActivities();
let cachedClasses: SelectOptionItem[] = [];

function toDotTime(t: string): string {
  return t.slice(0, 5).replace(":", ".");
}

function toColonTime(t: string): string {
  const clean = t.trim().replace(".", ":");
  return clean.length === 5 ? `${clean}:00` : clean;
}

const ATTENDANCE_STATUS = { belum_diisi: "Belum ada", sebagian: "Terisi sebagian", selesai: "Sudah terisi" } as const;

function mapActivity(row: BeSchoolActivityResponse): SchoolActivityItem {
  const timeStart = toDotTime(row.start_time);
  const timeEnd = toDotTime(row.end_time);
  const classNames = (row.classes ?? []).map((c) => c.name);
  const classesLabel =
    classNames.length > 0
      ? classNames.join(", ")
      : row.class_ids?.length
        ? `${row.class_ids.length} kelas`
        : "Semua kelas";

  return {
    id: String(row.id),
    date: row.date,
    timeStart,
    timeEnd,
    timeLabel: timeRangeLabel(timeStart, timeEnd),
    name: row.name,
    classIds: row.class_ids ?? [],
    classesLabel,
    sourceLabel: row.source === "from_schedules" ? "Konversi jadwal" : "Kegiatan khusus",
    attendanceStatus: ATTENDANCE_STATUS[row.attendance_status ?? "belum_diisi"],
    updatedAt: row.updated_at,
  };
}

export async function fetchActivityClassOptions(): Promise<SelectOptionItem[]> {
  if (USE_DUMMY) {
    cachedClasses = DUMMY_CLASSES;
    return cachedClasses;
  }

  const response = await api.get<ApiEnvelope<{ items?: Array<{ id: number; name: string }> }>>(
    "/classes",
    { params: { limit: 100 } },
  );
  cachedClasses = (response.data.data?.items ?? []).map((c) => ({
    id: c.id,
    label: c.name,
  }));
  return cachedClasses;
}

export async function fetchSchoolActivities(
  filters: SchoolActivityFilters,
): Promise<SchoolActivityItem[]> {
  if (USE_DUMMY) {
    await delay();
    return dummyStore.filter((item) => {
      if (filters.startDate && item.date < filters.startDate) return false;
      if (filters.endDate && item.date > filters.endDate) return false;
      if (filters.className && !item.classesLabel.includes(filters.className)) {
        if (!item.classesLabel.startsWith("Semua kelas")) return false;
      }
      return true;
    });
  }

  const opts = cachedClasses.length ? cachedClasses : await fetchActivityClassOptions().catch(() => []);
  const classId = filters.className
    ? opts.find((c) => c.label === filters.className)?.id
    : undefined;

  const response = await api.get<ApiEnvelope<BeSchoolActivityListPayload>>(
    "/school-activities",
    {
      params: {
        limit: 100,
        date_from: filters.startDate || undefined,
        date_to: filters.endDate || undefined,
        class_id: classId,
      },
    },
  );
  return (response.data.data?.items ?? []).map(mapActivity);
}

export async function fetchSchoolActivity(id: string): Promise<SchoolActivityItem> {
  if (USE_DUMMY) {
    await delay();
    const item = dummyStore.find((row) => row.id === id);
    if (!item) throw new Error("Kegiatan tidak ditemukan.");
    return item;
  }
  const response = await api.get<ApiEnvelope<BeSchoolActivityResponse>>(`/school-activities/${id}`);
  return mapActivity(response.data.data);
}

export async function createSchoolActivity(draft: SchoolActivityDraft): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = [
      {
        id: `act-${Date.now()}`,
        date: draft.date,
        timeStart: draft.timeStart,
        timeEnd: draft.timeEnd,
        timeLabel: timeRangeLabel(draft.timeStart, draft.timeEnd),
        name: draft.name,
        classIds: [],
        classesLabel: draft.allActiveClasses || !draft.className ? "Semua kelas" : draft.className,
        sourceLabel: "Kegiatan khusus",
        attendanceStatus: "Belum ada",
        updatedAt: new Date().toISOString(),
      },
      ...dummyStore,
    ];
    return;
  }

  const opts = cachedClasses.length ? cachedClasses : await fetchActivityClassOptions();
  const classId = draft.className
    ? opts.find((c) => c.label === draft.className)?.id
    : undefined;

  const response = await api.post("/school-activities", {
    date: draft.date,
    name: draft.name,
    start_time: toColonTime(draft.timeStart),
    end_time: toColonTime(draft.timeEnd),
    class_ids: draft.allActiveClasses || !classId ? [] : [classId],
    all_active_classes: Boolean(draft.allActiveClasses || !classId),
  });
  return response.data;
}

export async function updateSchoolActivity(
  id: string,
  draft: { name: string; timeStart: string; timeEnd: string; updatedAt?: string },
): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.map((item) =>
      item.id === id
        ? {
            ...item,
            name: draft.name,
            timeStart: draft.timeStart,
            timeEnd: draft.timeEnd,
            timeLabel: timeRangeLabel(draft.timeStart, draft.timeEnd),
            updatedAt: new Date().toISOString(),
          }
        : item,
    );
    return;
  }

  const response = await api.patch(`/school-activities/${id}`, {
    name: draft.name,
    start_time: toColonTime(draft.timeStart),
    end_time: toColonTime(draft.timeEnd),
    updated_at: draft.updatedAt ?? new Date().toISOString(),
  });
  return response.data;
}

export async function deleteSchoolActivity(id: string): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.filter((item) => item.id !== id);
    return;
  }

  const response = await api.delete(`/school-activities/${id}`);
  return response.data;
}
