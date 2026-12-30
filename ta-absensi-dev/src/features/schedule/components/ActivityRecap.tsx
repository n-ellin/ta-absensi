import { Download, Users } from "lucide-react";
import { EditButton } from "@/components/ui/ActionButtons";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { Table } from "@/components/ui/Table";
import { PRD_REVISI } from "@/core/prdRevisi";
import { ReportFilter } from "@/features/reporting/ReportFilter";
import { ATTENDANCE_STATUS_OPTIONS } from "@/features/student-attendance/utils";
import { RECAP_PAGE_SIZE, type useActivityRecap } from "../hooks/useActivityRecap";
import type { ActivityAttendanceRow, CorrectionTarget } from "../interface/activityAttendance";
import { activityTime } from "../utils/activityAttendance";
import { formatShortDate } from "../utils/date";
import { SourceBadge, StatusBadge } from "./activity/ActivityBadges";
import { ActivityCorrectionModal } from "./activity/ActivityCorrectionModal";
import { ActivityRosterDrawer } from "./activity/ActivityRosterDrawer";
import "./activity/activity.css";

const SOURCES = [
  { value: "", label: "Semua" },
  { value: "manual_wali_kelas", label: "Manual Wali Kelas" },
  { value: "auto_from_leave_request", label: "Otomatis dari Izin/Sakit" },
  ...(PRD_REVISI ? [{ value: "auto_from_dispensation", label: "Otomatis dari Dispensasi" }] : []),
  { value: "manual_correction", label: "Dikoreksi Admin/Waka" },
];

const toTarget = (row: ActivityAttendanceRow): CorrectionTarget => ({
  activityId: row.school_activity_id,
  classId: row.class_id,
  attendanceId: row.id,
  updatedAt: row.updated_at,
  studentId: row.student_id,
  studentName: row.student?.name ?? "-",
  activityName: row.school_activity?.name ?? "-",
  date: row.school_activity?.date ?? "",
  time: row.school_activity ? activityTime(row.school_activity) : "-",
  className: row.class?.name ?? "-",
  status: row.status,
  sourceLabel: row.source_label,
  note: row.note,
});

type Recap = ReturnType<typeof useActivityRecap>;

export function RecapExportButton({ recap }: { recap: Recap }) {
  return (
    <Button type="button" className="activity-auto" isLoading={recap.exporting} disabled={!recap.valid} onClick={() => void recap.download()}>
      {!recap.exporting && <Download size={16} aria-hidden="true" />} Export Excel
    </Button>
  );
}

