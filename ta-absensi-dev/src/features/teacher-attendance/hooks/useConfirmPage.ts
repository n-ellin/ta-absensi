import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { useHasRole } from "@/core/session";
import { useAuthStore } from "@/core/store/authStore";
import { getErrorCode, todayIso } from "@/features/student-attendance/utils";
import { BACKUP_CODE, CURRENT_SLOT } from "@/core/dummyData";
import type { ConfirmState } from "../types";
import { teacherAttendanceService as service, type Schedule } from "../services/teacherAttendanceService";
import { formatSlotTime } from "../utils";
import { loadQrEncoder, loadSavedQr, saveQr } from "../utils/qr";
import { useCountdown } from "./useCountdown";
import { useDemoMode } from "./useDemoMode";

const DEMO_SECONDS: Partial<Record<ConfirmState, number>> = { active30: 30, active24: 24, active05: 5 };

const toSlot = (s: Schedule) => ({
  subject: s.subject?.name ?? "—",
  teacher: s.teacher?.name ?? "—",
  cls: s.class?.name ?? "—",
  time: formatSlotTime(s),
  period: "—",
});

export function useConfirmPage() {
  const demo = useDemoMode();
  const [params, setParams] = useSearchParams();
  const scenario = (params.get("state") ?? "default") as ConfirmState;
  const isWali = useHasRole("wali_kelas");
  const userId = useAuthStore((s) => s.user?.id);
  const toast = useToast((s) => s.show);
  // "checking" = jadwal aktif belum diketahui; "loading" = QR sedang dibuat.
  const [phase, setPhase] = useState<ConfirmState | "checking">("checking");
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [next, setNext] = useState<Schedule | null>(null);
  const [confirmed, setConfirmed] = useState("—");
  const [code, setCode] = useState("");
  const [qr, setQr] = useState({ path: "", width: 21 });
  const [attempt, setAttempt] = useState(0);
  const { left, start } = useCountdown();

  useEffect(() => {
    if (demo) return;
    let active = true;
    setPhase("checking");
    service.getActiveSchedule().then(async (data) => {
      if (!active) return;
      const saved = data.schedule && !data.status ? loadSavedQr(userId, data.schedule.id) : null;
      const encode = saved && await loadQrEncoder();
      if (!active) return;
      setSchedule(data.schedule);
      setConfirmed(data.confirmed_teacher?.name ?? "—");
      if (saved && encode) {
        setQr(encode(saved.token));
        setCode(saved.code);
        start((saved.end - Date.now()) / 1000);
        setPhase("active30");
        return;
      }
      setPhase(!data.schedule ? "not-active" : data.status === "hadir" ? "recorded-hadir" :
        data.status === "guru_pengganti" ? "recorded-pengganti" : data.status === "tidak_hadir" ? "recorded-absent" : "default");
      if (data.schedule) return;
      const today = todayIso();
      const clock = new Date().toTimeString().slice(0, 5);
      // Hanya pelengkap: bila gagal, kartu "Jadwal berikutnya" tidak ditampilkan.
      service.schedules({ date_from: today, date_to: today, page: 1 })
        .then((list) => { if (active) setNext((list.items ?? []).find((s) => s.start_time > clock) ?? null); })
        .catch(() => {});
    }).catch((error) => {
      if (active) setPhase(getErrorCode(error) === "FORBIDDEN" ? "forbidden" : "error");
    });
    return () => { active = false; };
  }, [demo, attempt, userId, start]);

  useEffect(() => {
    const seconds = demo && DEMO_SECONDS[scenario];
    if (!seconds) return;
    start(seconds);
    void loadQrEncoder().then((encode) => setQr(encode(BACKUP_CODE)));
  }, [demo, scenario, start]);

  const reload = () => {
    if (demo) setParams({ state: "default" });
    else setAttempt((n) => n + 1);
  };

  async function generate() {
    if (demo) {
      start(30);
      setParams({ state: "active30" });
      return;
    }
    if (!schedule) return;
    setPhase("loading");
    try {
      const encode = await loadQrEncoder();
      const data = await service.generateQr({ schedule_id: schedule.id });
      saveQr(userId, {
        scheduleId: schedule.id, token: data.qr_token, code: data.backup_code,
        end: Date.now() + data.expires_in_seconds * 1000,
      });
      setQr(encode(data.qr_token));
      setCode(data.backup_code);
      start(data.expires_in_seconds);
      setPhase("active30");
    } catch (error) {
      switch (getErrorCode(error)) {
        case "RATE_LIMITED":
          toast("Terlalu banyak percobaan, coba lagi sebentar lagi", "danger");
          setPhase("default");
          break;
        case "FORBIDDEN": setPhase("forbidden"); break;
        case "SCHEDULE_TYPE_NOT_SUPPORTED": setPhase("activity"); break;
        // Baru saja tercatat atau jamnya habis: muat keadaan terbaru.
        case "TEACHER_ATTENDANCE_ALREADY_RECORDED":
        case "SCHEDULE_NOT_ACTIVE": reload(); break;
        default: setPhase("error");
      }
    }
  }

  const state = demo ? scenario : phase;
  const active = state === "active30" || state === "active24" || state === "active05";

  return {
    demo, isWali, confirmed: demo ? "Yusuf Hidayat" : confirmed, qr, left, generate, reload,
    code: demo ? BACKUP_CODE : code,
    slot: demo ? CURRENT_SLOT : schedule && toSlot(schedule),
    next: demo ? { ...CURRENT_SLOT, subject: "Basis Data", time: "08.30–10.00" } : next && toSlot(next),
    view: active ? (left > 0 ? "active" as const : "expired" as const) : state,
  };
}
