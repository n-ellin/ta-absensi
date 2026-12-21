import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/DatePicker";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useAttendanceRecap } from '../hooks/useAttendanceRecap';
import { formatPercent } from '../utils';
import { useAuth } from '@/features/auth/hooks/useAuth';

function defaultRange() {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const to = now.toISOString().slice(0, 10);
  return { from, to };
}

export default function AttendanceRecapPage() {
  const { user } = useAuth();
  const role = user?.roles?.[0] ?? '';
  const canSeeClassFilter = role !== 'wali_kelas'; // wali_kelas auto-scoped backend; still allow manual but backend will enforce
  const range = defaultRange();
  const { filter, setFilter, data, loading, exporting, error, exportExcel } = useAttendanceRecap({
    page: 1, limit: 20, date_from: range.from, date_to: range.to,
  });

  return (
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Rekap Absensi Siswa</h1>
          <p className="page-header__subtitle">
            Ringkasan kehadiran per siswa per periode. Ekspor menghasilkan file Excel (.xlsx).
          </p>
        </div>
        <div className="page-header__action-row">
          <Link to="/attendance" className="btn btn-outline-secondary">Daftar Absensi</Link>
          <Button variant="custom" className="btn btn-dark" onClick={() => void exportExcel()} disabled={exporting || loading}>
            {exporting ? 'Mengekspor...' : 'Ekspor Excel'}
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-3">
              <label className="form-label" htmlFor="date-dari-tanggal">Dari Tanggal</label>
              <DatePicker clearable id="date-dari-tanggal" value={filter.date_from ?? ''} onChange={(value) => setFilter((f) => ({ ...f, page: 1, date_from: value || undefined, preset: '' }))} />
            </div>
            <div className="col-12 col-md-3">
              <label className="form-label" htmlFor="date-sampai-tanggal">Sampai Tanggal</label>
              <DatePicker clearable id="date-sampai-tanggal" value={filter.date_to ?? ''} onChange={(value) => setFilter((f) => ({ ...f, page: 1, date_to: value || undefined, preset: '' }))} />
            </div>
            <div className="col-12 col-md-3">
              <Select label="Preset" options={[{ value: "", label: "Manual" }, { value: "this_week", label: "Minggu Ini" }, { value: "this_month", label: "Bulan Ini" }]} value={filter.preset ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, preset: (e.target.value as 'this_week' | 'this_month' | '') || undefined, date_from: undefined, date_to: undefined }))} />
            </div>
            {canSeeClassFilter && (
              <div className="col-12 col-md-3">
                <Input label="ID Kelas (opsional)" containerClassName="" type="number" placeholder="Mis. 10" value={filter.class_id ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, class_id: e.target.value ? Number(e.target.value) : undefined }))} />
              </div>
            )}
          </div>
        </div>
      </div>

      {data?.summary && (
        <div className="row g-2">
          {([
            ['Hadir', data.summary.hadir, 'var(--color-success-strong)'],
            ['Izin', data.summary.izin, 'var(--color-amber)'],
            ['Sakit', data.summary.sakit, 'var(--color-info-strong)'],
            ['Alpha', data.summary.alpha, 'var(--color-danger-strong)'],
            ['Dispensasi', data.summary.dispensasi, 'var(--color-text-secondary)'],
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
          {loading ? <div className="p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat rekap...</div> : (
            <Table
              data={data?.items ?? []}
              rowKey={(item) => item.student_id}
              emptyText="Tidak ada data rekap untuk periode ini."
              columns={[
                { key: "Siswa", header: "Siswa", render: (item) => (
                      <>
                        <div className="fw-medium">{item.student_name}</div>
                        <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{item.nisn || '-'}</div>
                      </>
                    ) },
                { key: "Kelas", header: "Kelas", render: (item) => item.class_name },
                { key: "H", header: "H", align: "center" as const, render: (item) => item.hadir_sessions },
                { key: "I", header: "I", align: "center" as const, render: (item) => item.izin_sessions },
                { key: "S", header: "S", align: "center" as const, render: (item) => item.sakit_sessions },
                { key: "A", header: "A", align: "center" as const, render: (item) => item.alpha_sessions },
                { key: "D", header: "D", align: "center" as const, render: (item) => item.dispensasi_sessions },
                { key: "Total Sesi", header: "Total Sesi", align: "center" as const, render: (item) => item.total_sessions },
                { key: "% Hadir", header: "% Hadir", align: "center" as const, render: (item) => formatPercent(item.attendance_rate_percent) },
                { key: "Alpha (Hari/TA)", header: "Alpha (Hari/TA)", align: "center" as const, render: (item) => (
                      <>
                        <span>{item.total_alpha_days_academic_year}</span>
                        {item.latest_warning_threshold ? (
                          <span className={`badge ms-2 ${item.latest_warning_threshold >= 9 ? 'text-bg-danger' : 'text-bg-warning'}`}>
                            Ambang {item.latest_warning_threshold}
                          </span>
                        ) : null}
                      </>
                    ) },
              ]}
            />
          )}
        </div>
        {data?.meta && (
          <div className="card-footer bg-white border-top d-flex flex-wrap justify-content-between align-items-center gap-2 px-3 py-3" style={{ borderColor: 'var(--color-line)' }}>
            <div className="small" style={{ color: 'var(--color-text-subtle)' }}>Periode {data.date_from} s/d {data.date_to} • Total {data.meta.total_items} siswa</div>
            <Pagination page={data.meta.page} pages={Math.max(1, data.meta.total_pages)} onPage={(page) => setFilter((f) => ({ ...f, page }))} />
          </div>
        )}
      </div>
    </div>
  );
}
