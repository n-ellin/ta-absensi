import { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { useDrawer } from "@/features/teacher-attendance/hooks/useDrawer";
import type { Entry } from "../journalData";
import { countJournals, formatJournalDate, formatJournalTime, journalStatus } from "../utils/journal";
import { CorrectionNote, StatusBadge, StatusCounts, SubstituteBadge } from "./JournalBadges";

const PER_PAGE = 5;

export function JournalTeacherDrawer({ range, entries, busy, onDownload, onClose }: {
  range: { start: string; end: string };
  entries: Entry[];
  busy: boolean;
  onDownload: (entry: Entry) => void;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const { cls, dismiss } = useDrawer(onClose);
  const title = `Detail Jurnal — ${entries[0]?.teacher?.name ?? "Guru"}`;
  const offset = (page - 1) * PER_PAGE;
  const visible = entries.slice(offset, offset + PER_PAGE);

  return createPortal(
    <div className={`journal-drawer-backdrop presence-backdrop ${cls}`} role="dialog" aria-modal="true" aria-label={title} onClick={() => dismiss()}>
      <aside className={`journal-drawer presence-drawer ${cls}`} onClick={(e) => e.stopPropagation()}>
        <div className="journal-drawer-head">
          <Button variant="custom" type="button" className="journal-drawer-back" autoFocus onClick={() => dismiss()}>
            <ArrowLeft size={18} /> <span>Kembali</span>
          </Button>
          <h3>{title}</h3>
          <p>{formatJournalDate(range.start)} — {formatJournalDate(range.end)} · {entries.length} jadwal pelajaran efektif</p>
          <StatusCounts counts={countJournals(entries)} />
        </div>

        <div className="journal-drawer-body">
          {visible.map((r) => (
            <div key={r.schedule_id} className="journal-drawer-card">
              <div className="journal-drawer-card-top">
                <span className="journal-drawer-date">{formatJournalDate(r.date)} · {formatJournalTime(r)}</span>
                <StatusBadge status={journalStatus(r)} />
              </div>
              <div className="journal-drawer-card-main">
                <div>
                  <strong>{r.subject?.name} · {r.class?.name}</strong>
                  <p>{r.journal?.materi || "—"}</p>
                </div>
                {r.journal && (
                  <Button variant="outline" aria-label="Unduh jurnal" disabled={busy} onClick={() => onDownload(r)}>
                    <Download size={14} />
                  </Button>
                )}
              </div>
              <CorrectionNote entry={r} />
              {r.substitute_teacher && (
                <div className="journal-sub-note"><SubstituteBadge /> <span>Dikerjakan oleh {r.substitute_teacher.name}</span></div>
              )}
            </div>
          ))}
        </div>

        <div className="journal-drawer-foot">
          <Pagination page={page} pages={Math.max(1, Math.ceil(entries.length / PER_PAGE))} total={entries.length} offset={offset} shown={visible.length} unit="jadwal" onPage={setPage} />
        </div>
      </aside>
    </div>,
    document.body,
  );
}
