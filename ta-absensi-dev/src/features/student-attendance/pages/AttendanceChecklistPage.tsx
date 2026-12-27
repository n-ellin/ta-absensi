import { Button } from "@/components/ui/Button";
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { StateBox } from '@/components/ui/StateBox';
import { useAttendanceForm } from '../hooks/useAttendanceForm';
import { AttendanceChecklistForm } from '../components/AttendanceChecklistForm';
import { ChecklistBlocked } from '../components/ChecklistBlocked';
import { ATTENDANCE_STATUS_OPTIONS, CHECKLIST_BLOCKED_CODES, formatDateId, formatTime } from '../utils';

export default function AttendanceChecklistPage() {
  const { scheduleId: scheduleIdParam } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const scheduleId = Number(scheduleIdParam);
  const mode = (search.get('mode') === 'fallback' ? 'fallback' : 'guru') as 'guru' | 'fallback';
  const { data, rows, loading, submitting, error, errorCode, success, summary, recorded, canEdit, changedCount, setStatus, selectAllPresent, submit, reload } = useAttendanceForm(scheduleId, mode);

  const blockedCode = !loading && errorCode && CHECKLIST_BLOCKED_CODES.includes(errorCode) ? errorCode : null;
  const schedule = data?.schedule;
  const locked = submitting || !(recorded ? canEdit : data?.can_submit);
  const counts = ATTENDANCE_STATUS_OPTIONS.filter((o) => summary[o.value] > 0).map((o) => `${summary[o.value]} ${o.label}`).join(' · ');

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div>
        <Button variant="custom" type="button" className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-2" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Kembali
        </Button>
      </div>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">
            {mode === 'fallback' ? 'Absen Sekarang' : 'Absensi'}
            {schedule && ` — ${[schedule.class?.name ?? `Kelas ${schedule.class_id}`, schedule.subject?.name, `${formatTime(schedule.start_time)}-${formatTime(schedule.end_time)}`].filter(Boolean).join(', ')}`}
          </h1>
          {schedule && <p className="page-header__subtitle">{formatDateId(schedule.date)}</p>}
        </div>
      </div>

      {loading && <StateBox kind="loading" />}
      {blockedCode && <ChecklistBlocked code={blockedCode} mode={mode} message={error ?? ''} />}
      {!loading && !blockedCode && !data && <StateBox kind="error" text={error ?? undefined} onRetry={() => void reload()} />}

      {!loading && !blockedCode && data && (
        <>
          {mode === 'fallback' && (
            <Alert variant="warning">Mode Fallback — Diisi oleh Wali Kelas karena guru mapel tidak hadir dan tidak ada guru pengganti.</Alert>
          )}
          {mode === 'guru' && data.teacher_attendance && (
            <Alert variant="success">Kehadiran Anda terkonfirmasi {data.teacher_attendance.status === 'guru_pengganti' ? 'sebagai Guru Pengganti' : 'Hadir'}</Alert>
          )}
          {recorded && !success && (
            <Alert variant="info">
              {canEdit
                ? 'Absensi untuk jadwal ini sudah tercatat. Ubah status siswa di bawah, lalu simpan perubahannya.'
                : 'Absensi untuk jadwal ini sudah tercatat. Guru hanya dapat mengubahnya pada hari yang sama.'}
            </Alert>
          )}
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <AttendanceChecklistForm
            rows={rows}
            onChange={setStatus}
            onSelectAllPresent={selectAllPresent}
            disabled={locked}
            recorded={recorded}
          />

          <div className="card border rounded-3 sticky-bottom" style={{ bottom: 12, borderColor: 'var(--color-border-light)' }}>
            <div className="card-body p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="small" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {counts && `${counts} — `}{rows.length - summary.empty} dari {rows.length} siswa terisi
                {summary.empty > 0 && <div className="fw-medium" style={{ color: 'var(--color-danger-strong)' }}>{summary.empty} siswa belum diisi</div>}
              </div>
              <div className="d-flex gap-2">
                <Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)} disabled={submitting}>Batal</Button>
                <Button variant="custom" type="button" className="btn btn-dark" disabled={locked || (recorded && !changedCount)} onClick={() => void submit()}>
                  {submitting ? 'Menyimpan...' : recorded ? 'Simpan Perubahan' : 'Simpan Absensi'}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
