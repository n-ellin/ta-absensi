import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import type { AttendanceStatus } from "@/features/student-attendance/interface";
import { ATTENDANCE_STATUS_OPTIONS } from "@/features/student-attendance/utils";
import type { ChecklistRow } from "../../hooks/useActivityChecklist";
import { EntrySource } from "./ActivityBadges";
import { StudentAvatar } from "./StudentAvatar";

export interface ChecklistRowsProps {
  rows: ChecklistRow[];
  disabled: boolean;
  onStatus: (studentId: number, status: AttendanceStatus) => void;
}

function StatusChoice({ row, disabled, onStatus }: { row: ChecklistRow } & Omit<ChecklistRowsProps, "rows">) {
  return (
    <div className="activity-choice" role="radiogroup" aria-label={`Status ${row.student_name}`}>
      {ATTENDANCE_STATUS_OPTIONS.map(({ value, label }) => (
        <label key={value} className={`activity-choice__item activity-choice__item--${value}`}>
          <input
            type="radio"
            className="visually-hidden"
            name={`status-${row.student_id}`}
            value={value}
            checked={row.status === value}
            disabled={disabled}
            onChange={() => onStatus(row.student_id, value)}
          />
          <Check size={14} aria-hidden="true" /> {label}
        </label>
      ))}
    </div>
  );
}

const Source = ({ row }: { row: ChecklistRow }) =>
  row.edited ? <span className="activity-muted">Belum disimpan</span> : <EntrySource source={row.source} outcome={row.leave_request_outcome} filled={row.status !== ""} />;

export function ChecklistTable({ rows, disabled, onStatus, onNote }: ChecklistRowsProps & { onNote: (studentId: number, note: string) => void }) {
  return (
    <div className="activity-card">
      <Table
        className="activity-table activity-checklist"
        data={rows}
        rowKey={(row) => row.student_id}
        emptyText="Tidak ada siswa aktif di kelas ini."
        columns={[
          { key: "no", header: "No", render: (_, index) => index + 1 },
          { key: "siswa", header: "Siswa", render: (row) => (
            <div className={`d-flex align-items-center gap-2${row.conflicted ? " activity-conflict" : ""}`}>
              <StudentAvatar name={row.student_name} />
              <div><div className="fw-medium">{row.student_name}</div><div className="activity-muted">NISN {row.nisn}</div></div>
            </div>
          ) },
          { key: "status", header: "Status kehadiran", render: (row) => <StatusChoice row={row} disabled={disabled} onStatus={onStatus} /> },
          { key: "sumber", header: "Sumber isian", render: (row) => <Source row={row} /> },
          { key: "catatan", header: "Catatan (opsional)", width: 180, render: (row) => (
            <Input
              containerClassName="mb-0"
              aria-label={`Catatan ${row.student_name}`}
              placeholder="Tambah catatan"
              value={row.note}
              error={row.error}
              disabled={disabled}
              onChange={(e) => onNote(row.student_id, e.target.value)}
            />
          ) },
        ]}
      />
    </div>
  );
}

export function ChecklistCards({ rows, disabled, onStatus, onEditNote }: ChecklistRowsProps & { onEditNote: (row: ChecklistRow) => void }) {
  return (
    <ul className="activity-list">
      {rows.map((row) => (
        <li key={row.student_id} className={`activity-list__card${row.conflicted ? " is-conflicted" : ""}`}>
          <div className="d-flex align-items-center gap-2">
            <StudentAvatar name={row.student_name} />
            <div className="me-auto">
              <div className="fw-medium">{row.student_name}</div>
              <div className="activity-muted">NISN {row.nisn}</div>
              {(row.status || row.source) && <Source row={row} />}
              {row.note && <div className="activity-note">Catatan: {row.note}</div>}
              {row.error && <div className="activity-note text-danger" role="alert">{row.error}</div>}
            </div>
            <Button variant="custom" type="button" className="btn btn-outline-secondary activity-icon-btn" aria-label={`Catatan ${row.student_name}`} disabled={disabled} onClick={() => onEditNote(row)}>
              <Pencil size={18} aria-hidden="true" />
            </Button>
          </div>
          <StatusChoice row={row} disabled={disabled} onStatus={onStatus} />
        </li>
      ))}
    </ul>
  );
}
