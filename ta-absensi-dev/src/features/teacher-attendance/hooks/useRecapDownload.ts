import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { downloadBlob } from "@/features/student-attendance/utils";
import { teacherAttendanceService as service } from "../services/teacherAttendanceService";
import { semesterRange } from "../utils";
import { useDemoMode } from "./useDemoMode";

export type RecapPeriod = "month" | "semester" | "custom";

export function useRecapDownload() {
  const demo = useDemoMode();
  const toast = useToast((s) => s.show);
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState<RecapPeriod>("month");
  const [range, setRange] = useState({ start: "", end: "" });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<"empty" | "failed" | null>(null);

  const change = (next: RecapPeriod) => { setPeriod(next); setProblem(null); };

  const download = async () => {
    const dates = period === "semester" ? semesterRange() : range;
    const params = period === "month" ? { preset: "this_month" } : { date_from: dates.start, date_to: dates.end };
    setBusy(true);
    setProblem(null);
    try {
      if (!demo) {
        // Server tetap mengirim berkas kosong, jadi jumlah datanya diperiksa dulu.
        const { meta } = await service.list({ ...params, limit: 1 });
        if (!meta.total) {
          setProblem("empty");
          return;
        }
        downloadBlob(await service.exportXlsx(params), "rekap-kehadiran-guru.xlsx");
      }
      setOpen(false);
      toast("File tersimpan di Unduhan");
    } catch {
      setProblem("failed");
    } finally {
      setBusy(false);
    }
  };

  return {
    open, period, range, busy, problem, change, download,
    show: () => { setProblem(null); setOpen(true); },
    close: () => { if (!busy) setOpen(false); },
    setRange: (value: typeof range) => { setRange(value); setProblem(null); },
    ready: period !== "custom" || Boolean(range.start && range.end),
  };
}
