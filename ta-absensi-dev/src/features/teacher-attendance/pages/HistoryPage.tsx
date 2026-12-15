import { useState } from "react";
import { Link } from "react-router-dom";
import { Download, ScanLine, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { HISTORY_ROWS } from "../data/dummy";
import { PageHeader, ScenarioPicker, StatusBadge, useStateParam } from "../components/parts";

const HIST_STATES = ["default", "loading", "empty", "error"] as const;
const STATUS_FILTER = ["Semua", "Hadir", "Guru Pengganti", "Tidak Hadir"] as const;

export function HistoryPage() {
  const state = useStateParam<(typeof HIST_STATES)[number]>("default");
  const toast = useToast();
  const [tab, setTab] = useState<"riwayat" | "unduh">("riwayat");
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
    <>
      <PageHeader
        title="Riwayat Kehadiran"
        subtitle="Catatan kehadiran mengajar Anda, hanya untuk dilihat"
        actions={
          <Link to="/kehadiran-guru/scan" className="btn btn-dark btn-sm d-inline-flex align-items-center gap-1">
            <ScanLine size={15} /> Scan Kehadiran
          </Link>
        }
      />

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button type="button" className={`nav-link ${tab === "riwayat" ? "active fw-semibold" : "text-secondary"}`} onClick={() => setTab("riwayat")}>
            Riwayat Kehadiran
          </button>
        </li>
        <li className="nav-item">
          <button type="button" className={`nav-link ${tab === "unduh" ? "active fw-semibold" : "text-secondary"}`} onClick={() => setTab("unduh")}>
            Unduh Rekap
          </button>
        </li>
      </ul>

      <div className="bg-white border rounded-3 p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row flex-wrap gap-2 mb-3">
          <input type="date" className="form-control form-control-sm w-auto" aria-label="Tanggal mulai" value={from} onChange={(e) => setFrom(e.target.value)} />
          <input type="date" className="form-control form-control-sm w-auto" aria-label="Tanggal selesai" value={to} onChange={(e) => setTo(e.target.value)} />
          <select className="form-select form-select-sm w-auto" aria-label="Filter status" value={status} onChange={(e) => setStatus(e.target.value)}>
            {STATUS_FILTER.map((s) => <option key={s} value={s}>Status : {s}</option>)}
          </select>
        </div>

        {invalidRange && (
          <Alert variant="danger" icon={<TriangleAlert size={16} />} className="small">
            Rentang tanggal tidak valid. Tanggal selesai tidak boleh lebih awal dari tanggal mulai.
          </Alert>
        )}

        {tab === "unduh" ? (
          <div style={{ maxWidth: 460 }}>
            <p className="small text-secondary mb-3">
              Unduh rekap kehadiran mengajar Anda sesuai rentang tanggal dan filter status di atas (format PDF / Excel).
            </p>
            {dlState === "empty" && (
              <Alert variant="warning" className="small">Tidak ada data kehadiran pada rentang tanggal yang dipilih.</Alert>
            )}
            {dlState === "done" && (
              <Alert variant="success" className="small">File rekap kehadiran berhasil disiapkan dan diunduh.</Alert>
            )}
            <div style={{ maxWidth: 220 }}>
              <Button onClick={handleDownload} isLoading={dlState === "loading"} disabled={invalidRange}>
                <Download size={15} /> {dlState === "loading" ? "Menyiapkan..." : "Unduh Rekap"}
              </Button>
            </div>
          </div>
        ) : state === "loading" ? (
          <StateBox kind="loading" />
        ) : state === "error" ? (
          <StateBox kind="error" text="Gagal memuat riwayat kehadiran." />
        ) : state === "empty" || rows.length === 0 ? (
          <StateBox kind="empty" text="Belum ada catatan kehadiran pada periode ini." />
        ) : (
          <>
            <div className="table-responsive d-none d-md-block">
              <table className="table align-middle mb-0">
                <thead>
                  <tr className="small text-secondary text-uppercase">
                    <th>Tanggal</th><th>Jam</th><th>Kelas</th><th>Mata pelajaran</th><th>Peran mengajar</th><th>Status</th><th>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="small">
                      <td>{r.date}</td>
                      <td>{r.time}</td>
                      <td className="fw-medium">{r.cls}</td>
                      <td>{r.subject}</td>
                      <td>
                        {r.role}
                        {r.selfConfirm && <span className="badge text-bg-light border ms-1">Konfirmasi mandiri</span>}
                      </td>
                      <td><StatusBadge status={r.status} /></td>
                      <td className="text-secondary">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-md-none d-flex flex-column gap-2">
              {rows.map((r, i) => (
                <div key={i} className="border rounded-3 p-3 small">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <span className="fw-semibold">{r.subject} · {r.cls}</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="text-secondary">{r.date} · {r.time}</div>
                  <div className="mt-1">{r.role}</div>
                  {r.note !== "—" && <div className="text-secondary mt-1">Ket: {r.note}</div>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <ScenarioPicker options={HIST_STATES} current={state} />
    </>
  );
}
