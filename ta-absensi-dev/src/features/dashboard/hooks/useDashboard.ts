import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSessionRoles, type Role } from "@/core/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useData, useDemo } from "@/features/reporting/shared";
import { homeroomLinks, studentLinks, teacherLinks, coreLinks } from "../data";
import { dashboardService } from "../services/dashboardService";
import { demoDashboard } from "@/core/dummyData";
import type { DashboardSource, Load, StaffRole } from "../types";

const order: Role[] = [
  "admin",
  "waka_kurikulum",
  "waka_kesiswaan",
  "wali_kelas",
  "guru_mapel",
  "siswa_inti",
  "siswa",
];
export const isStaff = (r: Role): r is StaffRole =>
  r === "admin" || r === "waka_kurikulum" || r === "waka_kesiswaan";
const timeZone = "Asia/Jakarta";

/** Skenario demo berhenti dengan menghapus parameternya dari alamat. */
const withRetry = <T,>(load: Load<T>, retry?: () => void): Load<T> => (retry ? { ...load, retry } : load);

const useMyClass = (source: DashboardSource, userId: number, student: boolean) =>
  useData(useCallback((signal: AbortSignal) => source.myClass(userId, student, signal), [source, userId, student]));

const useTeaching = (source: DashboardSource, userId: number, today: string, enabled: boolean) => ({
  lessons: useData(useCallback((signal: AbortSignal) => source.teaching(userId, today, signal), [source, userId, today]), enabled),
  journals: useData(useCallback((signal: AbortSignal) => source.journals(userId, today, signal), [source, userId, today]), enabled),
});

function useClassCards(
  source: DashboardSource,
  classId = 0,
  activityDetail: string,
  today: string,
  { homeroom, student, core }: { homeroom: boolean; student: boolean; core: boolean },
) {
  const loadDay = useCallback(
    (signal: AbortSignal) => source.classDay(classId, activityDetail, today, signal),
    [source, classId, activityDetail, today],
  );
  const loadReview = useCallback((signal: AbortSignal) => source.review(classId, today, signal), [source, classId, today]);
  return {
    classDay: useData(loadDay, classId > 0 && (homeroom || student)),
    review: useData(loadReview, classId > 0 && homeroom),
    events: useData(source.events, classId > 0 && homeroom),
    leaves: useData(source.classLeaves, classId > 0 && student),
    activeLesson: useData(source.activeLesson, classId > 0 && core),
  };
}

export type Dashboard = ReturnType<typeof useDashboard>;

export function useDashboard() {
  const { user } = useAuth();
  const session = useSessionRoles();
  const demo = useDemo();
  const [params, setParams] = useSearchParams();
  const mode = demo ? params.get("state") ?? "" : "";
  const card = params.get("card") ?? "summary";
  const source = useMemo(() => (demo && demoDashboard ? demoDashboard(mode, card) : dashboardService), [demo, mode, card]);

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const today = now.toLocaleDateString("sv-SE", { timeZone });
  const hour = Number(now.toLocaleTimeString("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone }));
  const greeting = hour < 4 || hour >= 18 ? "malam" : hour < 11 ? "pagi" : hour < 15 ? "siang" : "sore";

  const roles = order.filter((r) => session.includes(r) && !(r === "siswa" && session.includes("siswa_inti")));
  const teacher = roles.includes("guru_mapel");
  const homeroom = roles.includes("wali_kelas");
  const core = roles.includes("siswa_inti");
  const student = core || roles.includes("siswa");
  const userId = Number(user?.id);

  const retry = mode ? () => setParams({}, { replace: true }) : undefined;
  const summary = withRetry(useData(source.summary), retry);
  const klass = withRetry(useMyClass(source, userId, student), retry);
  const classId = klass.data?.id;
  const activityDetail = student && klass.data?.homeroomTeacher ? `Wali kelas: ${klass.data.homeroomTeacher}` : "Seluruh kelas";
  const teaching = useTeaching(source, userId, today, teacher);
  const ofClass = useClassCards(source, classId, activityDetail, today, { homeroom, student, core });
  const month = useData(source.month, student);

  // Kartu yang butuh kelas ikut memuat atau gagal bersama data kelas; `null` berarti belum punya kelas.
  const viaClass = <T,>(load: Load<T>): Load<T | null> =>
    classId ? withRetry(load, retry) : { data: klass.data && null, error: klass.error, retry: klass.retry };

  return {
    roles,
    // Isi waka kesiswaan sudah termasuk di bagian admin dan waka kurikulum.
    sections: roles.filter((r) => r !== "waka_kesiswaan" || !roles.some((x) => x === "admin" || x === "waka_kurikulum")),
    shortcuts: [
      ...(homeroom && !(klass.data && !classId) ? homeroomLinks : []),
      ...(teacher ? teacherLinks : []),
      ...(student ? studentLinks : []),
      ...(core ? coreLinks : []),
    ],
    today,
    date: now.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone }),
    greeting,
    name: user?.name.trim().split(/\s+/)[0] || "Pengguna",
    demo,
    holiday: summary.data?.today_holiday?.name,
    summary,
    klass,
    teaching: withRetry(teaching.lessons, retry),
    journals: withRetry(teaching.journals, retry),
    classDay: viaClass(ofClass.classDay),
    review: viaClass(ofClass.review),
    events: viaClass(ofClass.events),
    leaves: viaClass(ofClass.leaves),
    activeLesson: viaClass(ofClass.activeLesson),
    month: withRetry(month, retry),
  };
}
