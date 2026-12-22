import { Checkbox } from "@/components/ui/Checkbox";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/core/store/authStore";
import { teacherAttendanceService as service, type Attendance, type Schedule } from "../services/teacherAttendanceService";
import { masterDataService } from "@/features/master-data/services/masterDataService";
import { isAxiosError } from "axios";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { usePaged } from "@/features/master-data/components/common";
import { DatePicker } from "@/components/ui/DatePicker";
import { inAttendanceRange } from "../data/dateRange";
import { Dropdown } from "@/components/ui/Dropdown";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Lock,
  Pencil,
  Plus,
} from "lucide-react";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { ATT_ROWS, STATUS_OPTIONS, type AttRow } from "../data/dummy";
import { CorrectionModal, DetailDrawer, type ModalVariant } from "../components/AdminDialogs";
import { PageHeader, StatusBadge } from "../components/parts";

type ListState = "default" | "loading" | "empty" | "error";
const STATUS_PARAM: Record<string, string> = { Hadir: "hadir", Pengganti: "guru_pengganti", "Tidak Hadir": "tidak_hadir" };
type ExportState = "" | "preparing" | "empty" | "background" | "saved";

export default function AdminAttendancePage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast((s) => s.show);
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [phase,setPhase] = useState<ListState>("loading");
  const listState = !demo ? phase : (params.get("state") ?? "default") as ListState;
  const [period, setPeriod] = useState({
    start: !demo ? "" : params.get("range") === "invalid" ? "2026-12-08" : "2026-12-01",
    end: !demo ? "" : params.get("range") === "invalid" ? "2026-12-01" : "2026-12-08",
  });
  const [teacher, setTeacher] = useState("Semua");
  const [cls, setCls] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [selfOnly, setSelfOnly] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState<number | null>(params.get("inline") ? 4 : null);
  const [draft, setDraft] = useState("Sakit, surat menyusul");
  const [drawerId, setDrawerId] = useState<number | null>(
    params.get("drawer") ? Number(params.get("drawer")) : null,
  );
  const [modal, setModal] = useState<{ id: number; variant: ModalVariant } | null>(
    params.get("modal")
      ? {
          id:
            params.get("modal") === "manual" || params.get("modal") === "manual-recorded"
              ? 1
              : 4,
          variant: params.get("modal") as ModalVariant,
        }
      : null,
  );
  const [exp, setExp] = useState<ExportState>((params.get("export") as ExportState) ?? "");
  const [rows, setRows] = useState<AttRow[]>(demo ? ATT_ROWS : []);
  const [tick, setTick] = useState(0);

  const invalidRange = Boolean(period.start && period.end && period.start > period.end);
  const [teachers,setTeachers] = useState<{value: string; label: string; aktif: boolean}[]>([]);
  const [classes,setClasses] = useState<{value: string; label: string}[]>([]);
  const [versions,setVersions] = useState<Record<number, Attendance>>({});
  // Sesi asli menyimpan ID pada filter guru/kelas; mode demo menyimpan nama.
  const filterParams = useMemo(() => ({
    teacher_id: teacher === "Semua" ? undefined : teacher,
    class_id: cls === "Semua" ? undefined : cls,
  }), [teacher, cls]);
  const statusParam = STATUS_PARAM[status];
  useEffect(() => {
    if (demo || invalidRange) return;
    let active = true;
    setPhase("loading");
    async function load() {
      const records: Attendance[] = [];
      const schedules: Schedule[] = [];
      let from = period.start, to = period.end;
      for (let page = 1; active; page++) {
        const data = await service.list({...filterParams, status: statusParam, date_from: from || undefined, date_to: to || undefined, page, limit: 100});
        records.push(...(data.items ?? []));
        from = data.date_from; to = data.date_to;
        if (page >= data.meta.total_pages) break;
      }
      // Jadwal hanya dibutuhkan untuk menemukan slot "Belum Tercatat".
      for (let page = 1; active && !statusParam; page++) {
        const data = await service.schedules({...filterParams, date_from: from, date_to: to, page});
        schedules.push(...(data.items ?? []));
        if (page >= data.meta.total_pages) break;
      }
      const bySlot = new Map(records.map(r => [r.schedule_id,r]));
      const byId = new Map(schedules.map(slot => [slot.id,slot]));
      records.forEach(r => { if (r.schedule) byId.set(r.schedule_id,r.schedule); });
      const rows = Array.from(byId.values(), (slot): AttRow => {
        const r = bySlot.get(slot.id);
        return {id: r?.id ?? -slot.id, date: slot.date, time: slot.start_time + " - " + slot.end_time,
          cls: slot.class?.name ?? "-", subject: slot.subject?.name ?? "-", scheduled: slot.teacher?.name ?? "-",
          confirmed: r?.confirmed_teacher?.name ?? "-", status: !r ? "Belum Tercatat" : r.status === "hadir" ? "Hadir" : r.status === "guru_pengganti" ? "Pengganti" : "Tidak Hadir",
          note: r?.keterangan ?? "-", selfConfirm: r?.is_self_confirmed, method: r?.confirmation_method,
          confirmedAt: r?.confirmed_at, qrBy: r?.generated_by?.name};
      });
      if (active) {
        setRows(rows); setNotes({}); setVersions(Object.fromEntries(records.map(r => [r.id,r])));
        setPhase("default");
      }
    }
    load().catch(() => { if (active) setPhase("error"); });
    return () => { active = false; };
  }, [demo, token, period.start, period.end, invalidRange, tick, filterParams, statusParam]);
  useEffect(() => {
    if (demo) return;
    let active = true;
    masterDataService.listTeachers().then(items => {
      if (active) setTeachers(items.map(t => ({value: t.id,label: t.nama,aktif: t.aktif})));
    }).catch(() => { if (active) toast("Gagal memuat pilihan guru", "danger"); });
    masterDataService.listClasses().then(items => {
      if (active) setClasses(items.map(k => ({value: k.id,label: k.nama})));
    }).catch(() => { if (active) toast("Gagal memuat pilihan kelas", "danger"); });
    return () => { active = false; };
  }, [demo,token,toast]);
  const teacherOptions = useMemo(
    () => [{ value: "Semua", label: "Semua" }, ...(demo
      ? Array.from(new Set(rows.map((r) => r.scheduled)), (value) => ({ value, label: value }))
      : teachers)],
    [demo, rows, teachers],
  );
  const classOptions = useMemo(
    () => [{ value: "Semua", label: "Semua" }, ...(demo
      ? Array.from(new Set(rows.map((r) => r.cls)), (value) => ({ value, label: value }))
      : classes)],
    [demo, rows, classes],
  );

  const visible = useMemo(
    () =>
      rows.filter(
        (r) =>
          (demo ? inAttendanceRange(r.date, period) : !invalidRange) &&
          (!demo || teacher === "Semua" || r.scheduled === teacher) &&
          (!demo || cls === "Semua" || r.cls === cls) &&
          (status === "Semua" || r.status === status) &&
          (!selfOnly || r.selfConfirm),
      ),
    [rows, period, teacher, cls, status, selfOnly, demo, invalidRange],
  );
  const shown = listState === "empty" ? [] : visible;
  const pg = usePaged(shown, JSON.stringify([period, teacher, cls, status, selfOnly, listState]));
  const drawerRow = rows.find((r) => r.id === drawerId);
  const modalRow = rows.find((r) => r.id === modal?.id);

  const setState = (s: string) =>
    setParams((p) => {
      p.set("state", s);
      return p;
    });

  async function openDetail(row: AttRow) {
    if (demo || row.id < 0) { setDrawerId(row.id); return; }
    try {
      const item = await service.getById(row.id);
      setVersions(previous => ({...previous, [row.id]:item}));
      setRows(previous => previous.map(r => r.id === row.id ? {
        ...r, status: item.status === "hadir" ? "Hadir" : item.status === "guru_pengganti" ? "Pengganti" : "Tidak Hadir",
        confirmed: item.confirmed_teacher?.name ?? "-", confirmedAt: item.confirmed_at,
        note: item.keterangan ?? "-", selfConfirm: item.is_self_confirmed, method: item.confirmation_method,
        qrBy: item.generated_by?.name,
      } : r));
      setDrawerId(row.id);
    } catch { toast("Gagal memuat detail kehadiran", "danger"); }
  }
  const doExport = async () => {
    if (!demo && (selfOnly || status === "Belum Tercatat")) { toast("Filter ini belum didukung pada ekspor kehadiran", "danger"); return; }
    if (!shown.length) return setExp("empty");
    setExp("preparing");
    if (!demo) {
      try {
        const blob = await service.exportXlsx({date_from: period.start || undefined, date_to: period.end || undefined,
          ...filterParams, status: statusParam});
        const url = URL.createObjectURL(blob), link = document.createElement("a");
        link.href = url; link.download = "kehadiran-guru.xlsx"; link.click(); URL.revokeObjectURL(url); setExp("saved");
      } catch { setExp(""); toast("Gagal mengunduh rekap kehadiran", "danger"); }
      return;
    }
    setTimeout(() => setExp("saved"), 1200);
  };

  const [savingNote, setSavingNote] = useState(false);

  const saveNote = async (id: number) => {
    setSavingNote(true);
    try {
      if (!demo) {
        await service.updateKeterangan(id,{ keterangan: draft, updated_at: versions[id].updated_at });
        setTick(t => t + 1);
      }
      setNotes((n) => ({ ...n, [id]: draft }));
      setEditing(null);
      toast("Perubahan keterangan tersimpan");
    } catch (err) { toast((isAxiosError(err) && err.response?.data?.message) || "Gagal menyimpan keterangan", "danger"); } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="ta-page">
      <PageHeader
        title="Kehadiran Guru"
        subtitle="Pantau dan koreksi kehadiran guru di seluruh kelas"
        actions={
          <Button variant="custom"
            type="button"
            className="ta-btn ta-btn--primary"
            onClick={doExport}
            disabled={exp === "preparing"}
          >
            {exp === "preparing" ? (
              <Loader2 size={15} className="spinner-border spinner-border-sm border-0" />
            ) : (
              <Download size={15} />
            )}
            {exp === "preparing" ? "Menyiapkan file…" : "Export Excel"}
          </Button>
        }
      />

      {exp === "saved" && (
        <Banner variant="success" onClose={() => setExp("")}>
          File tersimpan di Unduhan
        </Banner>
      )}
      {exp === "empty" && (
        <Banner variant="warning" onClose={() => setExp("")}>
          <b>Tidak ada data pada rentang ini untuk diekspor.</b> Ubah rentang tanggal atau filter,
          lalu coba lagi.
        </Banner>
      )}
      {exp === "background" && (
        <Banner variant="info" onClose={() => setExp("")}>
          <b>Sedang memproses export.</b> Anda akan menerima notifikasi begitu selesai.
        </Banner>
      )}

      <div className="ta-filter-card">
        <div className="ta-filter-row">
          <DatePicker
            className="ta-period"
            mode="range"
            value={period}
            onChange={setPeriod}
          />

          <Dropdown
            variant="filter"
            filterLabel="Guru"
            value={teacher}
            onChange={setTeacher}
            options={teacherOptions}
          />

          <Dropdown
            variant="filter"
            filterLabel="Kelas"
            value={cls}
            onChange={setCls}
            options={classOptions}
          />

          <Dropdown
            variant="filter"
            filterLabel="Status"
            value={status}
            onChange={setStatus}
            options={STATUS_OPTIONS.map((value) => ({ value, label: value }))}
          />
        </div>

        {invalidRange && (
          <div className="px-3 pb-2 text-danger small">Rentang tanggal tidak valid</div>
        )}

        <div className="ta-filter-subrow">
          <label className="d-inline-flex align-items-center gap-2 mb-0" style={{ cursor: "pointer" }}>
            <Checkbox
              className="mt-0"
              checked={selfOnly}
              onChange={(e) => setSelfOnly(e.target.checked)}
            />
            <AlertTriangle size={14} style={{ color: "#8a6525" }} />
            <span className="fw-semibold" style={{ color: "#282333" }}>
              Hanya Konfirmasi Mandiri
            </span>
          </label>
          <span className="text-secondary" style={{ fontSize: "0.78125rem" }}>
            Audit baris yang dikonfirmasi sendiri oleh guru lewat kode cadangan
          </span>
        </div>
      </div>

      <div className="ta-card">
        {listState === "loading" ? (
          <div className="p-4">
            <StateBox kind="loading" />
          </div>
        ) : listState === "error" ? (
          <div className="p-4">
            <StateBox
              kind="error"
              text="Gagal memuat data. Periksa koneksi, lalu coba lagi."
              onRetry={() => demo ? setState("default") : setTick(t => t + 1)}
            />
          </div>
        ) : !shown.length ? (
          <div className="p-4">
            <StateBox
              kind="empty"
              text="Belum ada data kehadiran guru pada rentang tanggal ini. Ubah rentang tanggal atau filter untuk melihat data lain."
            />
          </div>
        ) : (
          <>
            <div className="ta-table-wrap">
              <Table className="ta-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Jam</th>
                    <th>Kelas</th>
                    <th>Guru terjadwal</th>
                    <th>Guru terkonfirmasi</th>
                    <th>Status</th>
                    <th>Keterangan</th>
                    <th className="ta-table__aksi">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((r) => (
                    <tr key={r.id}>
                      <td className="text-nowrap">{r.date}</td>
                      <td className="text-nowrap">{r.time}</td>
                      <td className="text-nowrap fw-medium">{r.cls}</td>
                      <td className="text-nowrap">{r.scheduled}</td>
                      <td className="text-nowrap">
                        <span>{r.confirmed}</span>
                        {(r.status === "Pengganti" || r.status === "Guru Pengganti") && (
                          <span className="ta-pill ta-pill--pengganti ms-2">Pengganti</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge status={r.status} selfConfirm={r.selfConfirm} />
                      </td>
                      <td style={{ minWidth: 160 }}>
                        {editing === r.id ? (
                          <div>
                            <Input
                              containerClassName="mb-0"
                              className="form-control form-control-sm"
                              autoFocus
                              value={draft}
                              aria-label="Keterangan"
                              onChange={(e) => setDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") saveNote(r.id);
                                if (e.key === "Escape") setEditing(null);
                              }}
                            />
                            <div className="d-flex align-items-center justify-content-between gap-2 mt-1">
                              <span className="text-secondary" style={{ fontSize: "0.68rem" }}>
                                Enter simpan · Esc batal
                              </span>
                              <span className="d-flex gap-1">
                                <Button variant="custom"
                                  type="button"
                                  className="ta-btn ta-btn--outline ta-btn--sm"
                                  onClick={() => setEditing(null)}
                                >
                                  Batal
                                </Button>
                                <Button variant="custom"
                                  type="button"
                                  className="ta-btn ta-btn--primary ta-btn--sm"
                                  disabled={savingNote}
                                  onClick={() => saveNote(r.id)}
                                >
                                  {savingNote ? "Menyimpan..." : "Simpan"}
                                </Button>
                              </span>
                            </div>
                          </div>
                        ) : (
                          <Button variant="custom"
                            type="button"
                            className="ta-note-btn"
                            title="Tambah keterangan" disabled={!demo && r.id < 0}
                            onClick={() => {
                              setDraft(notes[r.id] ?? (r.note === "-" ? "" : r.note));
                              setEditing(r.id);
                            }}
                          >
                            <span className="text-truncate" style={{ maxWidth: 140 }}>
                              {notes[r.id] ?? r.note}
                            </span>
                            <Pencil size={13} className="text-secondary flex-shrink-0" />
                          </Button>
                        )}
                      </td>
                      <td className="ta-table__aksi">
                        <div className="d-inline-flex align-items-center gap-2">
                          <Button variant="custom"
                            type="button"
                            className="ta-btn ta-btn--outline ta-btn--sm"
                            onClick={() => openDetail(r)}
                          >
                            Detail
                          </Button>
                          <Button variant="custom"
                            type="button"
                            className="ta-btn ta-btn--amber ta-btn--sm"
                            onClick={() =>
                              setModal({
                                id: r.id,
                                variant: r.status === "Belum Tercatat" ? "manual" : "default",
                              })
                            }
                          >
                            {r.status === "Belum Tercatat" ? (
                              <>
                                <Plus size={13} /> Catat Manual
                              </>
                            ) : (
                              <>
                                <Lock size={12} /> Koreksi Status
                              </>
                            )}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            <Pagination
              page={pg.page}
              pages={pg.pages}
              total={shown.length}
              offset={pg.offset}
              shown={pg.slice.length}
              unit="data"
              onPage={pg.setPage}
            />
          </>
        )}
      </div>

      {drawerRow && !modal && (
        <DetailDrawer
          row={drawerRow}
          onClose={() => setDrawerId(null)}
          onCorrect={() => {
            setModal({
              id: drawerRow.id,
              variant: drawerRow.status === "Belum Tercatat" ? "manual" : "default",
            });
            setDrawerId(null);
          }}
        />
      )}

      {modal && modalRow && (
        <CorrectionModal
          key={`${modal.id}-${modal.variant}-${tick}`}
          row={modalRow}
          variant={modal.variant}
          onClose={() => setModal(null)}
          onReload={() => {
            setModal(null);
            setTick((t) => t + 1);
          }}
          teachers={demo ? undefined : teachers.filter(t => t.aktif)}
          onSave={async (st, reason, sub) => {
            if (!demo) {
              const payload = {status: st === "Pengganti" ? "guru_pengganti" : st === "Hadir" ? "hadir" : "tidak_hadir",
                correction_reason: reason, confirmed_teacher_id: st === "Pengganti" ? Number(sub) : undefined};
              try {
                if (modalRow.id < 0) await service.manual({...payload, schedule_id: -modalRow.id});
                else await service.correct(modalRow.id,{...payload, updated_at: versions[modalRow.id].updated_at});
                setTick(t => t + 1); setModal(null); toast("Kehadiran guru tersimpan");
              } catch (err) { toast((isAxiosError(err) && err.response?.data?.message) || "Gagal menyimpan kehadiran", "danger"); }
              return;
            }
            setRows((rs) =>
              rs.map((r) =>
                r.id === modalRow.id
                  ? { ...r, status: st as AttRow["status"], note: reason }
                  : r,
              ),
            );
            setModal(null);
            toast("Kehadiran guru tersimpan");
          }}
        />
      )}
    </div>
  );
}

function Banner({
  variant,
  children,
  onClose,
}: {
  variant: "success" | "warning" | "info";
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className={`alert alert-${variant} py-2 d-flex justify-content-between align-items-center small mb-0`}
      role="status"
    >
      <span>{children}</span>
      <Button variant="custom" type="button" className="btn-close" aria-label="Tutup" onClick={onClose} />
    </div>
  );
}
