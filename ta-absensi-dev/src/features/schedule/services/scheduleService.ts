import api from "@/core/api/api";
import {
  buildDummySchedules,
  DUMMY_CLASSES,
  DUMMY_SUBJECTS,
  DUMMY_TEACHERS,
  dummyEmailOf,
} from "../data/dummy";
import type {
  ActivityDraft,
  ApiEnvelope,
  BeScheduleListPayload,
  BeScheduleResponse,
  PagedSchedules,
  ScheduleFilterOptions,
  ScheduleFilters,
  ScheduleItem,
  SchedulePatch,
  SelectOptionItem,
} from "../interface/schedule";
import { formatDateLabel, timeRangeLabel } from "../utils/date";

const USE_DUMMY = import.meta.env.VITE_USE_DUMMY === "true";
const delay = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let dummyStore = buildDummySchedules();
let cachedOptions: ScheduleFilterOptions | null = null;

export function emailOf(teacher: string): string {
  if (USE_DUMMY) return dummyEmailOf(teacher);
  return cachedOptions?.teacherItems?.find((t) => t.label === teacher)?.email ?? "";
}

function toDotTime(t: string): string {
  return t.slice(0, 5).replace(":", ".");
}

function toColonTime(t: string): string {
  const clean = t.trim().replace(".", ":");
  return clean.length === 5 ? `${clean}:00` : clean;
}

function mapSchedule(row: BeScheduleResponse): ScheduleItem {
  const timeStart = toDotTime(row.start_time);
  const timeEnd = toDotTime(row.end_time);
  const isActivity = row.type === "kegiatan";
  const subjectName = isActivity
    ? row.activity_name ?? row.school_activity?.name ?? row.subject?.name ?? "Kegiatan Sekolah"
    : row.subject?.name ?? "-";

  return {
    id: String(row.id),
    date: row.date,
    dateLabel: formatDateLabel(row.date),
    timeStart,
    timeEnd,
    timeLabel: timeRangeLabel(timeStart, timeEnd),
    classId: row.class_id,
    className: row.class?.name ?? `#${row.class_id}`,
    subjectId: row.subject_id,
    subject: subjectName,
    teacherId: row.teacher_id,
    teacher: isActivity ? "—" : row.teacher?.name ?? "-",
    teacherEmail: row.teacher?.email,
    type: row.type,
    templateId: row.template_id,
    schoolActivityId: row.school_activity_id,
    activityName: row.activity_name,
    updatedAt: row.updated_at,
  };
}

function matchesDummy(item: ScheduleItem, filters: ScheduleFilters): boolean {
  if (filters.startDate && item.date < filters.startDate) return false;
  if (filters.endDate && item.date > filters.endDate) return false;
  if (filters.className && item.className !== filters.className) return false;
  if (filters.subject && item.subject !== filters.subject) return false;
  if (filters.type && item.type !== filters.type) return false;
  const query = filters.search.trim().toLowerCase();
  if (query) {
    const haystack = `${item.subject} ${item.teacher} ${item.className}`.toLowerCase();
    if (!haystack.includes(query)) return false;
  }
  return true;
}

function sortDummy(items: ScheduleItem[]): ScheduleItem[] {
  return [...items].sort((a, b) =>
    a.date === b.date
      ? a.timeStart.localeCompare(b.timeStart)
      : a.date.localeCompare(b.date),
  );
}

