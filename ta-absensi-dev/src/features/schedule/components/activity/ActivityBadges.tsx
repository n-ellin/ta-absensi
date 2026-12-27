import { CircleAlert, CircleCheck, CircleX, Clock, FileText, Pencil, ShieldAlert, User, Zap, type LucideIcon } from "lucide-react";
import type { AttendanceStatus } from "@/features/student-attendance/interface";
import { STATUS_BADGE_CLASS, STATUS_LABEL } from "@/features/student-attendance/utils";

const STATUS_ICON: Record<AttendanceStatus, LucideIcon> = {
  hadir: CircleCheck,
  izin: FileText,
  sakit: CircleAlert,
  alpha: CircleX,
  dispensasi: ShieldAlert,
};
const NEUTRAL = STATUS_BADGE_CLASS.dispensasi;
const EMPTY = "rounded-pill border fw-medium bg-white text-dark";

export function ActivityBadge({ icon: Icon, className, children }: { icon: LucideIcon; className: string; children: string }) {
  return (
    <span className={`badge activity-badge ${className}`}>
      <Icon size={12} aria-hidden="true" /> {children}
    </span>
  );
}

export function StatusBadge({ status, emptyText = "Belum diabsen" }: { status: AttendanceStatus | null; emptyText?: string }) {
  return status ? (
    <ActivityBadge icon={STATUS_ICON[status]} className={STATUS_BADGE_CLASS[status]}>{STATUS_LABEL[status]}</ActivityBadge>
  ) : (
    <ActivityBadge icon={Clock} className={EMPTY}>{emptyText}</ActivityBadge>
  );
}

const SOURCE_ICON: Record<string, LucideIcon> = { auto_from_leave_request: Zap, auto_from_dispensation: Zap, manual_correction: Pencil };

export function SourceBadge({ source, label }: { source: string; label: string }) {
  return <ActivityBadge icon={SOURCE_ICON[source] ?? User} className={NEUTRAL}>{label}</ActivityBadge>;
}

export function ProgressBadge({ filled, total }: { filled: number; total: number }) {
  const done = total > 0 && filled >= total;
  return (
    <ActivityBadge icon={done ? CircleCheck : Clock} className={STATUS_BADGE_CLASS[done ? "hadir" : "sakit"]}>
      {`${filled}/${total} terisi`}
    </ActivityBadge>
  );
}

/** Asal isian pada form ceklis: dari izin/sakit, koreksi, isian wali, atau belum ada. */
export function EntrySource({ source, outcome, filled }: { source: string | null; outcome: string | null; filled: boolean }) {
  const fromLeave = source === "auto_from_leave_request" || (!source && filled);
  if (fromLeave && outcome === "approved")
    return <ActivityBadge icon={Zap} className={STATUS_BADGE_CLASS.izin}>Dari Izin/Sakit Disetujui</ActivityBadge>;
  if (fromLeave && outcome === "rejected")
    return <ActivityBadge icon={CircleX} className={STATUS_BADGE_CLASS.alpha}>Dari Pengajuan Ditolak (Alpha)</ActivityBadge>;
  if (source === "auto_from_dispensation")
    return <ActivityBadge icon={Zap} className={STATUS_BADGE_CLASS.dispensasi}>Dari Dispensasi Disetujui</ActivityBadge>;
  if (source === "manual_correction")
    return <SourceBadge source={source} label="Dikoreksi Admin/Waka" />;
  return <span className="activity-muted">{source ? "Manual Wali Kelas" : filled ? "Belum disimpan" : "Belum diisi"}</span>;
}

export function ActivityProgress({ filled, total }: { filled: number; total: number }) {
  const done = total > 0 && filled >= total;
  return (
    <span className="activity-progress" aria-hidden="true">
      <span className={done ? "is-done" : ""} style={{ width: `${total ? Math.min(100, (filled / total) * 100) : 0}%` }} />
    </span>
  );
}