/** Absensi semua kegiatan. `correct` menampilkan kolom koreksi untuk Admin dan Waka Kurikulum. */
export function ActivityRecap({ recap, correct = false }: { recap: Recap; correct?: boolean }) {
  const { data, filters, setFilter, options, activity } = recap;
  const rows = data?.items ?? [];

  return (
    <section className="activity-recap" aria-label="Absensi kegiatan">
      <div className="activity-toolbar">
        <DatePicker
          mode="range"
          className="activity-toolbar__date"
          value={recap.range}
          onChange={recap.setRange}
          error={recap.valid ? undefined : "Rentang tanggal tidak valid"}
        />
        <ReportFilter list="classes" label="Kelas" value={filters.classId} change={(value) => setFilter("classId", value)} />
        <div>
          <Dropdown
            variant="filter"
            filterLabel="Kegiatan"
            value={filters.activityId}
            onChange={(value) => setFilter("activityId", value)}
            options={[
              { value: "", label: "Semua" },
              ...(options.data ?? []).map((a) => ({ value: String(a.id), label: `${a.name}, ${formatShortDate(a.date)}` })),
            ]}
          />
          {options.error && <Button variant="outline" onClick={options.retry}>Muat ulang kegiatan</Button>}
        </div>
        <Dropdown
          variant="filter"
          filterLabel="Status"
          value={filters.status}
          onChange={(value) => setFilter("status", value)}
          options={[{ value: "", label: "Semua" }, ...ATTENDANCE_STATUS_OPTIONS]}
        />
        <Dropdown variant="filter" filterLabel="Sumber" value={filters.source} onChange={(value) => setFilter("source", value)} options={SOURCES} />
      </div>

      {/* Tabel hanya memuat siswa yang sudah diabsen; kegiatan yang masih kosong dibuka dari sini. */}
      {activity && (
        <div className="d-flex flex-wrap align-items-center gap-2" role="group" aria-label={`Daftar peserta ${activity.name}`}>
          <span className="activity-muted">Lihat peserta:</span>
          {activity.classes.map((c) => (
            <Button key={c.id} variant="custom" type="button" className="btn btn-sm btn-outline-secondary bg-white" onClick={() => recap.setRoster({ activityId: activity.id, classId: c.id })}>
              {c.name}
            </Button>
          ))}
        </div>
      )}

      {!recap.valid ? null : recap.error ? (
        <StateBox kind="error" text={recap.error} onRetry={recap.retry} />
      ) : !data ? (
        <StateBox kind="loading" />
      ) : (
        <div className="activity-card">
          <Table
            data={rows}
            rowKey={(row) => row.id}
            className="activity-table"
            emptyText="Belum ada data absensi kegiatan pada filter ini. Ubah rentang tanggal atau filter untuk melihat data lain."
            columns={[
              { key: "tanggal", header: "Tanggal", render: ({ school_activity: a }) => a ? (
                <><div>{formatShortDate(a.date)}</div><div className="activity-muted">{activityTime(a)}</div></>
              ) : "-" },
              { key: "kegiatan", header: "Kegiatan", render: (row) => (
                <>
                  <div className="fw-medium">{row.school_activity?.name ?? "-"}</div>
                  <Button variant="custom" type="button" className="activity-link" onClick={() => recap.setRoster({ activityId: row.school_activity_id, classId: row.class_id })}>
                    <Users size={12} aria-hidden="true" /> Lihat peserta
                  </Button>
                </>
              ) },
              { key: "kelas", header: "Kelas", render: (row) => <span className="text-nowrap">{row.class?.name ?? "-"}</span> },
              { key: "siswa", header: "Siswa", render: (row) => (
                <><div>{row.student?.name ?? "-"}</div><div className="activity-muted">NISN {row.student?.nisn ?? "-"}</div></>
              ) },
              { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
              { key: "sumber", header: "Sumber", render: (row) => <SourceBadge source={row.source} label={row.source_label} /> },
              { key: "catatan", header: "Catatan & alasan", render: (row) => (
                <>
                  <div className="activity-clip" title={row.note ?? undefined}>{row.note || "—"}</div>
                  {row.correction_reason && <div className="activity-clip activity-muted" title={row.correction_reason}>Alasan: {row.correction_reason}</div>}
                </>
              ) },
              ...(correct ? [{ key: "aksi", header: "Aksi", render: (row: ActivityAttendanceRow) => (
                <EditButton
                  size="sm"
                  label="Koreksi"
                  ariaLabel={`Koreksi ${row.student?.name ?? ""}`}
                  title={`Koreksi ${row.student?.name ?? ""}`}
                  onClick={() => recap.setCorrecting(toTarget(row))}
                />
              ) }] : []),
            ]}
          />
          <Pagination
            page={recap.page}
            pages={data.meta.total_pages}
            onPage={recap.setPage}
            total={data.meta.total}
            offset={(recap.page - 1) * RECAP_PAGE_SIZE}
            shown={rows.length}
          />
        </div>
      )}

      {recap.roster && (
        <ActivityRosterDrawer target={recap.roster} onClose={() => recap.setRoster(null)} onCorrect={correct ? (target) => { recap.setRoster(null); recap.setCorrecting(target); } : undefined} />
      )}
      {recap.correcting && (
        <ActivityCorrectionModal target={recap.correcting} onClose={() => recap.setCorrecting(null)} onSaved={recap.reload} />
      )}
    </section>
  );
}
