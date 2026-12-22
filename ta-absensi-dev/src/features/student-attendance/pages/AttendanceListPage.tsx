import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal/Modal';
import { useToast } from '@/components/ui/Toast';
import { useAttendanceList } from '../hooks/useAttendanceList';
import { formatDateId, formatTime, getErrorMessage, STATUS_BADGE_CLASS, STATUS_LABEL } from '../utils';
import type { AttendanceStatus, StudentAttendanceResponse } from '../interface';
import { StudentAttendanceService } from '../services/studentAttendanceService';

import { useSessionRoles } from '@/core/dummy/session';

const STATUS_OPTIONS: Array<{ value: '' | AttendanceStatus; label: string }> = [
  { value: '', label: 'Semua Status' },
  { value: 'hadir', label: 'Hadir' },
  { value: 'izin', label: 'Izin' },
  { value: 'sakit', label: 'Sakit' },
  { value: 'alpha', label: 'Alpha' },
  { value: 'dispensasi', label: 'Dispensasi' },
];

export default function AttendanceListPage() {
  const roles = useSessionRoles();
  const { pathname } = useLocation();
  const schoolView = pathname === "/absensi-siswa" || (pathname === "/attendance" && roles.some(r => r === "admin" || r.startsWith("waka_")));
  const canEdit = schoolView
    ? roles.includes("admin") || roles.includes("waka_kurikulum")
    : roles.includes("guru_mapel") || roles.includes("wali_kelas");
  const today = new Date().toISOString().slice(0, 10);
  const { filter, setFilter, data, loading, error, reload } = useAttendanceList({ page: 1, limit: 20, date: today });
  const [editing, setEditing] = useState<StudentAttendanceResponse | null>(null);
  const [newStatus, setNewStatus] = useState<AttendanceStatus>('hadir');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const toast = useToast((s) => s.show);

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
        toast('Status absensi berhasil diperbarui.', 'success');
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

  const title = !schoolView && roles.includes("wali_kelas") ? "Absensi Kelas" : "Absensi Siswa";

  return (
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">{title}</h1>
          <p className="page-header__subtitle">
            Daftar absensi per jadwal. Perubahan dicatat sebagai suntingan manual.
          </p>
        </div>
        <div className="page-header__action-row">
          <Link to="/attendance/recap" className="btn btn-outline-secondary">Rekap</Link>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label" htmlFor="date-tanggal">Tanggal</label>
              <DatePicker clearable id="date-tanggal" value={filter.date ?? ''} onChange={(value) => setFilter((f) => ({ ...f, page: 1, date: value || undefined, date_from: undefined, date_to: undefined, preset: '' }))} />
            </div>
            <div className="col-12 col-md-3">
              <Select label="Status" options={STATUS_OPTIONS} value={filter.status ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, status: e.target.value as AttendanceStatus | '' }))} />
            </div>
            <div className="col-12 col-md-3">
              <Input label="ID Kelas (opsional)" containerClassName="" type="number" placeholder="Mis. 10" value={filter.class_id ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, class_id: e.target.value ? Number(e.target.value) : undefined }))} />
            </div>
            <div className="col-12 col-md-3">
              <Button variant="custom" className="btn btn-outline-secondary w-100" onClick={() => setFilter((f) => ({ ...f, page: 1, date: today, status: '', class_id: undefined, schedule_id: undefined, student_id: undefined, preset: '' }))}>Reset</Button>
            </div>
          </div>
        </div>
      </div>

      {summary && (
        <div className="row g-2">
          {([
            ['Hadir', summary.hadir, 'var(--color-success-strong)'],
            ['Izin', summary.izin, 'var(--color-amber)'],
            ['Sakit', summary.sakit, 'var(--color-info-strong)'],
            ['Alpha', summary.alpha, 'var(--color-danger-strong)'],
            ['Dispensasi', summary.dispensasi, 'var(--color-text-secondary)'],
          ] as const).map(([label, val, color]) => (
            <div className="col-6 col-md" key={label}>
              <div className="card border rounded-3 h-100" style={{ borderColor: 'var(--color-border-light)' }}>
                <div className="card-body p-3">
                  <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{label}</div>
                  <div className="fs-4 fw-bold" style={{ color, fontVariantNumeric: 'tabular-nums' }}>{val}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card border rounded-3 overflow-hidden" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-0">
          {loading ? (
            <div className="p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat data absensi...</div>
          ) : (
            <Table
              data={data?.items ?? []}
              rowKey={(item) => item.id}
              emptyText="Tidak ada data absensi untuk filter ini."
              columns={[
                { key: "Tanggal/Jam", header: "Tanggal/Jam", render: (item) => (
                      <>
                        <div className="fw-medium">{formatDateId(item.schedule?.date)}</div>
                        <div className="small" style={{ color: 'var(--color-text-subtle)', fontVariantNumeric: 'tabular-nums' }}>{formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)}</div>
                      </>
                    ) },
                { key: "Siswa", header: "Siswa", render: (item) => (
                      <>
                        <div className="fw-medium">{item.student?.name ?? `#${item.student_id}`}</div>
                        <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{item.student?.nisn ?? '-'}</div>
                      </>
                    ) },
                { key: "Kelas", header: "Kelas", render: (item) => item.class?.name ?? `Kelas ${item.class_id}` },
                { key: "Mapel", header: "Mapel", render: (item) => item.schedule?.subject?.name ?? '-' },
                { key: "Status", header: "Status", render: (item) => (<><span className={`badge ${STATUS_BADGE_CLASS[item.status]}`}>{STATUS_LABEL[item.status]}</span></>) },
                { key: "Sumber", header: "Sumber", render: (item) => item.source },
                ...(canEdit ? [{ key: "Aksi", header: "Aksi", align: "right" as const, render: (item: StudentAttendanceResponse) => (<><Button variant="custom" className="btn btn-sm btn-outline-secondary" onClick={() => openEdit(item)}>Ubah</Button></>) }] : []),
              ]}
            />
          )}
        </div>
        {data?.meta && (
          <div className="card-footer bg-white border-top d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-3" style={{ borderColor: 'var(--color-line)' }}>
            <div className="small" style={{ color: 'var(--color-text-subtle)' }}>Total {data.meta.total_items} data • Halaman {data.meta.page} / {Math.max(1, data.meta.total_pages)}</div>
            <Pagination page={data.meta.page} pages={Math.max(1, data.meta.total_pages)} onPage={(page) => setFilter((f) => ({ ...f, page }))} />
          </div>
        )}
      </div>

      <Modal
        open={!!editing}
        onClose={() => !saving && setEditing(null)}
        title="Ubah Status Kehadiran"
        description={editing ? `${editing.student?.name ?? `Siswa #${editing.student_id}`} • ${formatDateId(editing.schedule?.date)}` : undefined}
      >
        <div className="text-start">
          {actionError && <div className="mb-3"><Alert variant="danger">{actionError}</Alert></div>}
          <Select label="Status baru" options={STATUS_OPTIONS.filter((o) => o.value)} value={newStatus} onChange={(e) => setNewStatus(e.target.value as AttendanceStatus)} />
          <p className="small text-secondary mb-3">Perubahan disimpan sebagai <code>manual_edit</code> dan tercatat di audit log.</p>
          <div className="d-flex gap-2 justify-content-end">
            <Button variant="custom" className="btn btn-outline-secondary" onClick={() => setEditing(null)} disabled={saving}>Batal</Button>
            <Button variant="custom" className="btn btn-dark" onClick={() => void saveEdit()} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
