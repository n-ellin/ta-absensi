import { ArrowLeft, Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { FilterChips, FilterSheet } from "@/components/ui/FilterSheet";
import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { Table } from "@/components/ui/Table";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useActivityHistory, type HistoryView } from "../../hooks/useActivityHistory";
import { useActivityRecap } from "../../hooks/useActivityRecap";
import type { MyActivity } from "../../interface/activityAttendance";
import { activityTime, checklistPath } from "../../utils/activityAttendance";
import { formatShortDate } from "../../utils/date";
import { ActivityRecap, RecapExportButton } from "../ActivityRecap";
import { ActivityProgress } from "./ActivityBadges";
import { ActivityExport } from "./ActivityExport";
import "./activity.css";

const VIEWS = [
  { value: "kegiatan", label: "Per kegiatan" },
  { value: "siswa", label: "Per siswa" },
];

const INVALID_RANGE = "Rentang tanggal tidak valid";

const toOptions = (names: string[]) => [{ value: "", label: "Semua" }, ...names.map((name) => ({ value: name, label: name }))];

const Progress = ({ row }: { row: MyActivity }) => (
  <div className={`activity-history__progress${row.progress_status === "selesai" ? " is-done" : ""}`}>
    <span>{row.filled_count}/{row.total_students} terisi</span>
    <ActivityProgress filled={row.filled_count} total={row.total_students} />
  </div>
);

const EditLink = ({ row }: { row: MyActivity }) => (
  <Link to={checklistPath(row.school_activity_id, row.class_id)} className="btn btn-outline-secondary activity-small-btn" aria-label={`Lihat / Ubah ${row.name}, ${formatShortDate(row.date)}`}>
    <Pencil size={16} aria-hidden="true" /> Lihat / Ubah
  </Link>
);

export function ActivityHistory() {
  const history = useActivityHistory();
  const siswa = history.view === "siswa";
  const recap = useActivityRecap(siswa);
  const phone = useMediaQuery("(max-width: 767.98px)");
  const { rows, sheet } = history;
  const empty = "Belum ada riwayat kegiatan untuk kelas ini. Ubah rentang tanggal untuk melihat kegiatan lain.";

  return (
    <div className="activity-page">
      <Link to="/kegiatan-sekolah" className="btn btn-outline-secondary activity-small-btn activity-back">
        <ArrowLeft size={18} aria-hidden="true" /> Kembali ke Kegiatan Sekolah
      </Link>
      <div className="activity-history__head">
        <div>
          <h1 className="page-header__title">Riwayat Kegiatan Kelas{!phone && history.className && ` — ${history.className}`}</h1>
          <p className="page-header__subtitle">
            {phone ? `${history.className ? `${history.className} · ` : ""}ubah kapan saja` : "Ubah absensi kegiatan kapan saja, tanpa batas waktu"}
          </p>
        </div>
        <div className="activity-history__actions">
          {phone && !siswa && (
            <FilterSheet title="Filter riwayat" description="Pilih rentang tanggal dan kegiatan" onOpen={sheet.open} onReset={sheet.reset} onApply={sheet.apply} applyDisabled={!sheet.valid}>
              <div className="ui-field">
                <label className="ui-field__label" htmlFor="riwayat-kegiatan-rentang">Rentang tanggal</label>
                <DatePicker id="riwayat-kegiatan-rentang" mode="range" value={sheet.draft.range} onChange={sheet.setRange} error={sheet.valid ? undefined : INVALID_RANGE} />
              </div>
              <Dropdown label="Kegiatan" value={sheet.draft.name} onChange={sheet.setName} options={toOptions(history.names)} />
            </FilterSheet>
          )}
          {siswa ? <RecapExportButton recap={recap} /> : <ActivityExport />}
        </div>
      </div>

      <FilterChips label="Tampilan" value={history.view} options={VIEWS} onChange={(value) => history.setView(value as HistoryView)} />

      {siswa ? <ActivityRecap recap={recap} /> : (
        <>
          {!phone && (
            <div className="activity-toolbar">
              <DatePicker mode="range" className="activity-toolbar__date" value={history.range} onChange={history.setRange} error={history.valid ? undefined : INVALID_RANGE} />
              <Dropdown variant="filter" filterLabel="Kegiatan" value={history.name} onChange={history.setName} options={toOptions(history.names)} />
            </div>
          )}

          {!history.valid ? null : history.error ? (
            <StateBox kind="error" text={history.error} onRetry={history.retry} />
          ) : history.loading ? (
            <StateBox kind="loading" />
          ) : phone ? (
            rows.length === 0 ? <StateBox kind="empty" text={empty} /> : (
              <ul className="activity-list">
                {rows.map((row) => (
                  <li key={`${row.school_activity_id}/${row.class_id}`} className="activity-list__card">
                    <div className="d-flex justify-content-between gap-2"><strong>{row.name}</strong><span className="activity-muted text-nowrap">{formatShortDate(row.date)}</span></div>
                    <div className="activity-muted">{activityTime(row)} · {row.class_name}</div>
                    <Progress row={row} />
                    <EditLink row={row} />
                  </li>
                ))}
              </ul>
            )
          ) : (
            <div className="activity-card">
              <Table
                className="activity-table"
                data={rows}
                rowKey={(row) => `${row.school_activity_id}/${row.class_id}`}
                emptyText={empty}
                columns={[
                  { key: "tanggal", header: "Tanggal", render: (row) => formatShortDate(row.date) },
                  { key: "kegiatan", header: "Kegiatan", render: (row) => <span className="fw-medium">{row.name}</span> },
                  { key: "waktu", header: "Waktu", render: (row) => activityTime(row) },
                  { key: "progres", header: "Progres pengisian", render: (row) => <Progress row={row} /> },
                  { key: "aksi", header: "Aksi", width: 156, render: (row) => <EditLink row={row} /> },
                ]}
              />
              <Pagination page={history.page} pages={history.pages} onPage={history.setPage} total={history.total} offset={history.offset} shown={rows.length} />
            </div>
          )}
          {phone && rows.length > 0 && (
            <Pagination page={history.page} pages={history.pages} onPage={history.setPage} total={history.total} offset={history.offset} shown={rows.length} />
          )}
        </>
      )}
    </div>
  );
}
