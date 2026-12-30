import type { Entry } from "../journalData";
import { formatJournalDate, formatJournalTime } from "../utils/journal";
import { SubstituteNote } from "./JournalBadges";

export function JournalMetaCard({ entry, showTeachers }: { entry: Entry; showTeachers: boolean }) {
  return (
    <div className="journal-meta-card">
      <div className="journal-meta-grid">
        <div><span>Tanggal</span><strong>{formatJournalDate(entry.date, true)}</strong></div>
        <div><span>Jam</span><strong>{formatJournalTime(entry)}</strong></div>
        <div><span>Kelas</span><strong>{entry.class?.name || "—"}</strong></div>
        <div><span>Mata pelajaran</span><strong>{entry.subject?.name || "—"}</strong></div>
        {showTeachers && (
          <>
            <div className="journal-meta-wide"><span>Guru terjadwal</span><strong>{entry.teacher?.name || "—"}</strong></div>
            <div className="journal-meta-wide"><span>Guru pengganti</span><strong>{entry.substitute_teacher?.name || "—"}</strong></div>
          </>
        )}
      </div>
      {!showTeachers && <SubstituteNote entry={entry} detailed />}
    </div>
  );
}
