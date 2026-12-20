import type { AttendanceStatus, AttendanceFormStudentItem } from '../interface';
import { AttendanceStatusChips } from './AttendanceStatusChips';
import { STATUS_LABEL } from '../utils';

export type FormRow = AttendanceFormStudentItem & { selectedStatus: AttendanceStatus | '' };

type Props = {
  rows: FormRow[];
  onChange: (studentId: number, status: AttendanceStatus) => void;
  onSelectAllPresent: () => void;
  disabled?: boolean;
};

function autoLabel(row: FormRow) {
  if (!row.is_locked_by_leave_request && row.source !== 'auto_from_leave_request') return null;
  if (row.leave_request_status === 'ditolak') return 'Otomatis dari pengajuan ditolak';
  if (row.leave_request_status === 'disetujui') return 'Otomatis dari pengajuan disetujui';
  if (row.status === 'alpha') return 'Otomatis dari pengajuan ditolak';
  if (row.status === 'izin' || row.status === 'sakit') return 'Otomatis dari pengajuan disetujui';
  return null;
}

export function AttendanceChecklistForm({ rows, onChange, onSelectAllPresent, disabled }: Props) {
  return (
    <div className="card border-0 shadow-sm rounded-4">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <h2 className="h6 fw-bold mb-1">Daftar Siswa</h2>
            <p className="text-secondary small mb-0">Pilih status untuk setiap siswa. Tombol "Pilih Semua Hadir" hanya mengisi siswa yang masih kosong.</p>
          </div>
          <button type="button" className="btn btn-outline-secondary" style={{ minHeight: 44 }} onClick={onSelectAllPresent} disabled={disabled}>
            Pilih Semua Hadir
          </button>
        </div>

        <div className="d-grid gap-3">
          {rows.map((row) => {
            const label = autoLabel(row);
            const missing = !row.selectedStatus;
            return (
              <div key={row.student_id} className={`border rounded-4 p-3 ${missing ? 'border-danger' : ''}`} style={{ borderColor: missing ? undefined : 'var(--color-border)' }}>
                <div className="d-flex flex-column flex-lg-row justify-content-between gap-2">
                  <div className="d-flex align-items-start gap-3">
                    <div className="rounded-circle bg-light d-flex align-items-center justify-content-center fw-semibold text-secondary flex-shrink-0" style={{ width: 40, height: 40 }}>
                      {row.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="fw-semibold">{row.name}</div>
                      <div className="text-secondary small">NISN: {row.nisn || '-'}</div>
                      {label && (
                        <div className="small mt-1" style={{ color: 'var(--color-info)' }}>
                          {label}{row.selectedStatus ? ` (${STATUS_LABEL[row.selectedStatus]})` : ''}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <AttendanceStatusChips
                      value={row.selectedStatus}
                      onChange={(status) => onChange(row.student_id, status)}
                      disabled={disabled}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {rows.length === 0 && (
          <div className="text-center text-secondary py-4">Tidak ada siswa aktif pada kelas ini.</div>
        )}
      </div>
    </div>
  );
}

