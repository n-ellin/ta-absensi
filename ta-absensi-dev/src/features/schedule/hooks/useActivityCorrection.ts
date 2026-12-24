import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/components/ui/Toast";
import type { CorrectionTarget } from "../interface/activityAttendance";
import { correctionSchema, type CorrectionValues } from "../schemas/activityAttendanceSchema";
import { saveCorrection } from "../services/activityAttendanceService";
import { useModalAction } from "./useModalAction";

export function useActivityCorrection(target: CorrectionTarget, onSaved: () => void) {
  const toast = useToast((s) => s.show);
  const { saving, error, errorCode, run } = useModalAction(() => {
    toast(target.attendanceId ? "Koreksi absensi kegiatan tersimpan" : "Absensi kegiatan tersimpan", "success");
    onSaved();
  }, "Gagal menyimpan. Coba lagi.");
  const { register, control, handleSubmit, formState } = useForm<CorrectionValues>({
    resolver: zodResolver(correctionSchema),
    defaultValues: { status: "", note: target.note ?? "", reason: "" },
  });

  return {
    saving,
    error,
    stale: errorCode === "STALE_DATA",
    missing: errorCode === "ACTIVITY_ATTENDANCE_NOT_FOUND",
    register,
    control,
    errors: formState.errors,
    submit: handleSubmit((values) => run(() => saveCorrection(target, values))),
  };
}