export async function fetchFilterOptions(): Promise<ScheduleFilterOptions> {
  if (USE_DUMMY) {
    await delay(80);
    cachedOptions = {
      classes: DUMMY_CLASSES.map((c) => c.label),
      subjects: DUMMY_SUBJECTS.map((s) => s.label),
      teachers: DUMMY_TEACHERS.map((t) => t.label),
      classItems: DUMMY_CLASSES,
      subjectItems: DUMMY_SUBJECTS,
      teacherItems: DUMMY_TEACHERS,
    };
    return cachedOptions;
  }

  const [classRes, subjectRes, teacherRes] = await Promise.all([
    api.get<ApiEnvelope<{ items?: Array<{ id: number; name: string }> }>>("/classes", {
      params: { limit: 100 },
    }),
    api.get<ApiEnvelope<{ items?: Array<{ id: number; name: string; code?: string }> }>>("/subjects", {
      params: { limit: 100 },
    }),
    api.get<ApiEnvelope<{ items?: Array<{ id: number; name?: string; user?: { name?: string; email?: string }; email?: string }> }>>("/teachers", {
      params: { limit: 100 },
    }),
  ]);

  const classItems: SelectOptionItem[] = (classRes.data.data?.items ?? []).map((c) => ({
    id: c.id,
    label: c.name,
  }));
  const subjectItems: SelectOptionItem[] = (subjectRes.data.data?.items ?? []).map((s) => ({
    id: s.id,
    label: s.name,
    code: s.code,
  }));
  const teacherItems: SelectOptionItem[] = (teacherRes.data.data?.items ?? []).map((t) => ({
    id: t.id,
    label: t.user?.name ?? t.name ?? `Guru #${t.id}`,
    email: t.user?.email ?? t.email,
  }));

  cachedOptions = {
    classes: classItems.map((c) => c.label),
    subjects: subjectItems.map((s) => s.label),
    teachers: teacherItems.map((t) => t.label),
    classItems,
    subjectItems,
    teacherItems,
  };
  return cachedOptions;
}

export async function fetchSchedules(
  filters: ScheduleFilters,
  page: number,
  pageSize: number,
): Promise<PagedSchedules> {
  if (USE_DUMMY) {
    await delay();
    const filtered = sortDummy(dummyStore.filter((item) => matchesDummy(item, filters)));
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  const classId = cachedOptions?.classItems?.find((c) => c.label === filters.className)?.id;
  const subjectId = cachedOptions?.subjectItems?.find((s) => s.label === filters.subject)?.id;

  const response = await api.get<ApiEnvelope<BeScheduleListPayload>>("/schedules", {
    params: {
      page,
      limit: pageSize,
      date_from: filters.startDate || undefined,
      date_to: filters.endDate || undefined,
      class_id: classId,
      subject_id: subjectId,
      type: filters.type || undefined,
    },
  });

  const payload = response.data.data;
  let items = (payload.items ?? []).map(mapSchedule);

  // BE GET /schedules belum memiliki query param pencarian teks (`q`);
  // filter lokal untuk halaman aktif agar UX pencarian tetap berfungsi.
  const q = filters.search.trim().toLowerCase();
  if (q) {
    items = items.filter((item) =>
      `${item.subject} ${item.teacher} ${item.className}`.toLowerCase().includes(q),
    );
  }

  return {
    items,
    total: payload.meta?.total ?? items.length,
    page: payload.meta?.page ?? page,
    pageSize: payload.meta?.limit ?? pageSize,
  };
}

export async function fetchSchedule(id: string): Promise<ScheduleItem> {
  if (USE_DUMMY) {
    await delay();
    const item = dummyStore.find((row) => row.id === id);
    if (!item) throw new Error("Jadwal tidak ditemukan.");
    return item;
  }
  const response = await api.get<ApiEnvelope<BeScheduleResponse>>(`/schedules/${id}`);
  return mapSchedule(response.data.data);
}

export async function updateSchedule(id: string, patch: SchedulePatch): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.map((item) =>
      item.id === id
        ? {
            ...item,
            ...patch,
            dateLabel: formatDateLabel(patch.date),
            timeLabel: timeRangeLabel(patch.timeStart, patch.timeEnd),
            updatedAt: new Date().toISOString(),
          }
        : item,
    );
    return;
  }

  const existing = dummyStore.find((item) => item.id === id);
  const opts = cachedOptions ?? (await fetchFilterOptions());
  const classId = patch.classId ?? opts.classItems?.find((c) => c.label === patch.className)?.id;
  const subjectId = patch.subjectId ?? opts.subjectItems?.find((s) => s.label === patch.subject)?.id;
  const teacherId = patch.teacherId ?? opts.teacherItems?.find((t) => t.label === patch.teacher)?.id;

  const response = await api.patch(`/schedules/${id}`, {
    date: patch.date,
    start_time: toColonTime(patch.timeStart),
    end_time: toColonTime(patch.timeEnd),
    class_id: classId,
    subject_id: subjectId,
    teacher_id: teacherId,
    updated_at: patch.updatedAt ?? existing?.updatedAt ?? new Date().toISOString(),
  });
  return response.data;
}

