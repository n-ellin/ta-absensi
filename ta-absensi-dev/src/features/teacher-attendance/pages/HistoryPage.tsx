import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  TriangleAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { HISTORY_ROWS } from "../data/dummy";
import { PageHeader, ScenarioPicker, StatusBadge, useStateParam } from "../components/parts";

const HIST_STATES = ["default", "loading", "empty", "error"] as const;
const STATUS_FILTER = ["Semua", "Hadir", "Guru Pengganti", "Tidak Hadir"] as const;

export function HistoryPage() {
  const state = useStateParam<(typeof HIST_STATES)[number]>("default");
  const toast = useToast();
  const [status, setStatus] = useState<string>("Semua");
  const [from, setFrom] = useState("2026-12-01");
  const [to, setTo] = useState("2026-12-08");
  const [dlState, setDlState] = useState<"idle" | "loading" | "empty" | "done">("idle");

  const invalidRange = Boolean(from && to && to < from);
  const rows = HISTORY_ROWS.filter((r) => status === "Semua" || r.status === status);

  const handleDownload = () => {
    if (invalidRange) return;
    if (rows.length === 0) {
      setDlState("empty");
      return;
    }
    setDlState("loading");
    setTimeout(() => {
      setDlState("done");
      toast.show("Rekap kehadiran berhasil diunduh");
    }, 800);
  };

  return (
    <div className="ta-page">
      <PageHeader
        title="Riwayat Kehadiran"
        subtitle="Catatan kehadiran mengajar Anda, hanya untuk dilihat"
        actions={
          <button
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
          </button>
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
          <div className={`ta-date-pill${invalidRange ? " is-invalid" : ""}`}>
            <Calendar size={15} className="text-secondary flex-shrink-0" />
            <input
              type="date"
              aria-label="Tanggal mulai"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
            <span className="text-secondary">-</span>
            <input
              type="date"
              aria-label="Tanggal selesai"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div className="ta-select-pill">
            <span className="ta-select-pill__label">Status :</span>
            <span className="ta-select-pill__val">{status}</span>
            <ChevronDown size={15} className="ta-select-pill__chev" />
            <select
              className="ta-select-pill__native"
              aria-label="Filter status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_FILTER.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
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
            <StateBox kind="error" text="Gagal memuat riwayat kehadiran." />
          </div>
        ) : state === "empty" || rows.length === 0 ? (
          <div className="p-4">
            <StateBox kind="empty" text="Belum ada catatan kehadiran pada periode ini." />
          </div>
        ) : (
          <>
            <div className="ta-table-wrap d-none d-md-block">
              <table className="ta-table">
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
                  {rows.map((r, i) => (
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
              </table>
            </div>

            <div className="d-md-none d-flex flex-column gap-2 p-3">
              {rows.map((r, i) => (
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

            <div className="ta-pagination">
              <span className="small text-secondary">
                Menampilkan 1 sampai {rows.length} dari {rows.length} data
              </span>
              <div className="d-flex align-items-center gap-1">
                <button type="button" className="ta-btn ta-btn--outline ta-btn--sm" disabled>
                  <ChevronLeft size={13} /> Sebelumnya
                </button>
                <button type="button" className="ta-btn ta-btn--primary ta-btn--sm">
                  1
                </button>
                <button type="button" className="ta-btn ta-btn--outline ta-btn--sm" disabled>
                  Berikutnya <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ScenarioPicker options={HIST_STATES} current={state} />
    </div>
  );
}
