import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { getErrorMessage } from '../utils';

export default function LeaveRequestSubmitPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [type, setType] = useState<'izin' | 'sakit'>('izin');
  const [date, setDate] = useState(today);
  const [reason, setReason] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const maxBytes = 5 * 1024 * 1024;
  const fileError = useMemo(() => {
    if (!file) return null;
    const okType = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type);
    if (!okType) return 'Format file harus JPG, PNG, WEBP, atau PDF.';
    if (file.size > maxBytes) return 'Ukuran file maksimal 5 MB.';
    return null;
  }, [file]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (fileError) { setError(fileError); return; }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('type', type);
      fd.append('date', date);
      if (reason.trim()) fd.append('reason', reason.trim());
      if (file) fd.append('evidence_file', file);
      const res = await StudentAttendanceService.submitLeaveRequest(fd);
      if (res.success) {
        setSuccess(res.message || 'Pengajuan izin/sakit berhasil dikirim.');
        setReason('');
        setFile(null);
      } else {
        setError(res.message || 'Gagal mengirim pengajuan.');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mengirim pengajuan.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 760 }}>
        <Link to="/" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Dashboard</Link>
        <h1 className="h4 fw-bold mb-1 mt-1">Ajukan Izin / Sakit</h1>
        <p className="text-secondary small mb-3">Ajukan izin atau sakit untuk tanggal tertentu. Pengajuan berstatus draft sampai diverifikasi Wali Kelas.</p>

        {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}
        {success && <div className="mb-3"><Alert variant="success">{success}</Alert></div>}

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-3 p-md-4">
            <form onSubmit={onSubmit} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-semibold">Tipe Pengajuan</label>
                <div className="d-flex gap-2">
                  {(['izin', 'sakit'] as const).map((v) => (
                    <button key={v} type="button" className={`btn ${type === v ? 'btn-dark' : 'btn-outline-secondary'}`} style={{ minHeight: 44 }} onClick={() => setType(v)}>
                      {v === 'izin' ? 'Izin' : 'Sakit'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="form-label small fw-semibold">Tanggal</label>
                <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} required />
              </div>
              <div>
                <label className="form-label small fw-semibold">Alasan (opsional)</label>
                <textarea className="form-control" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: Demam / urusan keluarga" />
              </div>
              <div>
                <label className="form-label small fw-semibold">Bukti (opsional, JPG/PNG/WEBP/PDF, maks 5 MB)</label>
                <input type="file" className="form-control" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                {file && <div className="small text-secondary mt-1">File: {file.name}</div>}
                {fileError && <div className="small text-danger mt-1">{fileError}</div>}
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <Link to="/leave-requests/status" className="btn btn-outline-secondary" style={{ minHeight: 44 }}>Lihat Status</Link>
                <button type="submit" className="btn btn-dark px-4" style={{ minHeight: 44 }} disabled={submitting}>
                  {submitting ? 'Mengirim...' : 'Kirim Pengajuan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
