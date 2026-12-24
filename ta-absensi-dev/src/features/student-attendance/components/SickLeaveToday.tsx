import type { ReactNode } from 'react';
import { ClipboardList } from 'lucide-react';
import type { LeaveRequestResponse } from '../interface';
import { STATUS_BADGE_CLASS, STATUS_LABEL } from '../utils';
import { LeaveStatusBadge } from './StatusBadge';
import { SectionCard } from './SectionCard';

type Props = {
  title?: string;
  items: LeaveRequestResponse[];
  emptyText?: string;
  action?: (item: LeaveRequestResponse) => ReactNode;
};

export function SickLeaveToday({
  title = 'Sedang Izin/Sakit Hari Ini', items, emptyText = 'Tidak ada pengajuan izin/sakit hari ini', action,
}: Props) {
  return (
    <SectionCard icon={<ClipboardList size={18} />} title={title}>
      {items.length === 0 ? (
        <p className="small text-secondary mb-0">{emptyText}</p>
      ) : (
        <ul className="list-group list-group-flush">
          {items.map((item) => (
            <li key={item.id} className="list-group-item bg-transparent d-flex align-items-center gap-2 px-0">
              <span className="small fw-medium me-auto">{item.student?.name ?? `#${item.student_id}`}</span>
              <span className={`badge ${STATUS_BADGE_CLASS[item.type]}`}>{STATUS_LABEL[item.type]}</span>
              <LeaveStatusBadge status={item.status} />
              {action?.(item)}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
