import { Pagination } from '@/components/ui/Pagination';
import { StateBox } from '@/components/ui/StateBox';
import type { useDispensations } from '../hooks/useDispensations';
import type { DispensationResponse } from '../interface/dispensation';
import { fileUrl, formatPeriod } from '../utils';
import { LeaveStatusBadge } from './StatusBadge';

type Props = { list: ReturnType<typeof useDispensations>; title: (item: DispensationResponse) => string; emptyText: string };

export function DispensationItems({ list: { data, error, retry, change }, title, emptyText }: Props) {
  if (error) return <StateBox kind="error" text={error} onRetry={retry} />;
  if (!data) return <StateBox kind="loading" />;
  if (!data.items.length) return <StateBox kind="empty" text={emptyText} />;
  return (
    <>
      <ul className="list-group list-group-flush">
        {data.items.map((item) => (
          <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-3 px-0">
            <div className="me-auto">
              <div className="small fw-medium">{title(item)}</div>
              <div className="small text-secondary">{formatPeriod(item)}{!item.start_time && ' · Sehari penuh'}</div>
            </div>
            {item.evidence_file_url && <a className="small text-nowrap" href={fileUrl(item.evidence_file_url)} target="_blank" rel="noreferrer">Lihat surat</a>}
            <LeaveStatusBadge status={item.status} />
          </li>
        ))}
      </ul>
      {data.meta.total_pages > 1 && (
        <Pagination
          page={data.meta.page} pages={data.meta.total_pages} total={data.meta.total}
          offset={(data.meta.page - 1) * data.meta.limit} shown={data.items.length} unit="dispensasi" onPage={(page) => change({ page })}
        />
      )}
    </>
  );
}
