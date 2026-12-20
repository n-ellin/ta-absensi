import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { useAttendanceList } from '../hooks/useAttendanceList';
import { formatDateId, formatTime, getErrorMessage, STATUS_BADGE_CLASS, STATUS_LABEL } from '../utils';
import type { AttendanceStatus, StudentAttendanceResponse } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { canEditAttendance } from '../utils/roles';

const STATUS_OPTIONS: Array<{ value: '' | AttendanceStatus; label: string }> = [
  { value: '', label: 'Semua Status' },
  { value: 'hadir', label: 'Hadir' },
  { value: 'izin', label: 'Izin' },
  { value: 'sakit', label: 'Sakit' },
  { value: 'alpha', label: 'Alpha' },
  { value: 'dispensasi', label: 'Dispensasi' },
];

export default function AttendanceListPage() {
  const { user } = useAuth();
  const role = user?.roles?.[0] ?? '';
  const canEdit = canEditAttendance(role);
  const today = new Date().toISOString().slice(0, 10);
  const { filter, setFilter, data, loading, error, reload } = useAttendanceList({ page: 1, limit: 20, date: today });
  const [editing, setEditing] = useState<StudentAttendanceResponse | null>(null);
  const [newStatus, setNewStatus] = useState<AttendanceStatus>('hadir');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const summary = data?.summary;

  const openEdit = (item: StudentAttendanceResponse) => {
    setEditing(item);
    setNewStatus(item.status);
    setActionError(null);
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    setActionError(null);
    try {
      const res = await StudentAttendanceService.updateAttendance(editing.id, {
        status: newStatus,
        note: editing.note ?? null,
        updated_at: editing.updated_at,
      });
      if (res.success) {
        setActionSuccess('Status absensi berhasil diperbarui.');
        setEditing(null);
        reload();
      } else {
        setActionError(res.message || 'Gagal memperbarui absensi.');
      }
    } catch (e) {
      setActionError(getErrorMessage(e, 'Gagal memperbarui absensi.'));
    } finally {
      setSaving(false);
    }
  };

  const title = useMemo(() => {
    if (role === 'wali_kelas') return 'Absensi Kelas';
    if (role === 'guru_mapel') return 'Absensi Siswa';
    return 'Absensi Siswa';
  }, [role]);

  return (
    <div className="min-vh-100" style={{ background: 'var(--color-bg-main)' }}>
      <div className="container py-3 py-md-4" style={{ maxWidth: 1200 }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <Link to="/" className="text-decoration-none small" style={{ color: 'var(--color-brand-secondary)' }}>← Dashboard</Link>
            <h1 className="h4 fw-bold mb-1 mt-1">{title}</h1>
            <p className="text-secondary small mb-0">Daftar absensi per jadwal. Filter berdasarkan tanggal/status. Perubahan dicatat sebagai suntingan manual.</p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/attendance/recap" className="btn btn-outline-secondary" style={{ minHeight: 44 }}>Rekap</Link>
          </div>
        </div>

        {error && <div className="mb-3"><Alert variant="danger">{error}</Alert></div>}
        {actionSuccess && <div className="mb-3"><Alert variant="success">{actionSuccess}</Alert></div>}

        <div className="card border-0 shadow-sm rounded-4 mb-3">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-end">
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Tanggal</label>
                <input type="date" className="form-control" value={filter.date ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, date: e.target.value || undefined, date_from: undefined, date_to: undefined, preset: '' }))} />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Status</label>
                <select className="form-select" value={filter.status ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, status: e.target.value as AttendanceStatus | '' }))}>
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">ID Kelas (opsional)</label>
                <input type="number" className="form-control" placeholder="Mis. 10" value={filter.class_id ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, class_id: e.target.value ? Number(e.target.value) : undefined }))} />
              </div>
              <div className="col-12 col-md-3">
                <button className="btn btn-outline-secondary w-100" style={{ minHeight: 44 }} onClick={() => setFilter((f) => ({ ...f, page: 1, date: today, status: '', class_id: undefined, schedule_id: undefined, student_id: undefined, preset: '' }))}>Reset</button>
              </div>
            </div>
          </div>
        </div>

        {summary && (
          <div className="row g-2 mb-3">
            {([
              ['Hadir', summary.hadir, 'success'],
              ['Izin', summary.izin, 'warning'],
              ['Sakit', summary.sakit, 'info'],
              ['Alpha', summary.alpha, 'danger'],
              ['Dispensasi', summary.dispensasi, 'secondary'],
            ] as const).map(([label, val, tone]) => (
              <div className="col-6 col-md" key={label}>
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body p-3">
                    <div className="small text-secondary">{label}</div>
                    <div className={`fs-4 fw-bold text-${tone}`}>{val}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body p-0">
            {loading ? (
              <div className="p-4 text-secondary">Memuat data absensi...</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th className="px-3">Tanggal/Jam</th>
                      <th>Siswa</th>
                      <th>Kelas</th>
                      <th>Mapel</th>
                      <th>Status</th>
                      <th>Sumber</th>
                      {canEdit && <th className="px-3">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.items ?? []).map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 small">
                          <div className="fw-semibold">{formatDateId(item.schedule?.date)}</div>
                          <div className="text-secondary">{formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)}</div>
                        </td>
                        <td>
                          <div className="fw-semibold">{item.student?.name ?? `#${item.student_id}`}</div>
                          <div className="small text-secondary">{item.student?.nisn ?? '-'}</div>
                        </td>
                        <td>{item.class?.name ?? `Kelas ${item.class_id}`}</td>
                        <td>{item.schedule?.subject?.name ?? '-'}</td>
                        <td><span className={`badge ${STATUS_BADGE_CLASS[item.status]}`}>{STATUS_LABEL[item.status]}</span></td>
                        <td className="small text-secondary">{item.source}</td>
                        {canEdit && (
                          <td className="px-3">
                            <button className="btn btn-sm btn-outline-secondary" style={{ minHeight: 36 }} onClick={() => openEdit(item)}>Ubah</button>
                          </td>
                        )}
                      </tr>
                    ))}
                    {!loading && (data?.items?.length ?? 0) === 0 && (
                      <tr><td colSpan={canEdit ? 7 : 6} className="text-center text-secondary py-4">Tidak ada data absensi untuk filter ini.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {data?.meta && (
            <div className="card-footer bg-white border-0 d-flex justify-content-between align-items-center gap-2 px-3 py-3">
              <div className="small text-secondary">Total {data.meta.total_items} data • Halaman {data.meta.page} / {Math.max(1, data.meta.total_pages)}</div>
              <div className="d-flex gap-2">
                <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) <= 1} onClick={() => setFilter((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))}>Sebelumnya</button>
                <button className="btn btn-outline-secondary btn-sm" disabled={(filter.page ?? 1) >= (data.meta.total_pages || 1)} onClick={() => setFilter((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}>Berikutnya</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!editing}
        onClose={() => !saving && setEditing(null)}
        title="Ubah Status Kehadiran"
        description={editing ? `${editing.student?.name ?? `Siswa #${editing.student_id}`} • ${formatDateId(editing.schedule?.date)}` : undefined}
      >
        <div className="text-start">
          {actionError && <div className="mb-3"><Alert variant="danger">{actionError}</Alert></div>}
          <label className="form-label small fw-semibold">Status baru</label>
          <select className="form-select mb-3" value={newStatus} onChange={(e) => setNewStatus(e.target.value as AttendanceStatus)}>
            {STATUS_OPTIONS.filter((o) => o.value).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <p className="small text-secondary mb-3">Perubahan disimpan sebagai <code>manual_edit</code> dan tercatat di audit log.</p>
          <div className="d-flex gap-2 justify-content-end">
            <button className="btn btn-outline-secondary" onClick={() => setEditing(null)} disabled={saving}>Batal</button>
            <button className="btn btn-dark" onClick={() => void saveEdit()} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
