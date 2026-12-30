import { ArrowLeftRight, CheckCircle2, Clock, FilePlus2, MinusCircle, Pencil } from "lucide-react";
import { useAuthStore } from "@/core/store/authStore";
import type { Entry } from "../journalData";
import type { JournalStatus } from "../utils/journal";

const STATUS = {
  filled: { icon: CheckCircle2, label: "Terisi" },
  pending: { icon: Clock, label: "Belum Diisi" },
  missed: { icon: MinusCircle, label: "Tidak Mengisi Jurnal" },
};

export function StatusBadge({ status }: { status: JournalStatus }) {
  const { icon: Icon, label } = STATUS[status];
  return <span className={`journal-badge journal-badge--${status}`}><Icon size={13} /> {label}</span>;
}

export function StatusCounts({ counts }: { counts: Record<JournalStatus, number> }) {
  return (
    <div className="journal-summary-stats">
      {(["filled", "pending", "missed"] as const).map((status) => (
        <div key={status} className="journal-stat-item"><StatusBadge status={status} /> <span>{counts[status]}</span></div>
      ))}
    </div>
  );
}

export function CorrectionBadge({ entry }: { entry: Entry }) {
  if (!entry.journal?.correction_reason) return null;
  return (
    <span className="journal-badge journal-badge--corrected">
      {entry.journal.is_manual ? <><FilePlus2 size={13} /> Diisi Manual oleh Admin</> : <><Pencil size={13} /> Dikoreksi oleh Admin</>}
    </span>
  );
}

export function CorrectionNote({ entry }: { entry: Entry }) {
  if (!entry.journal?.correction_reason) return null;
  return (
    <div className="journal-correction-callout">
      <CorrectionBadge entry={entry} />
      <p>Alasan koreksi: {entry.journal.correction_reason}</p>
    </div>
  );
}

export function SubstituteBadge() {
  return <span className="journal-badge journal-badge--sub"><ArrowLeftRight size={13} /> Guru Pengganti</span>;
}

/** Keterangan pengganti dari sisi guru yang sedang masuk: ia menggantikan, atau ia digantikan. */
export function SubstituteNote({ entry, detailed = false }: { entry: Entry; detailed?: boolean }) {
  const user = useAuthStore((s) => s.user?.id);
  if (!entry.substitute_teacher) return null;
  if (entry.substitute_teacher.user_id === user)
    return (
      <span className="journal-sub-note">
        <SubstituteBadge />
        {detailed && <span>Menggantikan {entry.teacher?.name ?? "—"}</span>}
      </span>
    );
  return (
    <span className="journal-sub-teacher">
      <ArrowLeftRight size={13} /> <span>Diisi oleh Guru Pengganti: {entry.substitute_teacher.name}</span>
    </span>
  );
}
