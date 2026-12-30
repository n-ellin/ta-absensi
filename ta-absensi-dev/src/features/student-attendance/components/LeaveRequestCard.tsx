import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import type { LeaveRequestResponse, LeaveRequestStatus } from '../interface';
import { fileUrl, formatDateId, formatPeriod, LEAVE_TYPE_LABEL, minutesUntilLeaveDeadline } from '../utils';
import { SectionCard } from './SectionCard';
import { LeaveStatusBadge } from './StatusBadge';

const RESULT: Record<LeaveRequestStatus, { variant: 'warning' | 'success' | 'danger'; text: (day: string) => string }> = {
  draft: { variant: 'warning', text: () => 'Menunggu ditinjau Wali Kelas.' },
  disetujui: { variant: 'success', text: (day) => `Absensi Anda pada jadwal pelajaran (dan kegiatan sekolah bila ada) ${day} sudah tercatat sesuai pengajuan.` },
  ditolak: { variant: 'danger', text: (day) => `Pengajuan ditolak. Jam pelajaran ${day} yang belum tercatat Hadir ditandai Alpha.` },
};

const scrollIntoView = (card: HTMLDivElement | null) => card?.scrollIntoView({ block: 'center' });

type Props = { item: LeaveRequestResponse; isToday?: boolean; onClose?: () => void };

/** Rincian satu pengajuan: pengajuan hari ini, atau yang dibuka dari notifikasi (`onClose`). */
export function LeaveRequestCard({ item, isToday = false, onClose }: Props) {
  const result = RESULT[item.status];
  return (
    <div ref={onClose && scrollIntoView}>
      <SectionCard icon={<FileText size={18} />} title={`${LEAVE_TYPE_LABEL[item.type]}, ${item.start_time || item.end_date ? formatPeriod(item) : formatDateId(item.date)}`} aside={<LeaveStatusBadge status={item.status} />}>
        <Alert variant={result.variant}>{result.text(isToday ? 'hari ini' : 'pada tanggal itu')}</Alert>
        <p className="small my-3">Keterangan: {item.reason || '-'}</p>
        <div className="d-flex flex-wrap align-items-center gap-3">
          {item.evidence_file_url && <a className="small" href={fileUrl(item.evidence_file_url)} target="_blank" rel="noreferrer">Lihat bukti</a>}
          {isToday && item.status === 'ditolak' && minutesUntilLeaveDeadline() > 0 && (
            <>
              <Link to="/leave-requests/new" className="btn btn-dark">Ajukan Ulang</Link>
              <span className="small text-secondary">Dapat diajukan ulang sebelum pukul 09.00</span>
            </>
          )}
          {onClose && <Button variant="custom" className="btn btn-outline-secondary" onClick={onClose}>Tutup</Button>}
        </div>
      </SectionCard>
    </div>
  );
}
