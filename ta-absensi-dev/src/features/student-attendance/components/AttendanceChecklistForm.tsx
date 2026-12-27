import { Button } from "@/components/ui/Button";
import type { AttendanceStatus, AttendanceFormStudentItem } from '../interface';
import { AttendanceStatusChips } from './AttendanceStatusChips';
import { pendingLabel, STATUS_LABEL } from '../utils';

export type FormRow = AttendanceFormStudentItem & { selectedStatus: AttendanceStatus | '' };

type Props = {
  rows: FormRow[];
  onChange: (studentId: number, status: AttendanceStatus) => void;
  onSelectAllPresent: () => void;
  disabled?: boolean;
  /** Sudah tercatat: hanya siswa yang punya catatan yang bisa diubah. */
  recorded?: boolean;
};

function autoLabel(row: FormRow) {
  if (row.source === 'auto_from_dispensation') return 'Otomatis dari dispensasi disetujui';
  if (!row.is_locked_by_leave_request && row.source !== 'auto_from_leave_request') return null;
  if (row.leave_request_status === 'ditolak') return 'Otomatis dari pengajuan ditolak';
  if (row.leave_request_status === 'disetujui') return 'Otomatis dari pengajuan disetujui';
  if (row.status === 'alpha') return 'Otomatis dari pengajuan ditolak';
  if (row.status === 'izin' || row.status === 'sakit') return 'Otomatis dari pengajuan disetujui';
  return null;
}

export function AttendanceChecklistForm({ rows, onChange, onSelectAllPresent, disabled, recorded }: Props) {
  return (
    <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
      <div className="card-body p-3 p-md-4">
        {!recorded && (
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <Button variant="custom" type="button" className="btn btn-outline-secondary" style={{ minHeight: 40 }} onClick={onSelectAllPresent} disabled={disabled}>
              Pilih Semua Hadir
            </Button>
            <span className="small text-secondary">Hanya mengisi siswa yang statusnya masih kosong. Siswa dengan pengajuan menunggu atau surat pulang dipilih sendiri.</span>
          </div>
        )}

        <div className="d-grid gap-2">
          {rows.map((row, index) => {
            const label = autoLabel(row);
            const pending = pendingLabel(row);
            const missing = !row.selectedStatus;
            return (
              <div
                key={row.student_id}
                className={`border rounded-3 p-3 ${missing ? 'border-danger' : ''}`}
                style={{
                  borderColor: missing ? undefined : 'var(--color-border-light)',
                  backgroundColor: 'var(--color-bg-card)',
                }}
              >
                <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-2">
                  <div className="d-flex align-items-center gap-3">
                    <span className="small text-secondary text-end" style={{ width: 20 }}>{index + 1}</span>
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center fw-semibold flex-shrink-0"
                      style={{
                        width: 38,
                        height: 38,
                        backgroundColor: 'var(--color-surface-muted)',
                        color: 'var(--color-brand-primary)',
                        fontSize: '0.875rem',
                      }}
                    >
                      {row.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="fw-medium" style={{ color: 'var(--color-brand-primary)' }}>{row.name}</div>
                      <div className="small" style={{ color: 'var(--color-text-subtle)' }}>NISN: {row.nisn || '-'}</div>
                      {pending && <div className="small mt-1" style={{ color: 'var(--color-info-strong)' }}>{pending}</div>}
                      {label && (
                        <div className="small mt-1" style={{ color: 'var(--color-info-strong)' }}>
                          {label}{row.selectedStatus ? ` (${STATUS_LABEL[row.selectedStatus]})` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <AttendanceStatusChips
                      value={row.selectedStatus}
                      onChange={(status) => onChange(row.student_id, status)}
                      disabled={disabled || (recorded && !row.attendance_id)}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {rows.length === 0 && (
          <div className="text-center py-4 small" style={{ color: 'var(--color-text-subtle)' }}>Tidak ada siswa aktif pada kelas ini.</div>
        )}
      </div>
    </div>
  );
}

