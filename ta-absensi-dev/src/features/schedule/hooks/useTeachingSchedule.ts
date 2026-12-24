import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/core/store/authStore";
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
  const [opened, setOpened] = useState<OpenedActivity>();

  const weekStart = useMemo(() => mondayOfIso(cursorDate), [cursorDate]);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await fetchTeachingWeek(weekStart, kelas ? undefined : userId);
      setWeek(data);
    } catch {
      setError("Gagal memuat jadwal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }, [weekStart, kelas, userId]);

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

  return {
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
