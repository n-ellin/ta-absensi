import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { useToast } from "@/components/ui/Toast";
import { usePaged } from "@/features/master-data/components/common";
import { masterDataService } from "@/features/master-data/services/masterDataService";
import { downloadBlob, getErrorCode, getErrorMessage, todayIso } from "@/features/student-attendance/utils";
import { inAttendanceRange } from "../data/dateRange";
import { ATT_ROWS } from "@/core/dummyData";
import type { AttRow } from "../types";
import type { CorrectionForm } from "../schemas/correctionSchema";
import { teacherAttendanceService as service, type Attendance, type Schedule } from "../services/teacherAttendanceService";
import { toAttRow } from "../utils";
import type { ModalVariant } from "./useCorrectionForm";
import { useDemoMode } from "./useDemoMode";

const STATUS_PARAM: Record<string, string> = { Hadir: "hadir", Pengganti: "guru_pengganti", "Tidak Hadir": "tidak_hadir" };
const ALL = { value: "Semua", label: "Semua" };
const unique = (values: string[]) => Array.from(new Set(values), (value) => ({ value, label: value }));

export function useAdminAttendance() {
  const demo = useDemoMode();
  const [params, setParams] = useSearchParams();
  const fromToday = useLocation().state?.today ? todayIso() : "";
  const toast = useToast((s) => s.show);
  const demoModal = demo ? (params.get("modal") as ModalVariant | null) : null;

  const [phase, setPhase] = useState("loading");
  const [period, setPeriod] = useState(demo ? { start: "2026-12-01", end: "2026-12-08" } : { start: fromToday, end: fromToday });
  const [serverPeriod, setServerPeriod] = useState({ start: "", end: "" });
  // Sesi asli menyimpan ID pada filter guru/kelas; mode demo menyimpan nama.
  const [teacher, setTeacher] = useState("Semua");
  const [cls, setCls] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [selfOnly, setSelfOnly] = useState(false);
  const [rows, setRows] = useState<AttRow[]>(demo ? ATT_ROWS : []);
  const [versions, setVersions] = useState<Record<number, string>>({});
  const [teachers, setTeachers] = useState<{ value: string; label: string; aktif: boolean }[]>([]);
  const [classes, setClasses] = useState<{ value: string; label: string }[]>([]);
  const [tick, setTick] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [drawerId, setDrawerId] = useState<number | null>(demo && params.get("drawer") ? Number(params.get("drawer")) : null);
  const [modal, setModal] = useState<{ id: number; variant: ModalVariant } | null>(
    demoModal && { id: demoModal.startsWith("manual") ? 1 : 4, variant: demoModal },
  );
  const [editing, setEditing] = useState<number | null>(demo && params.get("inline") ? 4 : null);
  const [draft, setDraft] = useState("Sakit, surat menyusul");
  const [savingNote, setSavingNote] = useState(false);
  const [noteStale, setNoteStale] = useState(false);

  const filterParams = useMemo(() => ({
    teacher_id: teacher === "Semua" ? undefined : teacher,
    class_id: cls === "Semua" ? undefined : cls,
  }), [teacher, cls]);
  const statusParam = STATUS_PARAM[status];

  useEffect(() => {
    if (demo) return;
    let active = true;
    setPhase("loading");
    async function load() {
      const records: Attendance[] = [];
      const schedules: Schedule[] = [];
      let from = period.start, to = period.end;
      for (let page = 1; active; page++) {
        const data = await service.list({ ...filterParams, status: statusParam, date_from: from || undefined, date_to: to || undefined, page, limit: 100 });
        records.push(...(data.items ?? []));
        from = data.date_from; to = data.date_to;
        if (page >= data.meta.total_pages) break;
      }
      // Jadwal hanya dibutuhkan untuk menemukan slot "Belum Tercatat".
      for (let page = 1; active && !statusParam; page++) {
        const data = await service.schedules({ ...filterParams, date_from: from, date_to: to, page });
        schedules.push(...(data.items ?? []));
        if (page >= data.meta.total_pages) break;
      }
      if (!active) return;
      const bySlot = new Map(records.map((r) => [r.schedule_id, r]));
      const byId = new Map(schedules.map((slot) => [slot.id, slot]));
      records.forEach((r) => { if (r.schedule) byId.set(r.schedule_id, r.schedule); });
      setRows(Array.from(byId.values())
        .sort((a, b) => b.date.localeCompare(a.date) || a.start_time.localeCompare(b.start_time))
        .map((slot) => toAttRow(slot, bySlot.get(slot.id))));
      setVersions(Object.fromEntries(records.map((r) => [r.id, r.updated_at])));
      setServerPeriod({ start: from, end: to });
      setPhase("default");
    }
    load().catch(() => { if (active) setPhase("error"); });
    return () => { active = false; };
  }, [demo, period.start, period.end, tick, filterParams, statusParam]);

  useEffect(() => {
    if (demo) return;
    let active = true;
    masterDataService.listTeachers().then((items) => {
      if (active) setTeachers(items.map((t) => ({ value: t.id, label: t.nama, aktif: t.aktif })));
    }).catch(() => { if (active) toast("Gagal memuat pilihan guru", "danger"); });
    masterDataService.listClasses().then((items) => {
      if (active) setClasses(items.map((k) => ({ value: k.id, label: k.nama })));
    }).catch(() => { if (active) toast("Gagal memuat pilihan kelas", "danger"); });
    return () => { active = false; };
  }, [demo, toast]);

  const visible = useMemo(() => rows.filter((r) =>
    (!demo || (inAttendanceRange(r.date, period) && (teacher === "Semua" || r.scheduled === teacher) && (cls === "Semua" || r.cls === cls))) &&
    (status === "Semua" || r.status === status) &&
    (!selfOnly || r.selfConfirm),
  ), [rows, period, teacher, cls, status, selfOnly, demo]);

  const listState = demo ? params.get("state") ?? "default" : phase;
  const shown = listState === "empty" ? [] : visible;
  const paging = usePaged(shown, JSON.stringify([period, teacher, cls, status, selfOnly, listState]));
  const modalRow = rows.find((r) => r.id === modal?.id);
  const reload = () => { setNoteStale(false); setEditing(null); setModal(null); setTick((t) => t + 1); };

  const openDetail = async (row: AttRow) => {
    if (demo || row.id < 0) { setDrawerId(row.id); return; }
    try {
      const item = await service.getById(row.id);
      setVersions((previous) => ({ ...previous, [row.id]: item.updated_at }));
      if (item.schedule) {
        const fresh = toAttRow(item.schedule, item);
        setRows((previous) => previous.map((r) => (r.id === row.id ? fresh : r)));
      }
      setDrawerId(row.id);
    } catch { toast("Gagal memuat detail kehadiran", "danger"); }
  };

  const openModal = (row: AttRow) => {
    setDrawerId(null);
    setModal({ id: row.id, variant: row.status === "Belum Tercatat" ? "manual" : "default" });
  };

  const exportExcel = async () => {
    if (!demo && (selfOnly || status === "Belum Tercatat")) { toast("Filter ini belum didukung pada ekspor kehadiran", "danger"); return; }
    if (!shown.length) { toast("Tidak ada data pada rentang ini untuk diekspor. Ubah rentang tanggal atau filter, lalu coba lagi.", "warning"); return; }
    setExporting(true);
    try {
      if (!demo) {
        downloadBlob(await service.exportXlsx({
          date_from: period.start || undefined, date_to: period.end || undefined, ...filterParams, status: statusParam,
        }), "kehadiran-guru.xlsx");
      }
      toast("File tersimpan di Unduhan");
    } catch { toast("Gagal mengunduh rekap kehadiran", "danger"); } finally { setExporting(false); }
  };

  const saveNote = async (id: number) => {
    setSavingNote(true);
    try {
      if (!demo) {
        const saved = await service.updateKeterangan(id, { keterangan: draft, updated_at: versions[id] });
        setVersions((previous) => ({ ...previous, [id]: saved.updated_at }));
      }
      // Tanpa memuat ulang tabel, supaya fokus kembali ke tombol yang membukanya.
      setRows((previous) => previous.map((r) => (r.id === id ? { ...r, note: draft.trim() || "—" } : r)));
      setEditing(null);
      toast("Perubahan keterangan tersimpan");
    } catch (error) {
      if (getErrorCode(error) === "STALE_DATA") setNoteStale(true);
      else toast(getErrorMessage(error, "Gagal menyimpan keterangan"), "danger");
    } finally { setSavingNote(false); }
  };

  const saveCorrection = async ({ status: next, reason, sub }: CorrectionForm) => {
    if (!modalRow) return;
    if (demo) {
      setRows((previous) => previous.map((r) => (r.id === modalRow.id ? { ...r, status: next as AttRow["status"], corrected: true, correctionReason: reason } : r)));
    } else {
      const payload = { status: STATUS_PARAM[next], correction_reason: reason, confirmed_teacher_id: next === "Pengganti" ? Number(sub) : undefined };
      if (modalRow.id < 0) await service.manual({ ...payload, schedule_id: -modalRow.id });
      else await service.correct(modalRow.id, { ...payload, updated_at: versions[modalRow.id] });
      setTick((t) => t + 1);
    }
    setModal(null);
    toast("Kehadiran guru tersimpan");
  };

  return {
    demo, teacher, setTeacher, cls, setCls, status, setStatus, selfOnly, setSelfOnly, setPeriod,
    // Tanpa pilihan pengguna, server memakai bulan berjalan; tampilkan rentang itu.
    period: period.start ? period : serverPeriod,
    teacherOptions: [ALL, ...(demo ? unique(rows.map((r) => r.scheduled)) : teachers)],
    classOptions: [ALL, ...(demo ? unique(rows.map((r) => r.cls)) : classes)],
    listState: listState === "default" && !shown.length ? "empty" : listState,
    paging, exporting, exportExcel, openDetail, openModal, reload, saveCorrection,
    retry: () => (demo ? setParams({}) : setTick((t) => t + 1)),
    note: {
      editing, draft, setDraft, saving: savingNote, stale: noteStale, save: saveNote,
      open: (row: AttRow) => { setDraft(row.note === "—" ? "" : row.note); setEditing(row.id); },
      cancel: () => setEditing(null),
    },
    drawerRow: modal ? undefined : rows.find((r) => r.id === drawerId),
    closeDrawer: () => setDrawerId(null),
    modalRow, modalVariant: modal?.variant ?? "default", closeModal: () => setModal(null),
    substitutes: teachers.filter((t) => t.aktif && t.value !== String(modalRow?.scheduledId)),
  };
}
