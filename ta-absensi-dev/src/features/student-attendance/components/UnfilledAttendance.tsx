import { ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import type { ScheduleResponse } from '../interface';
import { formatShortDate, formatTime } from '../utils';
import { SectionCard } from './SectionCard';

/** Jadwal yang sudah dikonfirmasi lewat scan, tetapi form absensinya ditinggalkan sebelum disimpan. */
export function UnfilledAttendance({ data, error, retry }: { data?: ScheduleResponse[]; error?: string; retry: () => void }) {
  if (error) {
    return (
      <Alert variant="danger" action={{ label: 'Coba lagi', onClick: retry }}>Daftar absensi yang belum diisi gagal dimuat.</Alert>
    );
  }
  if (!data?.length) return null;
  return (
    <SectionCard icon={<ClipboardList size={18} />} title="Absensi belum diisi">
      <ul className="list-unstyled d-grid gap-3 mb-0">
        {data.map((slot) => (
          <li key={slot.id} className="d-flex align-items-center justify-content-between gap-3">
            <div>
              <div className="fw-medium">{slot.class?.name ?? '-'} · {slot.subject?.name ?? '-'}</div>
              <div className="small text-secondary">{formatShortDate(slot.date)}, {formatTime(slot.start_time)}-{formatTime(slot.end_time)}</div>
            </div>
            <Link to={`/attendance/checklist/${slot.id}`} className="btn btn-dark flex-shrink-0">Isi Absensi</Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}
