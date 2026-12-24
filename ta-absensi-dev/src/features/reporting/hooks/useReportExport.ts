import { sampleRows } from "@/core/dummyData";
import { useCallback, useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { needsWebOnlyNotice } from "@/features/auth/utils/deviceInfo";
import { TABLES, type ExportJob, type ReportScope, type ReportTableKind } from "../reportData";
import { reportService, type ExportResult } from "../services/reportService";
import { csv } from "../shared";
import { LINK_EXPIRED_TEXT } from "../utils/report";
import type { Report } from "./useReport";

const RESULT: Record<ExportResult, { text: string; variant: "success" | "info" | "warning" }> = {
  downloaded: { text: "Rekap berhasil diunduh", variant: "success" },
  queued: { text: "Sedang memproses export, Anda akan menerima notifikasi begitu selesai", variant: "info" },
  empty: { text: "Tidak ada data pada rentang ini untuk diekspor", variant: "warning" },
};
const FAILED = "Export gagal diproses. Periksa koneksi, lalu coba lagi.";
const JOB_SCOPE: Record<string, ReportScope> = { guru_self: "self", wali_kelas_self: "class" };

export const jobScope = (job: ExportJob): ReportScope => JOB_SCOPE[job.scope] ?? "all";

interface Notice {
  text: string;
  variant: "success" | "info" | "warning" | "danger";
  /** Job yang bisa diexport ulang langsung dari pesan ini. */
  retry?: ExportJob;
}

/** Tombol export dan panel Riwayat Export. */
export function useReportExport({ scope, demo, valid, query, tabs, askPeriod }: Report) {
  const toast = useToast((s) => s.show);
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const linkExpired = !!state?.linkKedaluwarsa;
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [jobs, setJobs] = useState<ExportJob[]>();
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const [onPhone] = useState(() => needsWebOnlyNotice(["admin"], navigator));

  const refresh = useCallback(async () => {
    if (demo) return setJobs([]);
    try {
      setJobs(await reportService.jobs());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [demo]);

  const running = open && !!jobs?.some((job) => job.status === "pending" || job.status === "processing");
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => void refresh(), 4000);
    return () => clearInterval(timer);
  }, [running, refresh]);

  // Pengguna yang sudah pindah halaman selama export tidak ditarik kembali.
  const dismissExpired = () => {
    if (linkExpired && window.location.pathname === pathname) void navigate(pathname, { replace: true, state: null });
  };

  const start = async () => {
    if (!valid) return askPeriod();
    if (demo) {
      const kinds: ReportTableKind[] = scope === "all" ? tabs.map((t) => t.id) : scope === "self" ? ["taught_classes", "my_journals"] : ["class_students", "class_activities"];
      csv(kinds.flatMap((kind) => [TABLES[kind].heads, ...sampleRows(kind).rows]), "Rekap");
      dismissExpired();
      return toast(RESULT.downloaded.text, "success");
    }
    setBusy(true);
    try {
      const result = await reportService.export(scope, query);
      if (result !== "empty") dismissExpired();
      toast(RESULT[result].text, RESULT[result].variant);
    } catch {
      toast(FAILED, "danger");
    } finally {
      setBusy(false);
    }
  };

  /** Jalankan aksi dari panel; hasilnya tampil di panel karena toast tertutup olehnya. */
  const run = async (job: ExportJob, action: () => Promise<ExportResult>, downloading: boolean) => {
    if (onPhone && job.platform_scope === "web_only")
      return setNotice({ text: "Hasil export lintas sekolah hanya dapat diunduh melalui Web/Desktop", variant: "info" });
    setBusy(true);
    setNotice(undefined);
    try {
      const result = await action();
      if (!downloading && result !== "empty") dismissExpired();
      setNotice(downloading && result === "queued" ? { text: "Sedang diproses, coba lagi nanti", variant: "info" } : RESULT[result]);
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (downloading && status === 410) setNotice({ text: LINK_EXPIRED_TEXT, variant: "warning", retry: job });
      else if (downloading && status === 403) setNotice({ text: "Anda tidak memiliki akses untuk mengunduh file ini", variant: "danger" });
      else setNotice({ text: downloading ? "File belum berhasil diunduh. Periksa koneksi, lalu coba lagi." : FAILED, variant: "danger" });
    } finally {
      setBusy(false);
      void refresh();
    }
  };

  return {
    busy, start, linkExpired, dismissExpired,
    history: {
      open, jobs, failed, notice, busy, onPhone, refresh,
      show: () => { setNotice(undefined); setOpen(true); void refresh(); },
      close: () => setOpen(false),
      download: (job: ExportJob) => run(job, () => reportService.download(job), true),
      again: (job: ExportJob) => run(job, () => reportService.export(jobScope(job), job.filters ?? {}), false),
    },
  };
}

export type ExportHistoryState = ReturnType<typeof useReportExport>["history"];
