import { SAMPLE_SUMMARY, sampleRows } from "@/core/dummyData";
import { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useHasRole } from "@/core/session";
import { useAuthStore } from "@/core/store/authStore";
import { TABS, type ReportDetail, type ReportQuery, type ReportScope, type ReportTab, type ReportTableKind } from "../reportData";
import { reportPeriodSchema } from "../schemas/reportSchema";
import { LOADED_AT_ONCE, REPORT_PAGE_SIZE, reportService } from "../services/reportService";
import { dateString, useData, useDemo } from "../shared";

const NO_FILTER = { teacher_id: "", class_id: "", student_id: "", subject_id: "" };
export type ReportFilterKey = keyof typeof NO_FILTER;
export const PERIODS = ["Minggu ini", "Bulan ini", "Semester ini"];

function presetPeriod(index: number) {
  const now = new Date();
  const from = new Date(now);
  if (index === 0) from.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  else from.setMonth(index === 1 ? now.getMonth() : now.getMonth() < 6 ? 0 : 6, 1);
  return { start: dateString(from), end: dateString(now) };
}

const SCOPES: Record<string, ReportScope> = { "/rekap": "self", "/rekap-kelas": "class" };

/** Rekap Terpadu, Rekap guru, dan Rekap Kelas; ditentukan alamat halaman. */
export function useReport() {
  const scope = SCOPES[useLocation().pathname] ?? "all";
  const seesAll = useHasRole("admin", "waka_kurikulum");
  const demo = useDemo();
  const user = useAuthStore((s) => s.user?.id);
  const [period, setPeriodValue] = useState({ start: "", end: "" });
  const [preset, setPreset] = useState<number>();
  const [asked, setAsked] = useState(false);
  const [filters, setFilters] = useState(NO_FILTER);
  const [tab, setTabValue] = useState<ReportTab>("student_attendance");
  const [detail, setDetail] = useState<ReportDetail>();
  const [page, setPage] = useState(1);

  const checked = reportPeriodSchema.safeParse(period);
  const valid = checked.success;
  const missing = !period.start || !period.end;
  const periodError = valid || (missing && !asked) ? undefined : checked.error.issues[0].message;

  // Waka Kesiswaan ditolak server untuk data guru, jurnal, dan daftar mata pelajaran.
  const tabs = TABS.filter((t) => seesAll || t.id === "student_attendance" || t.id === "school_activity_attendance");
  const fields = TABS.find((t) => t.id === tab)!.filters.filter((key) => seesAll || key !== "subject_id");

  const loadClass = useCallback(
    async (signal: AbortSignal) => ({ value: demo ? { id: 1, name: "XI RPL 1", year: "2026/2027" } : await reportService.myClass(user, signal) }),
    [demo, user],
  );
  const myClass = useData(loadClass, scope === "class");
  const classId = myClass.data?.value?.id;

  // Hanya filter yang terlihat di tab ini yang dikirim, ke ringkasan, tabel, maupun export.
  const query = useMemo<ReportQuery>(() => {
    const visible = scope === "all" ? TABS.find((t) => t.id === tab)!.filters.filter((key) => seesAll || key !== "subject_id") : [];
    return {
      start_date: period.start,
      end_date: period.end,
      ...(scope === "class" && classId ? { class_id: String(classId) } : {}),
      ...Object.fromEntries(visible.filter((key) => filters[key]).map((key) => [key, filters[key]])),
    };
  }, [period, scope, classId, tab, seesAll, filters]);

  const ready = valid && (scope !== "class" || !!classId);
  const kind: ReportTableKind | undefined = scope === "all" ? tab : detail;
  const blocked =
    kind === "student_attendance" && query.subject_id
      ? "Rincian per siswa belum tersedia untuk filter Mapel. Pilih Mapel \"Semua\" untuk melihatnya."
      : kind === "school_activity_attendance" && query.student_id
        ? "Rincian per kegiatan belum tersedia untuk filter Siswa. Pilih Siswa \"Semua\" untuk melihatnya."
        : undefined;

  // Angka jurnal dihitung dari baris tabelnya, supaya keduanya selalu sama saat disaring per guru.
  const fromRows = kind === "teaching_journal";
  const loadSummary = useCallback(
    async (signal: AbortSignal) => (demo ? SAMPLE_SUMMARY : reportService.summary(scope, query, signal, scope === "all" ? tab : undefined)),
    [demo, scope, query, tab],
  );
  const summary = useData(loadSummary, ready && !fromRows);

  const atOnce = demo || (!!kind && LOADED_AT_ONCE.includes(kind));
  const serverPage = atOnce ? 1 : page;
  const loadRows = useCallback(
    async (signal: AbortSignal) => (demo ? sampleRows(kind!) : reportService.rows(kind!, { query, page: serverPage, user, signal })),
    [demo, kind, query, serverPage, user],
  );
  const table = useData(loadRows, ready && !!kind && !blocked);

  const all = table.data?.rows ?? [];
  const offset = (page - 1) * REPORT_PAGE_SIZE;
  const rows = atOnce ? all.slice(offset, offset + REPORT_PAGE_SIZE) : all;
  const total = table.data?.total ?? all.length;
  const counts = fromRows && table.data
    ? { teaching_journal: { total_filled: sum(all, 2), total_required_schedules: sum(all, 3) } }
    : summary.data;

  return {
    scope, seesAll, demo, tabs, tab, fields, filters, period, preset, periodError, valid, missing, query, kind, blocked, detail,
    myClass, summary: { ...summary, data: counts }, fromRows,
    table: { ...table, rows },
    paging: { page, pages: Math.max(1, Math.ceil(total / REPORT_PAGE_SIZE)), total, offset, shown: rows.length, onPage: setPage },
    askPeriod: () => setAsked(true),
    setPeriod: (patch: Partial<typeof period>) => { setPeriodValue((p) => ({ ...p, ...patch })); setPreset(undefined); setPage(1); },
    setPreset: (index: number) => { setPeriodValue(presetPeriod(index)); setPreset(index); setPage(1); },
    setTab: (next: ReportTab) => { setTabValue(next); setPage(1); },
    setFilter: (key: ReportFilterKey, value: string) => {
      setFilters((f) => ({ ...f, [key]: value, ...(key === "class_id" ? { student_id: "" } : {}) }));
      setPage(1);
    },
    toggleDetail: (next: ReportDetail) => { setDetail((now) => (now === next ? undefined : next)); setPage(1); },
  };
}

const sum = (rows: (string | number)[][], column: number) => rows.reduce((total, row) => total + Number(row[column]), 0);

export type Report = ReturnType<typeof useReport>;
