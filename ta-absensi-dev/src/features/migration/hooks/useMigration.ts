import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router-dom";
import { PRD_REVISI } from "@/core/prdRevisi";
import type { PromotionValues } from "../schemas/promotionSchema";
import {
  migrationService,
  runFailure,
  type MigrationRecord,
  type Preview,
} from "../services/migrationService";

export type Stage =
  | "status"
  | "previewing"
  | "preview-error"
  | "confirm"
  | "processing"
  | "busy"
  | "failed"
  | "success";

export interface Status {
  preview: Preview;
  dates?: { start: string; semester2?: string; end: string };
  last?: MigrationRecord;
}

const CHANGED =
  "Tahun ajaran atau semester sudah berubah sejak halaman ini dibuka. Periksa status di bawah dan Riwayat Migrasi sebelum melanjutkan.";

const samePeriod = (a: Preview, b: Preview) =>
  a.from_academic_year.name === b.from_academic_year.name &&
  a.from_academic_year.semester === b.from_academic_year.semester;

async function loadStatus(): Promise<Status> {
  const service = migrationService();
  const [preview, dates, history] = await Promise.all([
    service.preview(),
    // Hanya pelengkap kartu status: kegagalannya tidak menutup halaman.
    service.activeYearDates().catch(() => undefined),
    service.history({ page: 1, limit: 1 }).catch(() => undefined),
  ]);
  return { preview, dates, last: history?.items[0] };
}

export function useMigration() {
  const [status, setStatus] = useState<Status | "loading" | "error">("loading");
  const [reload, setReload] = useState(0);
  const [stage, setStage] = useState<Stage>("status");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [form, setForm] = useState<PromotionValues | null>(null);
  const [record, setRecord] = useState<MigrationRecord | null>(null);
  const [failure, setFailure] = useState<ReturnType<typeof runFailure> | null>(null);
  const [notice, setNotice] = useState("");
  const previewRequest = useRef(0);
  const running = useRef(false);

  useEffect(() => {
    let active = true;
    loadStatus()
      .then((data) => active && setStatus(data))
      .catch(() => active && setStatus("error"));
    return () => {
      active = false;
    };
  }, [reload]);

  const refresh = () => {
    setStatus("loading");
    setReload((n) => n + 1);
  };

  const cancel = () => {
    previewRequest.current += 1;
    setForm(null);
    setStage("status");
  };

  const back = (message = "") => {
    cancel();
    setNotice(message);
    refresh();
  };

  // Dipakai juga oleh "Coba Lagi" setelah gagal, supaya kiriman ulang selalu didahului pemeriksaan semester.
  const openPreview = async () => {
    if (typeof status === "string") return;
    const request = ++previewRequest.current;
    setNotice("");
    setStage("previewing");
    try {
      const data = await migrationService().preview();
      if (request !== previewRequest.current) return;
      if (!samePeriod(data, status.preview)) return back(CHANGED);
      setPreview(data);
      setStage("confirm");
    } catch {
      if (request === previewRequest.current) setStage("preview-error");
    }
  };

  const run = async (values: PromotionValues) => {
    if (!preview || running.current) return;
    running.current = true;
    setForm(values);
    setStage("processing");
    let sent = false;
    try {
      const service = migrationService();
      // Server juga menolak periode yang berubah; diperiksa dulu supaya pengguna kembali ke status terbaru.
      if (!samePeriod(await service.preview(), preview)) return back(CHANGED);
      sent = true;
      setRecord(
        await service.run({
          migration_type: preview.migration_type,
          from_academic_year_id: preview.from_academic_year.id,
          confirm_cooldown_override: preview.cooldown_warning && values.acked,
          ...(preview.from_academic_year.semester === 2 && {
            new_academic_year_name: values.year || preview.target_academic_year_name,
            ...(PRD_REVISI && {
              new_start_date: values.dates.start,
              new_semester_2_start_date: values.dates.semester2,
              new_end_date: values.dates.end,
            }),
            class_name_overrides: Object.entries(values.names).map(([id, name]) => ({
              old_class_id: Number(id),
              new_class_name: name,
            })),
          }),
        }),
      );
      setForm(null);
      setStage("success");
    } catch (error) {
      const result = sent ? runFailure(error) : ({ kind: "rejected" } as const);
      setFailure(result);
      setStage(result.kind === "busy" ? "busy" : "failed");
    } finally {
      running.current = false;
    }
  };

  const processing = stage === "processing";
  useEffect(() => {
    if (!processing) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [processing]);

  // Sesi yang berakhir tetap boleh pindah ke halaman masuk.
  const blocker = useBlocker(({ nextLocation }) => processing && nextLocation.pathname !== "/login");
  useEffect(() => {
    if (!processing && blocker.state === "blocked") blocker.reset();
  }, [processing, blocker]);

  return { status, stage, preview, form, record, failure, notice, refresh, cancel, back, openPreview, run, blocker };
}
