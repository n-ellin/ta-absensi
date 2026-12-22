import api from "@/core/api/api";
import {
  buildDummyPatternSlots,
  DUMMY_CLASSES,
  DUMMY_SUBJECTS,
  DUMMY_TEACHERS,
  dummyEmailOf,
} from "../data/dummy";
import {
  DAY_NAME_TO_NUMBER,
  DAY_NUMBER_TO_NAME,
  PATTERN_DAYS,
  type ApiEnvelope,
  type BeScheduleTemplateListPayload,
  type BeScheduleTemplateResponse,
  type PatternFilterOptions,
  type PatternFilters,
  type PatternSlot,
  type PatternSlotDraft,
} from "../interface/schedule";
import { timeRangeLabel, todayIso } from "../utils/date";

const USE_DUMMY = import.meta.env.VITE_USE_DUMMY === "true";
const delay = (ms = 160) => new Promise<void>((resolve) => setTimeout(resolve, ms));

let dummyStore = buildDummyPatternSlots();
let cachedOptions: PatternFilterOptions | null = null;

function toDotTime(t: string): string {
  return t.slice(0, 5).replace(":", ".");
}

function toColonTime(t: string): string {
  const clean = t.trim().replace(".", ":");
  return clean.length === 5 ? `${clean}:00` : clean;
}

function mapTemplate(row: BeScheduleTemplateResponse): PatternSlot {
  const timeStart = toDotTime(row.start_time);
  const timeEnd = toDotTime(row.end_time);
  return {
    id: String(row.id),
    academicYearId: row.academic_year_id,
    semester: row.semester,
    dayOfWeek: row.day_of_week,
    day: DAY_NUMBER_TO_NAME[row.day_of_week] ?? "Senin",
    timeStart,
    timeEnd,
    timeLabel: timeRangeLabel(timeStart, timeEnd),
    classId: row.class_id,
    className: row.class?.name ?? `#${row.class_id}`,
    subjectId: row.subject_id,
    subject: row.subject?.name ?? `#${row.subject_id}`,
    teacherId: row.teacher_id,
    teacher: row.teacher?.name ?? `#${row.teacher_id}`,
    status: row.is_active ? "aktif" : "nonaktif",
    // BE tidak menyimpan tanggal efektif; form ubah mulai dari hari ini.
    effectiveFrom: todayIso(),
    updatedAt: row.updated_at,
  };
}

function matchesDummy(slot: PatternSlot, filters: PatternFilters): boolean {
  if (filters.day && slot.day !== filters.day) return false;
  if (filters.className && slot.className !== filters.className) return false;
  if (filters.subject && slot.subject !== filters.subject) return false;
  if (filters.teacher && slot.teacher !== filters.teacher) return false;
  if (filters.status && slot.status !== filters.status) return false;
  return true;
}

function sortDummy(slots: PatternSlot[]): PatternSlot[] {
  return [...slots].sort(
    (a, b) =>
      PATTERN_DAYS.indexOf(a.day) - PATTERN_DAYS.indexOf(b.day) ||
      a.timeStart.localeCompare(b.timeStart) ||
      a.className.localeCompare(b.className),
  );
}

