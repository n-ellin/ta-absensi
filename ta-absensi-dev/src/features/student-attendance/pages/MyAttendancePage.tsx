import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/DatePicker";
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { useAttendanceList } from '../hooks/useAttendanceList';
import { formatDateId, formatTime, STATUS_BADGE_CLASS, STATUS_LABEL } from '../utils';
import type { StudentAttendanceResponse } from '../interface';

export default function MyAttendancePage() {
  const { data, loading, error, filter, setFilter } = useAttendanceList({ page: 1, limit: 20 });

  const grouped = useMemo(() => {
    const map = new Map<string, StudentAttendanceResponse[]>();
    for (const item of data?.items ?? []) {
      const key = item.schedule?.date ?? 'unknown';
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [data]);

  return (
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Kehadiran Saya</h1>
          <p className="page-header__subtitle">
            Riwayat kehadiran Anda per jadwal sesuai akses akun Anda.
          </p>
        </div>
        <div className="page-header__action-row">
          <Link to="/leave-requests/new" className="btn btn-dark">Ajukan Izin/Sakit</Link>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
        <div className="card-body p-3">
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="date-dari-tanggal">Dari Tanggal</label>
              <DatePicker clearable id="date-dari-tanggal" value={filter.date_from ?? ''} onChange={(value) => setFilter((f) => ({ ...f, page: 1, date_from: value || undefined, date: undefined }))} />
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="date-sampai-tanggal">Sampai Tanggal</label>
              <DatePicker clearable id="date-sampai-tanggal" value={filter.date_to ?? ''} onChange={(value) => setFilter((f) => ({ ...f, page: 1, date_to: value || undefined, date: undefined }))} />
            </div>
            <div className="col-12 col-md-4">
              <Select label="Preset" options={[{ value: "", label: "Manual" }, { value: "this_week", label: "Minggu Ini" }, { value: "this_month", label: "Bulan Ini" }]} value={filter.preset ?? ''} onChange={(e) => setFilter((f) => ({ ...f, page: 1, preset: (e.target.value as 'this_week' | 'this_month' | '') || undefined, date_from: undefined, date_to: undefined, date: undefined }))} />
            </div>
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
              <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
                <div className="card-body p-3">
                  <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{label}</div>
                  <div className="fs-4 fw-bold" style={{ color, fontVariantNumeric: 'tabular-nums' }}>{val}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
          <div className="card-body p-4 small" style={{ color: 'var(--color-text-subtle)' }}>Memuat riwayat kehadiran...</div>
        </div>
      ) : grouped.length === 0 ? (
        <div className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
          <div className="card-body p-5 text-center small" style={{ color: 'var(--color-text-subtle)' }}>Belum ada riwayat kehadiran untuk periode ini.</div>
        </div>
      ) : (
        <div className="d-grid gap-3">
          {grouped.map(([date, items]) => (
            <div key={date} className="card border rounded-3" style={{ borderColor: 'var(--color-border-light)' }}>
              <div className="card-body p-3 p-md-4">
                <h2 className="h6 fw-semibold mb-3" style={{ color: 'var(--color-brand-primary)' }}>{formatDateId(date)}</h2>
                <div className="d-grid gap-2">
                  {items.map((item) => (
                    <div key={item.id} className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 border rounded-3 p-3" style={{ borderColor: 'var(--color-line)' }}>
                      <div>
                        <div className="fw-medium" style={{ color: 'var(--color-brand-primary)' }}>{item.schedule?.subject?.name ?? item.schedule?.activity_name ?? 'Jadwal'}</div>
                        <div className="small" style={{ color: 'var(--color-text-subtle)', fontVariantNumeric: 'tabular-nums' }}>
                          {formatTime(item.schedule?.start_time)}-{formatTime(item.schedule?.end_time)} • {item.class?.name ?? `Kelas ${item.class_id}`}
                        </div>
                      </div>
                      <span className={`badge ${STATUS_BADGE_CLASS[item.status]} align-self-start align-self-md-center`}>{STATUS_LABEL[item.status]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {data?.meta && data.meta.total_pages > 1 && (
        <div className="d-flex justify-content-between align-items-center gap-2">
          <div className="small" style={{ color: 'var(--color-text-subtle)' }}>Halaman {data.meta.page} / {data.meta.total_pages}</div>
          <Pagination page={data.meta.page} pages={Math.max(1, data.meta.total_pages)} onPage={(page) => setFilter((f) => ({ ...f, page }))} />
        </div>
      )}
    </div>
  );
}
