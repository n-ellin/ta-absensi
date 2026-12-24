import type { AttendanceStatus, LeaveRequestStatus, PermissionLetterType } from '../interface';
import { LETTER_TYPE_LABEL, STATUS_BADGE_CLASS, STATUS_LABEL } from '../utils';

export function StatusBadge({ status }: { status: AttendanceStatus }) {
  return <span className={`badge ${STATUS_BADGE_CLASS[status]}`}>{STATUS_LABEL[status]}</span>;
}

const LEAVE: Record<LeaveRequestStatus, { label: string; tone: AttendanceStatus }> = {
  draft: { label: 'Draft', tone: 'sakit' },
  disetujui: { label: 'Disetujui', tone: 'hadir' },
  ditolak: { label: 'Ditolak', tone: 'alpha' },
};

export function LeaveStatusBadge({ status }: { status: LeaveRequestStatus }) {
  return <span className={`badge ${STATUS_BADGE_CLASS[LEAVE[status].tone]}`}>{LEAVE[status].label}</span>;
}

export function LetterTypeBadge({ type }: { type: PermissionLetterType }) {
  return <span className={`badge ${STATUS_BADGE_CLASS[type === 'dispensasi' ? 'dispensasi' : 'sakit']}`}>{LETTER_TYPE_LABEL[type]}</span>;
}
