import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import type { PermissionLetterListFilter, PermissionLetterListResponse } from '../interface';
import { fileUrl, getErrorMessage, todayIso } from '../utils';
import { currentClassId, useMaster, useMasterSync } from '@/features/master-data/data/store';
import { canUploadPermissionLetter } from '../utils/roles';

export default function PermissionLetterPage() {
  const { user } = useAuth();
  const canUpload = user?.roles.some(canUploadPermissionLetter) ?? false;
  const today = todayIso();
  useMasterSync();
  const classId = useMaster(currentClassId);
  const siswa = useMaster((s) => s.siswa);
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
  const toast = useToast((s) => s.show);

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
    const sid = Number(studentId);
    if (!Number.isInteger(sid) || sid <= 0) { setFormError('Pilih siswa terlebih dahulu.'); return; }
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
        toast(res.message || 'Surat izin berhasil diunggah.', 'success');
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
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Surat Izin & Dispensasi</h1>
          <p className="page-header__subtitle">
            Dokumentasi surat izin pulang (tatib) dan dispensasi. Siswa Inti dapat mengunggah untuk siswa sekelas.
          </p>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {canUpload && (
        <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
          <div className="card-body p-3 p-md-4">
            <h2 className="h6 fw-semibold mb-3" style={{ color: 'var(--color-brand-primary)' }}>Unggah Surat</h2>
            {formError && <div className="mb-3"><Alert variant="danger">{formError}</Alert></div>}
            <form onSubmit={onSubmit} className="row g-3">
              <div className="col-12 col-md-3">
                <Select
                  label="Siswa"
                  options={[
                    { value: "", label: "Pilih siswa" },
                    // ID demo berbentuk "s12"; ID server sudah angka.
                    ...siswa.filter((s) => s.kelasId === classId && s.aktif).map((s) => ({ value: s.id.replace(/\D/g, ""), label: s.nama })),
                  ]}
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-3">
                <Select label="Tipe" options={[{ value: "pulang_tatib", label: "Izin Pulang (Tatib)" }, { value: "dispensasi", label: "Dispensasi" }]} value={type} onChange={(e) => setType(e.target.value as 'pulang_tatib' | 'dispensasi')} />
              </div>
              <div className="col-12 col-md-3">
                <Input label="Tanggal Surat" containerClassName="" type="date" value={letterDate} onChange={(e) => setLetterDate(e.target.value)} required />
              </div>
              <div className="col-12 col-md-3">
                <Input label="File Bukti" containerClassName="" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} required />
              </div>
              <div className="col-12">
                <Input label="Catatan (opsional)" containerClassName="" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Keterangan singkat" />
              </div>
              <div className="col-12 d-flex justify-content-end">
                <Button variant="custom" type="submit" className="btn btn-dark" style={{ minHeight: 40 }} disabled={submitting}>{submitting ? 'Mengunggah...' : 'Unggah Surat'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card border rounded-3 overflow-hidden" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-0">
          {loading ? <div className="p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat daftar surat...</div> : (
            <Table
              data={data?.items ?? []}
              rowKey={(item) => item.id}
              emptyText="Belum ada surat izin/dispensasi."
              columns={[
                { key: "Tanggal", header: "Tanggal", render: (item) => item.letter_date },
                { key: "Siswa", header: "Siswa", render: (item) => (
                      <>
                        <div className="fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                        <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{item.student?.nisn ?? ''}</div>
                      </>
                    ) },
                { key: "Tipe", header: "Tipe", render: (item) => (<><span className="badge text-bg-secondary">{item.type === 'pulang_tatib' ? 'Pulang (Tatib)' : 'Dispensasi'}</span></>) },
                { key: "Pengunggah", header: "Pengunggah", render: (item) => item.uploader_name || `#${item.uploaded_by}` },
                { key: "Catatan", header: "Catatan", render: (item) => item.note || <span style={{ color: 'var(--color-text-subtle)' }}>-</span> },
                { key: "Bukti", header: "Bukti", align: "right" as const, render: (item) => item.evidence_file_url ? <a href={fileUrl(item.evidence_file_url)} target="_blank" rel="noreferrer">Lihat</a> : '-' },
              ]}
            />
          )}
        </div>
        {data?.meta && (
          <div className="card-footer bg-white border-top d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-3" style={{ borderColor: 'var(--color-line)' }}>
            <div className="small" style={{ color: 'var(--color-text-subtle)' }}>Total {data.meta.total}</div>
            <Pagination page={data.meta.page} pages={Math.max(1, data.meta.total_pages)} onPage={(page) => setFilter((f) => ({ ...f, page }))} />
          </div>
        )}
      </div>
    </div>
  );
}
