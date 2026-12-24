import { AlertTriangle, CheckCircle2, Clock, LoaderCircle, X, XCircle } from "lucide-react";
import { createPortal } from "react-dom";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { jobScope, type ExportHistoryState } from "../hooks/useReportExport";
import type { ExportJob } from "../reportData";
import { formatJournalDate } from "../utils/journal";

const STATUS = {
  pending: { icon: Clock, label: "Menunggu antrean", badge: "missed" },
  processing: { icon: LoaderCircle, label: "Sedang diproses", badge: "sub" },
  completed: { icon: CheckCircle2, label: "Siap diunduh", badge: "filled" },
  expired: { icon: AlertTriangle, label: "Kedaluwarsa", badge: "pending" },
  failed: { icon: XCircle, label: "Gagal", badge: "failed" },
};
const TITLE = { all: "Rekap Terpadu", self: "Rekap", class: "Rekap Kelas" };
const requested = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const showModal = (dialog: HTMLDialogElement | null) => { if (dialog && !dialog.open) dialog.showModal(); };

function JobCard({ job, sheets, history }: { job: ExportJob; sheets: number; history: ExportHistoryState }) {
  const status = job.is_expired ? "expired" : job.status;
  const { icon: Icon, label, badge } = STATUS[status];
  const { start_date, end_date } = job.filters ?? {};
  return (
    <li className="journal-drawer-card">
      <strong>{TITLE[jobScope(job)]} ({sheets} Sheet)</strong>
      {start_date && end_date && <span>{formatJournalDate(start_date)} – {formatJournalDate(end_date)}</span>}
      <span className="journal-drawer-date">
        Diminta {requested.format(new Date(job.created_at))}
        {status === "completed" && !!job.hours_left && ` · Berlaku ${job.hours_left} jam lagi`}
      </span>
      <div className="d-flex flex-wrap gap-2">
        <span className={`journal-badge journal-badge--${badge}`} role="status"><Icon size={13} aria-hidden="true" /> {label}</span>
        {job.platform_scope === "web_only" && history.onPhone && <span className="journal-badge journal-badge--sub"><AlertTriangle size={13} aria-hidden="true" /> Khusus Web/Desktop</span>}
      </div>
      {status === "failed" && <p className="report-job-error">Export gagal diproses{job.error_message ? `: ${job.error_message}` : ""}. Silakan coba lagi</p>}
      {status === "completed" && <Button type="button" disabled={history.busy} onClick={() => void history.download(job)}>Unduh</Button>}
      {(status === "pending" || status === "processing") && <Button type="button" disabled>Menunggu...</Button>}
      {(status === "expired" || status === "failed") && <Button type="button" variant="outline" disabled={history.busy} onClick={() => void history.again(job)}>Export Ulang</Button>}
    </li>
  );
}

/** Riwayat Export: panel samping di desktop, lembar bawah di HP. */
export function ExportHistory({ history, seesAll }: { history: ExportHistoryState; seesAll: boolean }) {
  if (!history.open) return null;
  const { jobs, notice } = history;
  const retry = notice?.retry;
  return createPortal(
    <dialog
      ref={showModal}
      className="report-history"
      aria-labelledby="riwayat-export"
      onClose={history.close}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
    >
      <div className="report-history__panel">
        <div className="report-history__head">
          <div>
            <h2 id="riwayat-export">Riwayat Export</h2>
            <p>File hasil export tersimpan selama 24 jam sejak selesai diproses</p>
          </div>
          <Button variant="custom" type="button" className="report-history__close" aria-label="Tutup riwayat export" onClick={history.close}><X size={20} /></Button>
        </div>
        {notice && (
          <Alert variant={notice.variant} action={retry && { label: "Export Ulang", disabled: history.busy, onClick: () => void history.again(retry) }}>{notice.text}</Alert>
        )}
        {jobs?.length ? (
          <ul>{jobs.map((job) => <JobCard key={job.id} job={job} history={history} sheets={jobScope(job) === "all" && seesAll ? 4 : 2} />)}</ul>
        ) : history.failed ? (
          <StateBox kind="error" text="Riwayat export gagal dimuat." onRetry={() => void history.refresh()} />
        ) : !jobs ? <StateBox kind="loading" /> : <StateBox kind="empty" text="Belum ada riwayat export" />}
      </div>
    </dialog>,
    document.body,
  );
}
