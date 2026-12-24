import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { useSessionRoles } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { currentClassId, useMaster, useMasterSync } from "@/features/master-data/data/store";
import type { SchoolActivityItem, TeachingWeek } from "../interface/schedule";
import { fetchSchoolActivity } from "../services/activityService";
import { fetchTeachingWeek } from "../services/teachingService";
import { addDaysIso, formatFullDate, INITIAL_DATE, mondayOfIso } from "../utils/date";
import { getErrorCode } from "../utils/error";

type TeachingView = "harian" | "mingguan";
interface ActivityTarget { id: number; date: string; cancelled: boolean }
interface OpenedActivity { date: string; status: "found" | "cancelled" | "failed"; item?: SchoolActivityItem }

/** Jadwal Mengajar dan Jadwal Kelas per minggu, termasuk kegiatan yang dibuka dari notifikasi. */
export function useTeachingSchedule(kelas: boolean) {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const userId = useAuthStore((s) => s.user?.id);
  const [cursorDate, setCursorDate] = useState(INITIAL_DATE);
  const [view, setView] = useState<TeachingView>("mingguan");
  const [week, setWeek] = useState<TeachingWeek | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [opened, setOpened] = useState<OpenedActivity>();

  useMasterSync();
  const roles = useSessionRoles();
  const demo = useAuthStore((s) => !s.token || s.token.startsWith("dummy-token-"));
  const dual = !demo && roles.includes("guru_mapel") && roles.includes("wali_kelas");
  const classId = useMaster(currentClassId);
  const masterReady = useMaster((s) => !s.loading && s.loadedForToken !== null);
  const classUnknown = useMaster((s) => s.failed.includes("kelas") || s.failed.includes("siswa"));
  const needsClass = dual && kelas;
  // Hanya akun guru + wali yang menunggu kelasnya diketahui; peran lain langsung memuat.
  const classScope = needsClass ? classId : "";
  const waiting = needsClass && !classId && !masterReady;

  const weekStart = useMemo(() => mondayOfIso(cursorDate), [cursorDate]);

  const load = useCallback(async () => {
    setError(null);
    setForbidden(false);
    setLoading(true);
    if (waiting) return;
    if (needsClass && !classScope) {
      setWeek(null);
      setLoading(false);
      return;
    }
    try {
      const only = !dual ? undefined : kelas ? { classId: Number(classScope) } : { teacherUserId: userId };
      const data = await fetchTeachingWeek(weekStart, kelas ? undefined : userId, only);
      setWeek(data);
    } catch (err) {
      setForbidden(isAxiosError(err) && err.response?.status === 403);
      setError("Gagal memuat jadwal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [weekStart, kelas, userId, dual, needsClass, classScope, waiting]);

  useEffect(() => {
    void load();
  }, [load]);

  const target: ActivityTarget | undefined = state?.kegiatan;
  useEffect(() => {
    if (!target) return;
    let active = true;
    const find = async (): Promise<OpenedActivity> => {
      if (target.cancelled) return { date: target.date, status: "cancelled" };
      try {
        const item = await fetchSchoolActivity(String(target.id));
        return { date: item.date, status: "found", item };
      } catch (err) {
        return { date: target.date, status: getErrorCode(err) === "SCHOOL_ACTIVITY_NOT_FOUND" ? "cancelled" : "failed" };
      }
    };
    void find().then((result) => {
      if (!active) return;
      setOpened(result);
      setCursorDate(result.date);
      // Hari Minggu tidak punya kolom di tampilan harian.
      setView(new Date(result.date).getUTCDay() === 0 ? "mingguan" : "harian");
      // Dihapus dari riwayat supaya tidak terbuka lagi saat halaman dimuat ulang.
      void navigate(pathname, { replace: true, state: null });
    });
    return () => { active = false; };
  }, [target, pathname, navigate]);

  // Kegiatan hanya masuk tabel kalau memakai jam pelajaran kelas itu.
  const listed = week?.cells.some((row) => row.some((cell) => cell.activityId === Number(opened?.item?.id)));
  const weekShown = !loading && week?.startDate === (opened && mondayOfIso(opened.date));

  const blank = !loading && !error && !week?.cells.some((row) => row.some((cell) => cell.kind !== "kosong"));
  const noClass = kelas && !demo && masterReady && !classUnknown && !classId;
  const student = roles.some((role) => role === "siswa" || role === "siswa_inti");
  const empty = !blank ? undefined
    : noClass ? student
      ? { title: "Anda belum tergabung di kelas mana pun", text: "Hubungi Wali Kelas Anda." }
      : { title: "Anda belum ditugaskan sebagai wali kelas", text: "Hubungi Admin Sekolah untuk penugasan." }
    : needsClass && !classId ? { title: "Data kelas gagal dimuat", text: "Muat ulang halaman untuk mencoba lagi." }
    : kelas ? undefined
    : { title: "Belum ada jadwal mengajar untuk Anda pada minggu ini", text: "Pilih minggu lain, atau hubungi Admin Sekolah bila seharusnya ada." };

  return {
    dual, forbidden, empty,
    cursorDate, view, setView, week, loading, error, load,
    shiftDays: (days: number) => setCursorDate(addDaysIso(cursorDate, days)),
    goAnchor: () => setCursorDate(INITIAL_DATE),
    holiday: week?.days.find((day) => day.date === cursorDate)?.holiday,
    openAbsen: (scheduleId?: string) => navigate(`/attendance/checklist/${scheduleId}`),
    openJurnal: (scheduleId?: string) => navigate("/jurnal-mengajar", { state: { isiJurnal: scheduleId } }),
    notice: opened && noticeOf(opened, weekShown && !listed),
    closeNotice: () => setOpened(undefined),
  };
}

function noticeOf({ status, date, item }: OpenedActivity, outsideLessons: boolean) {
  const day = formatFullDate(date);
  if (status === "cancelled") return { variant: "warning" as const, text: `Kegiatan ini sudah dibatalkan. Jadwal yang tampil adalah jadwal ${day}.` };
  if (!item) return { variant: "warning" as const, text: `Detail kegiatan belum bisa dimuat. Jadwal yang tampil adalah jadwal ${day}.` };
  return {
    variant: "info" as const,
    text: `${item.name}: ${day}, pukul ${item.timeLabel}.${outsideLessons ? " Kegiatan ini tidak memakai jam pelajaran kelas Anda, jadi tidak ada di tabel jadwal." : ""}`,
  };
}
