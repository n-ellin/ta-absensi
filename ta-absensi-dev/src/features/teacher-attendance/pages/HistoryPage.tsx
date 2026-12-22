import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { usePaged } from "@/features/master-data/components/common";
import { useAuthStore } from "@/core/store/authStore";
import { DatePicker } from "@/components/ui/DatePicker";
import { inAttendanceRange } from "../data/dateRange";
import { Dropdown } from "@/components/ui/Dropdown";
import { Pagination } from "@/components/ui/Pagination";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  TriangleAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { HISTORY_ROWS, type HistoryRow } from "../data/dummy";
import { PageHeader, ScenarioPicker, StatusBadge, useStateParam } from "../components/parts";
import { teacherAttendanceService } from "../services/teacherAttendanceService";

const PAGE_SIZE = 10;
const HIST_STATES = ["default", "loading", "empty", "error"] as const;
const STATUS_FILTER = ["Semua", "Hadir", "Guru Pengganti", "Tidak Hadir"] as const;

export function HistoryPage() {
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const scenario = useStateParam<(typeof HIST_STATES)[number]>("default");
  const toast = useToast();
  const [status, setStatus] = useState<string>("Semua");
  const [period, setPeriod] = useState({
    start: demo ? "2026-12-01" : "",
    end: demo ? "2026-12-08" : "",
  });
  const [dlState, setDlState] = useState<"idle" | "loading" | "empty" | "done">("idle");
  const [apiRows, setApiRows] = useState<HistoryRow[]>([]);
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, total_pages: 1 });

  const [phase, setPhase] = useState<"default" | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const state = demo ? scenario : phase;
  const filterStatus = status === "Semua" ? undefined : status.toLowerCase().replace(/ /g, "_");

  useEffect(() => {
    if (demo || (period.end && period.start > period.end)) return;
    let active = true;
    setPhase("loading");
    async function load() {
      const data = await teacherAttendanceService.list({
        page, limit: PAGE_SIZE, date_from: period.start || undefined,
        date_to: period.end || undefined, status: filterStatus,
      });
      const records = (data.items ?? []).map((item): HistoryRow => {
        const slot = item.schedule;
        return {
          date: slot?.date ?? "-", subject: slot?.subject?.name ?? "-", cls: slot?.class?.name ?? "-",
          time: slot ? slot.start_time + " - " + slot.end_time : "-",
          status: item.status === "hadir" ? "Hadir" : item.status === "guru_pengganti" ? "Guru Pengganti" : "Tidak Hadir",
          role: item.status === "guru_pengganti" ? "Menggantikan " + (item.scheduled_teacher?.name ?? "-") : "Guru terjadwal",
          note: item.keterangan ?? "-", selfConfirm: item.is_self_confirmed,
        };
      });
      if (active) { setApiRows(records); setMeta(data.meta); setPhase("default"); }
    }
    load().catch(() => { if (active) setPhase("error"); });
    return () => { active = false; };
  }, [demo, token, period.start, period.end, filterStatus, page, attempt]);

  const invalidRange = Boolean(period.start && period.end && period.start > period.end);
  const sourceRows = demo ? HISTORY_ROWS : apiRows;
  const rows = !demo ? (invalidRange ? [] : apiRows) : sourceRows.filter(
    (r) => inAttendanceRange(r.date, period) && (status === "Semua" || r.status === status),
  );
  const demoPaging = usePaged(rows, JSON.stringify([period, status, state]));
  const pg = demo ? demoPaging : {
    page, pages: Math.max(1, meta.total_pages), offset: (page - 1) * PAGE_SIZE, slice: rows, setPage,
  };

  const handleDownload = async () => {
    if (invalidRange) return;
    if (rows.length === 0) {
      setDlState("empty");
      return;
    }
    setDlState("loading");
    if (demo) {
      setTimeout(() => {
        setDlState("done");
        toast.show("Rekap kehadiran berhasil diunduh");
      }, 800);
      return;
    }
    try {
      const blob = await teacherAttendanceService.exportXlsx({
        date_from: period.start || undefined,
        date_to: period.end || undefined,
        status: filterStatus,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "rekap-kehadiran-guru.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      setDlState("done");
      toast.show("Rekap kehadiran berhasil diunduh");
    } catch {
      setDlState("idle");
      toast.show("Gagal mengunduh rekap kehadiran", "danger");
    }
  };

  return (
    <div className="ta-page">
      <PageHeader
        title="Riwayat Kehadiran"
        subtitle="Catatan kehadiran mengajar Anda, hanya untuk dilihat"
        actions={
          <Button variant="custom"
            type="button"
            className="ta-btn ta-btn--primary"
            onClick={handleDownload}
            disabled={invalidRange || dlState === "loading"}
          >
            {dlState === "loading" ? (
              <Loader2 size={15} className="spinner-border spinner-border-sm border-0" />
            ) : (
              <Download size={15} />
            )}
            {dlState === "loading" ? "Mengunduh…" : "Unduh Rekap"}
          </Button>
        }
      />

      <div className="ta-tabs">
        <span className="ta-tab is-active">Riwayat Kehadiran</span>
        <Link to="/kehadiran" className="ta-tab">
          Scan Kehadiran
        </Link>
      </div>

      {dlState === "empty" && (
        <Alert variant="warning" className="small mb-0">
          Tidak ada data kehadiran pada rentang tanggal yang dipilih.
        </Alert>
      )}
      {dlState === "done" && (
        <Alert variant="success" className="small mb-0">
          File rekap kehadiran berhasil disiapkan dan diunduh.
        </Alert>
      )}

      <div className="ta-filter-card">
        <div className="ta-filter-row">
          <DatePicker
            className="ta-period"
            mode="range"
            value={period}
            onChange={(value) => { setPeriod(value); setPage(1); }}
          />

          <Dropdown
            variant="filter"
            filterLabel="Status"
            value={status}
            onChange={(value) => { setStatus(value); setPage(1); }}
            options={STATUS_FILTER.map((value) => ({ value, label: value }))}
          />
        </div>
        {invalidRange && (
          <div className="px-3 pb-3">
            <Alert variant="danger" icon={<TriangleAlert size={16} />} className="small mb-0">
              Rentang tanggal tidak valid. Tanggal selesai tidak boleh lebih awal dari tanggal mulai.
            </Alert>
          </div>
        )}
      </div>

      <div className="ta-card">
        {state === "loading" ? (
          <div className="p-4">
            <StateBox kind="loading" />
          </div>
        ) : state === "error" ? (
          <div className="p-4">
            <StateBox kind="error" text="Gagal memuat riwayat kehadiran." onRetry={() => setAttempt(n => n + 1)} />
          </div>
        ) : state === "empty" || rows.length === 0 ? (
          <div className="p-4">
            <StateBox kind="empty" text="Belum ada catatan kehadiran pada periode ini." />
          </div>
        ) : (
          <>
            <div className="ta-table-wrap d-none d-md-block">
              <Table className="ta-table">
                <thead>
                  <tr>
                    <th>Tanggal</th>
                    <th>Jam</th>
                    <th>Kelas</th>
                    <th>Mata pelajaran</th>
                    <th>Peran mengajar</th>
                    <th>Status</th>
                    <th>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {pg.slice.map((r, i) => (
                    <tr key={i}>
                      <td className="text-nowrap">{r.date}</td>
                      <td className="text-nowrap">{r.time}</td>
                      <td className="fw-medium text-nowrap">{r.cls}</td>
                      <td>{r.subject}</td>
                      <td>{r.role}</td>
                      <td>
                        <StatusBadge status={r.status} selfConfirm={r.selfConfirm} />
                      </td>
                      <td className="text-secondary">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>

            <div className="d-md-none d-flex flex-column gap-2 p-3">
              {pg.slice.map((r, i) => (
                <div key={i} className="border rounded-3 p-3 small">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <span className="fw-semibold">
                      {r.subject} · {r.cls}
                    </span>
                    <StatusBadge status={r.status} selfConfirm={r.selfConfirm} />
                  </div>
                  <div className="text-secondary">
                    {r.date} · {r.time}
                  </div>
                  <div className="mt-1">{r.role}</div>
                  {r.note !== "-" && <div className="text-secondary mt-1">Ket: {r.note}</div>}
                </div>
              ))}
            </div>

            <Pagination
              page={pg.page}
              pages={pg.pages}
              total={demo ? rows.length : meta.total}
              offset={pg.offset}
              shown={pg.slice.length}
              unit="data"
              onPage={pg.setPage}
            />
          </>
        )}
      </div>

      <ScenarioPicker options={HIST_STATES} current={state} />
    </div>
  );
}
