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
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 1100 }}>
        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
          <div>
            <button type="button" className="btn btn-link px-0 text-decoration-none" onClick={() => navigate(-1)} style={{ color: 'var(--color-brand-secondary)' }}>
              ← Kembali
            </button>
            <h1 className="h4 fw-bold mb-1">{mode === 'fallback' ? 'Absen Sekarang' : 'Absensi Kelas'}</h1>
            {data?.schedule && (
              <p className="text-secondary mb-0 small">
                {data.schedule.class?.name ?? `Kelas ${data.schedule.class_id}`}
                {data.schedule.subject?.name ? ` • ${data.schedule.subject.name}` : ''}
                {` • ${formatDateId(data.schedule.date)} • ${formatTime(data.schedule.start_time)}-${formatTime(data.schedule.end_time)}`}
              </p>
            )}
          </div>
          <Link to="/attendance" className="btn btn-outline-secondary btn-sm">Lihat Absensi</Link>
        </div>

        {loading && <div className="card border-0 shadow-sm rounded-4"><div className="card-body p-4 text-secondary">Memuat form absensi...</div></div>}

        {!loading && blocked && (
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body p-4">
              <Alert variant="warning">{error || 'Form absensi belum dapat diakses.'}</Alert>
              <div className="d-flex gap-2 mt-3">
                <Link to="/attendance" className="btn btn-dark">Ke Halaman Absensi</Link>
                <button type="button" className="btn btn-outline-secondary" onClick={() => navigate(-1)}>Kembali</button>
              </div>
            </div>
          </div>
        )}

        {!loading && !blocked && data && (
          <>
            {mode === 'fallback' && (
              <div className="mb-3">
                <Alert variant="warning">Mode Fallback — Guru mata pelajaran tidak hadir dan tidak ada guru pengganti.</Alert>
              </div>
            )}
            {mode === 'guru' && data.teacher_attendance && (
              <div className="mb-3">
                <Alert variant="success">Kehadiran Anda terkonfirmasi ({data.teacher_attendance.status === 'guru_pengganti' ? 'sebagai Guru Pengganti' : 'Hadir'}).</Alert>
              </div>
            )}
            {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}
            {success && <div className="mb-3"><Alert variant="success">{success}</Alert></div>}

            <AttendanceChecklistForm
              rows={rows}
              onChange={setStatus}
              onSelectAllPresent={selectAllPresent}
              disabled={submitting || data.is_already_recorded || !data.can_submit}
            />

            <div className="card border-0 shadow-sm rounded-4 mt-3 sticky-bottom" style={{ bottom: 12 }}>
              <div className="card-body p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                <div className="small text-secondary">
                  Ringkasan: <span className="fw-semibold text-dark">Hadir {summary.hadir}</span>, Izin {summary.izin}, Sakit {summary.sakit}, Alpha {summary.alpha}, Dispensasi {summary.dispensasi}
                  {summary.empty > 0 && <span className="text-danger"> • {summary.empty} siswa belum dipilih</span>}
                </div>
                <button
                  type="button"
                  className="btn btn-dark px-4"
                  style={{ minHeight: 44 }}
                  disabled={submitting || data.is_already_recorded || !data.can_submit}
                  onClick={() => void submit()}
                >
                  {submitting ? 'Menyimpan...' : data.is_already_recorded ? 'Sudah Tercatat' : 'Simpan Absensi'}
                </button>
              </div>
            </div>
            {data.is_already_recorded && (
              <p className="small text-secondary mt-2">Absensi jadwal ini sudah tercatat. Perubahan berikutnya dilakukan lewat fitur Ubah Absensi.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