export async function deleteSchedules(ids: string[]): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    const target = new Set(ids);
    dummyStore = dummyStore.filter((item) => !target.has(item.id));
    return;
  }

  await Promise.all(
    ids.map(async (id) => {
      const response = await api.delete(`/schedules/${id}`);
      return response.data;
    }),
  );
}

/** Hapus seluruh jadwal pada tanggal (dan kelas bila dipilih) tanpa riwayat. */
export async function deleteByDate(date: string, className: string): Promise<number> {
  if (USE_DUMMY) {
    await delay();
    const before = dummyStore.length;
    dummyStore = dummyStore.filter(
      (item) => !(item.date === date && (!className || item.className === className)),
    );
    return before - dummyStore.length;
  }

  const opts = cachedOptions ?? (await fetchFilterOptions());
  const classId = className
    ? opts.classItems?.find((c) => c.label === className)?.id
    : undefined;

  const response = await api.delete<ApiEnvelope<{ deleted_count: number }>>(
    "/schedules/bulk-by-date",
    { params: { date, class_id: classId } },
  );
  return response.data.data?.deleted_count ?? 0;
}

export async function addActivity(draft: ActivityDraft): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    const id = `s-${Date.now()}`;
    dummyStore = [
      ...dummyStore,
      {
        id,
        date: draft.date,
        dateLabel: formatDateLabel(draft.date),
        timeStart: draft.timeStart,
        timeEnd: draft.timeEnd,
        timeLabel: timeRangeLabel(draft.timeStart, draft.timeEnd),
        className: draft.className,
        subject: draft.name,
        teacher: "—",
        type: "kegiatan",
        activityName: draft.name,
        updatedAt: new Date().toISOString(),
      },
    ];
    return;
  }

  const opts = cachedOptions ?? (await fetchFilterOptions());
  const classId = draft.classId ?? opts.classItems?.find((c) => c.label === draft.className)?.id;

  const response = await api.post("/school-activities", {
    date: draft.date,
    name: draft.name,
    start_time: toColonTime(draft.timeStart),
    end_time: toColonTime(draft.timeEnd),
    class_ids: draft.allActiveClasses ? [] : classId ? [classId] : [],
    all_active_classes: Boolean(draft.allActiveClasses || !classId),
  });
  return response.data;
}

/** Ubah slot terpilih menjadi kegiatan sekolah (POST /school-activities/from-schedules). */
export async function convertToActivity(ids: string[], name: string): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    const target = new Set(ids);
    dummyStore = dummyStore.map((item) =>
      target.has(item.id)
        ? { ...item, type: "kegiatan", subject: name, teacher: "—", activityName: name }
        : item,
    );
    return;
  }

  const response = await api.post("/school-activities/from-schedules", {
    schedule_ids: ids.map((id) => Number(id)),
    name,
  });
  return response.data;
}

/** Hapus kegiatan dan kembalikan seluruh jadwalnya menjadi pelajaran. */
export async function revertActivity(item: ScheduleItem): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    const original = new Map(buildDummySchedules().map((row) => [row.id, row]));
    dummyStore = dummyStore.map((row) => (row.id === item.id ? original.get(row.id) ?? row : row));
    return;
  }

  await api.post(`/school-activities/${item.schoolActivityId}/revert`);
}
