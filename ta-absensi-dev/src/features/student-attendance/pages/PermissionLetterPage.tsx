import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { PermissionLetterListFilter, PermissionLetterListResponse } from '../interface';
import { getErrorMessage } from '../utils';
import { canUploadPermissionLetter } from '../utils/roles';

export default function PermissionLetterPage() {
  const { user } = useAuth();
  const role = user?.roles?.[0] ?? '';
  const canUpload = canUploadPermissionLetter(role);
  const today = new Date().toISOString().slice(0, 10);
  const [filter, setFilter] = useState<PermissionLetterListFilter>({ page: 1, limit: 20 });
  const [data, setData] = useState<PermissionLetterListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [studentId, setStudentId] = useState('');
  const [type, setType] = useState<'pulang_tatib' | 'dispensasi'>('pulang_tatib');
  const [letterDate, setLetterDate] = useState(today);
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await StudentAttendanceService.listPermissionLetters(filter);
      if (res.success && res.data) setData(res.data);
      else setError(res.message || 'Gagal memuat surat izin.');
    } catch (e) {
      setError(getErrorMessage(e, 'Gagal memuat surat izin.'));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { void load(); }, [load]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    const sid = Number(studentId);
    if (!Number.isInteger(sid) || sid <= 0) { setFormError('ID siswa wajib diisi (angka).'); return; }
    if (!file) { setFormError('File bukti surat wajib diunggah.'); return; }
    const okType = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(file.type);
    if (!okType) { setFormError('Format file harus JPG, PNG, WEBP, atau PDF.'); return; }
    if (file.size > 5 * 1024 * 1024) { setFormError('Ukuran file maksimal 5 MB.'); return; }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('student_id', String(sid));
      fd.append('type', type);
      fd.append('letter_date', letterDate);
      if (note.trim()) fd.append('note', note.trim());
      fd.append('evidence_file', file);
      const res = await StudentAttendanceService.uploadPermissionLetter(fd);
      if (res.success) {
        setFormSuccess(res.message || 'Surat izin berhasil diunggah.');
        setStudentId(''); setNote(''); setFile(null);
        await load();
      } else {
        setFormError(res.message || 'Gagal mengunggah surat izin.');
      }
    } catch (e) {
      setFormError(getErrorMessage(e, 'Gagal mengunggah surat izin.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 1100 }}>
        <div className="mb-3">
          <Link to="/" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Dashboard</Link>
          <h1 className="h4 fw-bold mb-1 mt-1">Surat Izin & Dispensasi</h1>
          <p className="text-secondary small mb-0">Dokumentasi surat izin pulang (tatib) dan dispensasi. Siswa Inti dapat mengunggah untuk siswa sekelas.</p>
        </div>

        {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}

        {canUpload && (
          <div className="card border-0 shadow-sm rounded-4 mb-3">
            <div className="card-body p-3 p-md-4">
              <h2 className="h6 fw-bold mb-3">Unggah Surat</h2>
              {formError && <div className="mb-3"><Alert variant="danger">{formError}</Alert></div>}
              {formSuccess && <div className="mb-3"><Alert variant="success">{formSuccess}</Alert></div>}
              <form onSubmit={onSubmit} className="row g-3">
                <div className="col-12 col-md-3">
                  <label className="form-label small fw-semibold">ID Siswa</label>
                  <input type="number" className="form-control" value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="Contoh: 12" required />
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label small fw-semibold">Tipe</label>
                  <select className="form-select" value={type} onChange={(e) => setType(e.target.value as 'pulang_tatib' | 'dispensasi')}>
                    <option value="pulang_tatib">Izin Pulang (Tatib)</option>
                    <option value="dispensasi">Dispensasi</option>
                  </select>
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label small fw-semibold">Tanggal Surat</label>
                  <input type="date" className="form-control" value={letterDate} onChange={(e) => setLetterDate(e.target.value)} required />
                </div>
                <div className="col-12 col-md-3">
                  <label className="form-label small fw-semibold">File Bukti</label>
                  <input type="file" className="form-control" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Catatan (opsional)</label>
                  <input className="form-control" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Keterangan singkat" />
                </div>
                <div className="col-12 d-flex justify-content-end">
                  <button type="submit" className="btn btn-dark" style={{ minHeight: 44 }} disabled={submitting}>{submitting ? 'Mengunggah...' : 'Unggah Surat'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            {loading ? <div className="p-4 text-secondary">Memuat daftar surat...</div> : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-3">Tanggal</th>
                      <th>Siswa</th>
                      <th>Tipe</th>
                      <th>Pengunggah</th>
                      <th>Catatan</th>
                      <th className="px-3">Bukti</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.items ?? []).map((item) => (
                      <tr key={item.id}>
                        <td className="px-3">{item.letter_date}</td>
                        <td>
                          <div className="fw-semibold">{item.student?.name ?? `#${item.student_id}`}</div>
                          <div className="small text-secondary">{item.student?.nisn ?? ''}</div>
                        </td>
                        <td><span className="badge text-bg-secondary">{item.type === 'pulang_tatib' ? 'Pulang (Tatib)' : 'Dispensasi'}</span></td>
                        <td className="small">{item.uploader_name || `#${item.uploaded_by}`}</td>
                        <td className="small">{item.note || <span className="text-secondary">-</span>}</td>
                        <td className="px-3">{item.evidence_file_url ? <a href={item.evidence_file_url} target="_blank" rel="noreferrer">Lihat</a> : '-'}</td>
                      </tr>
                    ))}
                    {!loading && (data?.items?.length ?? 0) === 0 && (
                      <tr><td colSpan={6} className="text-center text-secondary py-4">Belum ada surat izin/dispensasi.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {data?.meta && (
            <div className="card-footer bg-white border-0 d-flex justify-content-between align-items-center gap-2 px-3 py-3">
              <div className="small text-secondary">Total {data.meta.total_items}</div>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) <= 1} onClick={() => setFilter((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))}>Sebelumnya</button>
                <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) >= (data.meta.total_pages || 1)} onClick={() => setFilter((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}>Berikutnya</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
