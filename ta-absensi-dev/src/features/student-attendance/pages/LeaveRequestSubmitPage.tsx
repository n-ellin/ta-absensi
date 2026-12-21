import { Input } from "@/components/ui/Input";
import { TextareaField } from "@/components/ui/TextareaField";
import { Button } from "@/components/ui/Button";
import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';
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
  const toast = useToast((s) => s.show);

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
        toast(res.message || 'Pengajuan izin/sakit berhasil dikirim.', 'success');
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
    <div className="d-flex flex-column gap-3" style={{ maxWidth: 760 }}>
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Ajukan Izin / Sakit</h1>
          <p className="page-header__subtitle">
            Pengajuan berstatus draft sampai diverifikasi oleh Wali Kelas.
          </p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-3 p-md-4">
          <form onSubmit={onSubmit} className="d-grid gap-3">
            <div>
              <label className="form-label small fw-medium text-secondary mb-1">Tipe Pengajuan</label>
              <div className="d-flex gap-2">
                {(['izin', 'sakit'] as const).map((v) => (
                  <Button variant="custom" key={v} type="button" className={`btn ${type === v ? 'btn-dark' : 'btn-outline-secondary'}`} style={{ minHeight: 40 }} onClick={() => setType(v)}>
                    {v === 'izin' ? 'Izin' : 'Sakit'}
                  </Button>
                ))}
              </div>
            </div>
            <div>
              <Input label="Tanggal" containerClassName="" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <TextareaField label="Alasan (opsional)" containerClassName="" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: Demam / urusan keluarga" />
            </div>
            <div>
              <Input label="Bukti (opsional, JPG/PNG/WEBP/PDF, maks 5 MB)" containerClassName="" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              {file && <div className="small mt-1" style={{ color: 'var(--color-text-subtle)' }}>File: {file.name}</div>}
              {fileError && <div className="small text-danger mt-1">{fileError}</div>}
            </div>
            <div className="d-flex gap-2 justify-content-end pt-1">
              <Link to="/leave-requests/status" className="btn btn-outline-secondary" style={{ minHeight: 40 }}>Lihat Status</Link>
              <Button variant="custom" type="submit" className="btn btn-dark px-4" style={{ minHeight: 40 }} disabled={submitting}>
                {submitting ? 'Mengirim...' : 'Kirim Pengajuan'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
