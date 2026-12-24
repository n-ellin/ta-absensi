import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BACKUP_CODE } from "@/core/dummyData";
import type { ScanState } from "../types";
import { backupCodeSchema, demoBackupCodeSchema, type BackupCodeForm } from "../schemas/backupCodeSchema";
import { teacherAttendanceService } from "../services/teacherAttendanceService";
import { confirmFailure, RATE_LIMIT_SECONDS } from "../utils";
import { useCountdown } from "./useCountdown";
import { useDemoMode } from "./useDemoMode";
import { useIsMobileDevice } from "./useIsMobileDevice";

const MESSAGE: Partial<Record<ScanState, string>> = {
  invalid: "Kode tidak dikenali. Periksa kembali.",
  expired: "QR/kode sudah tidak berlaku. Minta digenerate ulang.",
  "window-closed": "Jendela konfirmasi untuk jam pelajaran ini sudah ditutup karena jam telah berakhir.",
  "already-recorded": "Kehadiran untuk jadwal ini sudah tercatat.",
  "already-absent": "Jam pelajaran ini sudah berakhir dan tercatat Tidak Hadir. Hubungi Admin atau Waka Kurikulum jika perlu koreksi.",
  inactive: "Akun Anda sedang nonaktif. Anda tidak dapat mengonfirmasi kehadiran saat ini.",
};

export function useBackupCodePage() {
  const demo = useDemoMode();
  const isMobile = useIsMobileDevice();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const device = params.get("device");
  const query = device ? `?device=${device}` : "";
  const [failure, setFailure] = useState<{ state: ScanState; message: string } | null>(() => {
    const scenario = params.get("state") as ScanState | null;
    return demo && scenario && MESSAGE[scenario] ? { state: scenario, message: "" } : null;
  });
  const { left, start } = useCountdown();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<BackupCodeForm>({
    resolver: zodResolver(demo ? demoBackupCodeSchema : backupCodeSchema),
    defaultValues: { code: "" },
  });

  const submit = handleSubmit(async ({ code }) => {
    setFailure(null);
    if (demo) {
      if (code === BACKUP_CODE) navigate(`/kehadiran-guru/scan?state=success-hadir${device ? `&device=${device}` : ""}`);
      else setFailure({ state: "invalid", message: "" });
      return;
    }
    try {
      const confirmed = await teacherAttendanceService.confirm({ backup_code: code });
      navigate(`/kehadiran-guru/scan${query}`, { state: { confirmed } });
    } catch (error) {
      const next = confirmFailure(error);
      if (next.state === "rate-limited") start(RATE_LIMIT_SECONDS);
      setFailure(next);
    }
  });

  const limited = failure?.state === "rate-limited";
  const failureText = !failure ? undefined
    : limited ? (left ? `Terlalu banyak percobaan. Coba lagi dalam ${left} detik.` : undefined)
    : MESSAGE[failure.state] ?? failure.message;

  return {
    isMobile, query, submit, checking: isSubmitting, waiting: limited && left > 0,
    example: demo ? BACKUP_CODE : "K7MQ4X",
    field: register("code"),
    error: errors.code?.message ?? failureText,
  };
}
