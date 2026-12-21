import { Button } from "@/components/ui/Button";
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useAttendanceForm } from '../hooks/useAttendanceForm';
import { AttendanceChecklistForm } from '../components/AttendanceChecklistForm';
import { formatDateId, formatTime } from '../utils';

export default function AttendanceChecklistPage() {
  const { scheduleId: scheduleIdParam } = useParams();
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const scheduleId = Number(scheduleIdParam);
  const mode = (search.get('mode') === 'fallback' ? 'fallback' : 'guru') as 'guru' | 'fallback';
  const { data, rows, loading, submitting, error, errorCode, success, summary, setStatus, selectAllPresent, submit } = useAttendanceForm(scheduleId, mode);

  const blocked = !loading && (errorCode === 'ATTENDANCE_FORM_NOT_AVAILABLE' || errorCode === 'SCHEDULE_TYPE_NOT_SUPPORTED' || errorCode === 'FALLBACK_WINDOW_EXPIRED');

  return (
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{mode === 'fallback' ? 'Absen Sekarang' : 'Absensi Kelas'}</h1>
          {data?.schedule && (
            <p className="page-header__subtitle">
              {data.schedule.class?.name ?? `Kelas ${data.schedule.class_id}`}
              {data.schedule.subject?.name ? ` • ${data.schedule.subject.name}` : ''}
              {` • ${formatDateId(data.schedule.date)} • ${formatTime(data.schedule.start_time)}-${formatTime(data.schedule.end_time)}`}
            </p>
          )}
        </div>
        <div className="page-header__action-row">
          <Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>
            Kembali
          </Button>
          <Link to="/attendance" className="btn btn-outline-secondary">Lihat Absensi</Link>
        </div>
      </div>

      {loading && (
        <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
          <div className="card-body p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat form absensi...</div>
        </div>
      )}

      {!loading && blocked && (
        <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
          <div className="card-body p-4">
            <Alert variant="warning">{error || 'Form absensi belum dapat diakses.'}</Alert>
            <div className="d-flex gap-2 mt-3">
              <Link to="/attendance" className="btn btn-dark">Ke Halaman Absensi</Link>
              <Button variant="custom" type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Kembali</Button>
            </div>
          </div>
        </div>
      )}

      {!loading && !blocked && data && (
        <>
          {mode === 'fallback' && (
            <Alert variant="warning">Mode Fallback — Guru mata pelajaran tidak hadir dan tidak ada guru pengganti.</Alert>
          )}
          {mode === 'guru' && data.teacher_attendance && (
            <Alert variant="success">Kehadiran Anda terkonfirmasi ({data.teacher_attendance.status === 'guru_pengganti' ? 'sebagai Guru Pengganti' : 'Hadir'}).</Alert>
          )}
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <AttendanceChecklistForm
            rows={rows}
            onChange={setStatus}
            onSelectAllPresent={selectAllPresent}
            disabled={submitting || data.is_already_recorded || !data.can_submit}
          />

          <div className="card border rounded-3 sticky-bottom" style={{ bottom: 12, borderColor: 'var(--color-border-light)' }}>
            <div className="card-body p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="small" style={{ color: 'var(--color-text-subtle)', fontVariantNumeric: 'tabular-nums' }}>
                Ringkasan: <span className="fw-semibold" style={{ color: 'var(--color-brand-primary)' }}>Hadir {summary.hadir}</span>, Izin {summary.izin}, Sakit {summary.sakit}, Alpha {summary.alpha}, Dispensasi {summary.dispensasi}
                {summary.empty > 0 && <span className="fw-medium" style={{ color: 'var(--color-danger-strong)' }}> • {summary.empty} siswa belum dipilih</span>}
              </div>
              <Button variant="custom"
                type="button"
                className="btn btn-dark px-4"
                style={{ minHeight: 40 }}
                disabled={submitting || data.is_already_recorded || !data.can_submit}
                onClick={() => void submit()}
              >
                {submitting ? 'Menyimpan...' : data.is_already_recorded ? 'Sudah Tercatat' : 'Simpan Absensi'}
              </Button>
            </div>
          </div>
          {data.is_already_recorded && (
            <p className="small mb-0" style={{ color: 'var(--color-text-subtle)' }}>Absensi jadwal ini sudah tercatat. Perubahan berikutnya dilakukan lewat fitur Ubah Absensi.</p>
          )}
        </>
      )}
    </div>
  );
}

