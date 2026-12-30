import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { CURRENT_SLOT } from "@/core/dummyData";
import type { ScanState } from "../types";
import { teacherAttendanceService, type Attendance } from "../services/teacherAttendanceService";
import { confirmFailure, formatSlotTime, RATE_LIMIT_SECONDS } from "../utils";
import { useCountdown } from "./useCountdown";
import { useDemoMode } from "./useDemoMode";
import { useIsMobileDevice } from "./useIsMobileDevice";

const REDIRECT_MS = 2500;

const DEMO_RESULT: Record<string, ScanState> = {
  "DEMO:HADIR": "success-hadir", "DEMO:PENGGANTI": "success-pengganti", "DEMO:EXPIRED": "expired",
  "DEMO:RECORDED": "already-recorded", "DEMO:LIMIT": "rate-limited", "DEMO:INACTIVE": "inactive",
  "DEMO:CLOSED": "window-closed", "DEMO:ABSENT": "already-absent",
};

export function useScanPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const demo = useDemoMode();
  const isMobile = useIsMobileDevice();
  // Kode cadangan yang berhasil mengirim hasilnya ke halaman ini.
  const [record, setRecord] = useState<Attendance | null>(
    (location.state as { confirmed?: Attendance } | null)?.confirmed ?? null,
  );
  const [result, setResult] = useState<ScanState | null>(null);
  const [message, setMessage] = useState("");
  const { left, start } = useCountdown();

  const onDetected = useCallback(async (raw: string) => {
    setResult("verifying");
    if (demo) {
      setTimeout(() => setResult(DEMO_RESULT[raw.trim()] ?? "invalid"), 600);
      return;
    }
    try {
      setRecord(await teacherAttendanceService.confirm({ qr_token: raw }));
    } catch (error) {
      const failure = confirmFailure(error);
      if (failure.state === "rate-limited") start(RATE_LIMIT_SECONDS);
      setMessage(failure.message);
      setResult(failure.state);
    }
  }, [demo, start]);

  const scheduleId = record?.schedule_id;
  useEffect(() => {
    if (!scheduleId) return;
    const timer = setTimeout(() => navigate(`/attendance/checklist/${scheduleId}`, { replace: true }), REDIRECT_MS);
    return () => clearTimeout(timer);
  }, [scheduleId, navigate]);

  const demoState = demo ? (params.get("state") as ScanState | null) : null;
  const state: ScanState = record
    ? record.status === "guru_pengganti" ? "success-pengganti" : "success-hadir"
    : result ?? demoState ?? "camera";
  const device = params.get("device");

  return {
    demo, isMobile, state, message, onDetected,
    waitSeconds: left,
    query: device ? `?device=${device}` : "",
    slot: record
      ? { subject: record.schedule?.subject?.name ?? "—", cls: record.schedule?.class?.name ?? "—", time: formatSlotTime(record.schedule) }
      : CURRENT_SLOT,
    scanAgain: () => setResult("camera"),
  };
}
