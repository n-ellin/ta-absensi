import { useCallback, useState } from 'react';
import { DetailButton } from '@/components/ui/ActionButtons';
import { Dropdown } from '@/components/ui/Dropdown';
import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import { Table } from '@/components/ui/Table';
import { useSessionRoles } from '@/core/session';
import { currentClassId, useMaster } from '@/features/master-data/data/store';
import { useSim } from '@/features/master-data/components/common';
import { ReportFilter } from '@/features/reporting/ReportFilter';
import { useData } from '@/features/reporting/shared';
import { StudentAttendanceService } from '../services/studentAttendanceService';
import './alphaWarnings.css';

const PAGE_SIZE = 20;
const STEPS = [
  { threshold: 3, from: 1 },
  { threshold: 5, from: 4 },
  { threshold: 9, from: 6 },
] as const;
const THRESHOLD_OPTIONS = STEPS.map((s) => ({ value: String(s.threshold), label: `${s.threshold} hari` }));

async function fetchWarnings(params: Parameters<typeof StudentAttendanceService.listAlphaWarnings>[0]) {
  const { data } = await StudentAttendanceService.listAlphaWarnings(params);
  return { items: data?.items ?? [], meta: data?.meta ?? { total: 0, total_pages: 1 } };
}

export default function AlphaWarningsPage() {
  const staff = useSessionRoles().some((r) => r === 'admin' || r.startsWith('waka_'));
  const [sim] = useSim();
  const { kelas, tahun, siswa } = useMaster();
  const [threshold, setThreshold] = useState<number>(3);
  const [classId, setClassId] = useState('');
  const [page, setPage] = useState(1);

  // Hanya Admin dan Waka Kurikulum yang bisa membaca tahun ajaran; peran lain mengambilnya dari kelas.
  const yearId = Number(tahun.find((t) => t.aktif)?.id) || kelas.find((k) => k.tahunAktif)?.yearId;
  const ready = sim !== 'loading';
  const allowed = staff || !!currentClassId({ kelas, siswa });

  const loadCounts = useCallback(
    () => Promise.all(STEPS.map(async (s) => (await fetchWarnings({
      threshold: s.threshold, academic_year_id: yearId, class_id: Number(classId) || undefined, limit: 1,
    })).meta.total)),
    [yearId, classId],
  );
  const loadList = useCallback(
    () => fetchWarnings({
      threshold, academic_year_id: yearId, class_id: Number(classId) || undefined, page, limit: PAGE_SIZE,
    }),
    [threshold, yearId, classId, page],
  );
  const counts = useData(loadCounts, ready && allowed);
  const { data, error, retry } = useData(loadList, ready && allowed);

  return (
    <div className="d-flex flex-column gap-3">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Peringatan Alpha</h1>
          <p className="page-header__subtitle">
            Siswa yang jumlah hari alpha-nya mencapai 3, 5, atau 9 hari pada tahun ajaran ini.
          </p>
        </div>
        {(allowed || staff) && (
          <div className="d-flex gap-2 flex-wrap">
            <Dropdown
              variant="filter"
              filterLabel="Ambang"
              value={String(threshold)}
              onChange={(v) => { setThreshold(Number(v)); setPage(1); }}
              options={THRESHOLD_OPTIONS}
            />
            {staff && (
              <ReportFilter list="classes" label="Kelas" value={classId} change={(id) => { setClassId(id); setPage(1); }} />
            )}
          </div>
        )}
      </div>

      {ready && !allowed ? (
        <StateBox kind="empty" text="Anda belum ditetapkan sebagai wali kelas. Hubungi Admin untuk penugasannya." />
      ) : (
        <>
          <div className="alpha-ruler" data-level={threshold} role="list" aria-label="Jumlah siswa per ambang hari alpha">
            {STEPS.map((step, i) => (
              <div
                key={step.threshold}
                className="alpha-ruler__step"
                data-active={threshold === step.threshold || undefined}
                role="listitem"
              >
                <span className="alpha-ruler__days" aria-hidden="true">
                  {Array.from({ length: step.threshold - step.from + 1 }, (_, day) => (
                    <i key={day} className={step.threshold <= threshold ? 'is-filled' : undefined} />
                  ))}
                </span>
                <span className="alpha-ruler__label">
                  <strong>{step.threshold} hari</strong>
                  {counts.data ? `${counts.data[i]} siswa` : counts.error ? '– siswa' : 'Memuat…'}
                </span>
              </div>
            ))}
          </div>
          <p className="alpha-note">
            Satu hari dihitung alpha bila lebih dari 75% jam pelajarannya alpha. Siswa tetap tercatat di sini
            walaupun absensinya dikoreksi setelah peringatan muncul.
          </p>

          {error ? (
            <StateBox kind="error" text={error} onRetry={() => { retry(); counts.retry(); }} />
          ) : !data ? (
            <StateBox kind="loading" />
          ) : (
            <div className="card border rounded-3 overflow-hidden" style={{ borderColor: 'var(--color-border-light)' }}>
              <Table
                data={data.items}
                rowKey={(row) => row.id}
                emptyText={`Tidak ada siswa yang mencapai ${threshold} hari alpha.`}
                columns={[
                  { key: 'siswa', header: 'Siswa', render: (row) => (
                    <>
                      <div className="fw-medium">{row.student?.name ?? '-'}</div>
                      <div className="small" style={{ color: 'var(--color-text-subtle)' }}>{row.student?.nisn ?? '-'}</div>
                    </>
                  ) },
                  { key: 'kelas', header: 'Kelas', render: (row) => kelas.find((k) => k.id === String(row.student?.class_id))?.nama ?? 'Tanpa kelas' },
                  { key: 'tanggal', header: `Mencapai ${threshold} hari pada`, render: (row) => new Date(row.triggered_at).toLocaleDateString('id-ID', { dateStyle: 'long' }) },
                  ...(staff ? [{ key: 'aksi', header: 'Aksi', render: (row: (typeof data.items)[number]) => (
                    <DetailButton size="sm" label="Lihat Siswa" to={`/data-master/siswa/${row.student_id}`} />
                  ) }] : []),
                ]}
              />
              <Pagination
                page={page}
                pages={data.meta.total_pages}
                onPage={setPage}
                total={data.meta.total}
                offset={(page - 1) * PAGE_SIZE}
                shown={data.items.length}
                unit="siswa"
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