export async function fetchPatternOptions(): Promise<PatternFilterOptions> {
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

  const classItems = (classRes.data.data?.items ?? []).map((c) => ({ id: c.id, label: c.name }));
  const subjectItems = (subjectRes.data.data?.items ?? []).map((s) => ({
    id: s.id,
    label: s.name,
    code: s.code,
  }));
  const teacherItems = (teacherRes.data.data?.items ?? []).map((t) => ({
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

export async function fetchPatternSlots(filters: PatternFilters): Promise<PatternSlot[]> {
  if (USE_DUMMY) {
    await delay();
    return sortDummy(dummyStore.filter((slot) => matchesDummy(slot, filters)));
  }

  const opts = cachedOptions ?? (await fetchPatternOptions().catch(() => null));
  const classId = opts?.classItems?.find((c) => c.label === filters.className)?.id;
  const teacherId = opts?.teacherItems?.find((t) => t.label === filters.teacher)?.id;
  const dayOfWeek = filters.day ? DAY_NAME_TO_NUMBER[filters.day as PatternSlot["day"]] : undefined;
  const isActive =
    filters.status === "aktif" ? true : filters.status === "nonaktif" ? false : undefined;

  const response = await api.get<ApiEnvelope<BeScheduleTemplateListPayload>>(
    "/schedule-templates",
    {
      params: {
        limit: 100,
        day_of_week: dayOfWeek,
        class_id: classId,
        teacher_id: teacherId,
        is_active: isActive,
      },
    },
  );

  let items = (response.data.data?.items ?? []).map(mapTemplate);
  if (filters.subject) {
    items = items.filter((item) => item.subject === filters.subject);
  }
  return items;
}

export async function fetchPatternSlot(id: string): Promise<PatternSlot> {
  if (USE_DUMMY) {
    await delay();
    const item = dummyStore.find((row) => row.id === id);
    if (!item) throw new Error("Slot pola tidak ditemukan.");
    return item;
  }
  const response = await api.get<ApiEnvelope<BeScheduleTemplateResponse>>(`/schedule-templates/${id}`);
  return mapTemplate(response.data.data);
}

export async function addPatternSlot(draft: PatternSlotDraft): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = [
      ...dummyStore,
      {
        id: `p-${Date.now()}`,
        dayOfWeek: DAY_NAME_TO_NUMBER[draft.day],
        day: draft.day,
        timeStart: draft.timeStart,
        timeEnd: draft.timeEnd,
        timeLabel: timeRangeLabel(draft.timeStart, draft.timeEnd),
        className: draft.className,
        subject: draft.subject,
        teacher: draft.teacher,
        status: "aktif",
        effectiveFrom: draft.effectiveFrom ?? "2026-10-12",
        updatedAt: new Date().toISOString(),
      },
    ];
    return;
  }

  const opts = cachedOptions ?? (await fetchPatternOptions());
  const classId = opts.classItems?.find((c) => c.label === draft.className)?.id;
  const subjectId = opts.subjectItems?.find((s) => s.label === draft.subject)?.id;
  const teacherId = opts.teacherItems?.find((t) => t.label === draft.teacher)?.id;

  const response = await api.post("/schedule-templates", {
    day_of_week: DAY_NAME_TO_NUMBER[draft.day],
    start_time: toColonTime(draft.timeStart),
    end_time: toColonTime(draft.timeEnd),
    class_id: classId,
    subject_id: subjectId,
    teacher_id: teacherId,
    effective_from_date: draft.effectiveFrom,
  });
  return response.data;
}

export async function updatePatternSlot(
  id: string,
  draft: PatternSlotDraft,
  updatedAt?: string,
): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.map((slot) =>
      slot.id === id
        ? {
            ...slot,
            ...draft,
            dayOfWeek: DAY_NAME_TO_NUMBER[draft.day],
            effectiveFrom: draft.effectiveFrom ?? slot.effectiveFrom,
            timeLabel: timeRangeLabel(draft.timeStart, draft.timeEnd),
            updatedAt: new Date().toISOString(),
          }
        : slot,
    );
    return;
  }

  const opts = cachedOptions ?? (await fetchPatternOptions());
  const classId = opts.classItems?.find((c) => c.label === draft.className)?.id;
  const subjectId = opts.subjectItems?.find((s) => s.label === draft.subject)?.id;
  const teacherId = opts.teacherItems?.find((t) => t.label === draft.teacher)?.id;

  const response = await api.patch(`/schedule-templates/${id}`, {
    day_of_week: DAY_NAME_TO_NUMBER[draft.day],
    start_time: toColonTime(draft.timeStart),
    end_time: toColonTime(draft.timeEnd),
    class_id: classId,
    subject_id: subjectId,
    teacher_id: teacherId,
    effective_from_date: draft.effectiveFrom,
    updated_at: updatedAt ?? new Date().toISOString(),
  });
  return response.data;
}

export async function togglePatternSlot(
  id: string,
  currentActive?: boolean,
  updatedAt?: string,
): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.map((slot) =>
      slot.id === id
        ? { ...slot, status: slot.status === "aktif" ? "nonaktif" : "aktif" }
        : slot,
    );
    return;
  }

  const response = await api.patch(`/schedule-templates/${id}`, {
    is_active: currentActive !== undefined ? !currentActive : false,
    updated_at: updatedAt ?? new Date().toISOString(),
  });
  return response.data;
}

export async function deletePatternSlot(id: string): Promise<void> {
  if (USE_DUMMY) {
    await delay();
    dummyStore = dummyStore.filter((slot) => slot.id !== id);
    return;
  }
  await api.delete(`/schedule-templates/${id}`);
}

export function patternTeacherOption(teacher: string): string {
  const email = USE_DUMMY
    ? dummyEmailOf(teacher)
    : cachedOptions?.teacherItems?.find((t) => t.label === teacher)?.email;
  return email ? `${teacher} (${email})` : teacher;
}
