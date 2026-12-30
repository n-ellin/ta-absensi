import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DatePicker } from '@/components/ui/DatePicker';
import { Dropdown } from '@/components/ui/Dropdown';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { Table } from '@/components/ui/Table';
import { AttendanceTabs } from '../components/AttendanceTabs';
import { FilterCard, FilterField } from '../components/FilterCard';
import { StatusBadge } from '../components/StatusBadge';
import { useAttendanceRecapPage } from '../hooks/useAttendanceRecapPage';
import { ATTENDANCE_STATUS_OPTIONS, formatPercent, STATUS_BADGE_CLASS } from '../utils';

const PRESETS = [{ value: 'this_week', label: 'Minggu Ini' }, { value: 'this_month', label: 'Bulan Ini' }] as const;

export default function AttendanceRecapPage() {
  const page = useAttendanceRecapPage();
  const { filter, data, loading, exporting, error, empty } = page;

  return (
    <div className="d-flex flex-column gap-[20px]">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Rekap Absensi Siswa</h1>
          <p className="page-header__subtitle">{page.subtitle}</p>
        </div>
        <Button variant="custom" type="button" className="btn btn-dark d-none d-md-inline-flex align-items-center gap-2" onClick={() => void page.exportExcel()} disabled={exporting || loading || empty}>
          <Download size={16} /> {exporting ? 'Memproses…' : 'Export Excel'}
        </Button>
      </div>
      <AttendanceTabs />

      <FilterCard>
        <div className="col-12 col-md-auto d-flex align-items-start gap-2 mb-3 md:pt-[26px]">
          {PRESETS.map((preset) => (
            <Button key={preset.value} variant={filter.preset === preset.value ? 'primary' : 'outline'} type="button" className="text-nowrap" aria-pressed={filter.preset === preset.value} onClick={() => page.setPreset(preset.value)}>
              {preset.label}
            </Button>
          ))}
        </div>
        <FilterField label="Rentang tanggal" htmlFor="rekap-rentang">
          <DatePicker id="rekap-rentang" mode="range" value={page.range} onChange={page.setRange} />
        </FilterField>
        {page.showClass && (
          <FilterField>
            <Dropdown label="Kelas" options={page.classOptions} value={String(filter.class_id ?? '')} onChange={page.setClass} />
          </FilterField>
        )}
      </FilterCard>

      {error ? (
        <StateBox kind="error" text={error} onRetry={page.reload} />
      ) : loading || !data ? (
        <StateBox kind="loading" />
      ) : (
        <>
          <div className="row g-3">
            {ATTENDANCE_STATUS_OPTIONS.map(({ value }) => (
              <div className="col-6 col-md" key={value}>
                <div className="card border rounded-3 h-100" style={{ borderColor: 'var(--color-border-light)' }}>
                  <div className="card-body p-3">
                    <StatusBadge status={value} />
                    <div className="fs-3 fw-bold my-1" style={{ fontVariantNumeric: 'tabular-nums' }}>{data.summary[value].toLocaleString('id-ID')}</div>
                    <div className="small text-secondary">{formatPercent(empty ? 0 : (data.summary[value] / data.summary.total) * 100)} dari total jam pelajaran</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <Table
              data={empty ? [] : data.items}
              rowKey={(item) => item.student_id}
              card={(item) => (
                <>
                  <div className="d-flex justify-content-between gap-2 mb-2">
                    <strong className="fw-semibold">{item.student_name}</strong>
                    <strong className="text-success-emphasis">{formatPercent(item.attendance_rate_percent)}</strong>
                  </div>
                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {ATTENDANCE_STATUS_OPTIONS.map(({ value, label, short }) => (
                      <span key={value} className={`badge ${STATUS_BADGE_CLASS[value]}`} title={label}>{short}: {item[`${value}_sessions`]}</span>
                    ))}
                  </div>
                  <div className="text-secondary">{item.class_name} · Hari Alpha: {item.alpha_days_in_range} hari</div>
                </>
              )}
              emptyText="Tidak ada data untuk diekspor pada rentang ini. Pilih rentang tanggal lain, lalu coba lagi."
              columns={[
                { key: 'nama', header: 'Nama siswa', render: (item) => <span className="fw-medium">{item.student_name}</span> },
                { key: 'kelas', header: 'Kelas', render: (item) => item.class_name },
                { key: 'hadir', header: 'Hadir', render: (item) => item.hadir_sessions },
                { key: 'izin', header: 'Izin', render: (item) => item.izin_sessions },
                { key: 'sakit', header: 'Sakit', render: (item) => item.sakit_sessions },
                { key: 'alpha', header: 'Alpha', render: (item) => item.alpha_sessions },
                { key: 'dispensasi', header: 'Dispensasi', render: (item) => item.dispensasi_sessions },
                { key: 'hari-alpha', header: 'Hari Alpha', render: (item) => item.alpha_days_in_range },
                { key: 'persen', header: <>% Kehadiran<br />(Hadir + Dispen ÷ total)</>, width: 180, render: (item) => (
                  <div className="d-flex align-items-center gap-2">
                    <div className="progress flex-grow-1" style={{ height: 6 }} aria-hidden="true">
                      <div className="progress-bar bg-success" style={{ width: `${item.attendance_rate_percent}%` }} />
                    </div>
                    <span className="fw-medium">{formatPercent(item.attendance_rate_percent)}</span>
                  </div>
                ) },
              ]}
            />
            {!empty && (
              <Pagination
                page={data.meta.page}
                pages={data.meta.total_pages}
                total={data.meta.total}
                offset={(data.meta.page - 1) * data.meta.limit}
                shown={data.items.length}
                unit="siswa"
                onPage={page.setPage}
              />
            )}
          </div>
          <div className="sticky-action d-md-none">
            <Button variant="custom" type="button" className="btn btn-dark w-100" onClick={() => void page.exportExcel()} disabled={exporting || empty}>
              <Download size={16} /> {exporting ? 'Memproses…' : 'Export Excel'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
