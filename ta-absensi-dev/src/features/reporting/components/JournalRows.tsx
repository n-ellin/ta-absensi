import { ArrowLeftRight } from "lucide-react";
import { Table } from "@/components/ui/Table";
import type { Entry } from "../journalData";
import { formatJournalDate, formatJournalTime, journalStatus } from "../utils/journal";
import { JournalActions, type JournalActionProps } from "./JournalActions";
import { CorrectionBadge, StatusBadge, SubstituteNote } from "./JournalBadges";

type Props = JournalActionProps & { rows: Entry[] };

const TEACHER_HEADS = ["Tanggal", "Jam", "Kelas", "Mata pelajaran", "Materi", "Status", "Keterangan", "Aksi"];
const ADMIN_HEADS = ["Tanggal", "Guru (terjadwal / pengganti)", "Kelas", "Mata pelajaran", "Materi", "Status", "Aksi"];

function TeacherNote({ entry }: { entry: Entry }) {
  if (entry.journal?.correction_reason) return <CorrectionBadge entry={entry} />;
  return entry.substitute_teacher ? <SubstituteNote entry={entry} /> : <>—</>;
}

export function JournalTable({ rows, ...actions }: Props) {
  const { teacher } = actions.view;
  return (
    <div className={`scroll ${teacher ? "d-none d-md-block" : ""}`}>
      <Table className="journal-table">
        <thead>
          <tr>{(teacher ? TEACHER_HEADS : ADMIN_HEADS).map((h) => <th key={h}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.schedule_id}>
              <td>{formatJournalDate(r.date)}</td>
              {teacher ? (
                <td>{formatJournalTime(r)}</td>
              ) : (
                <td className="journal-wrap">
                  <div>{r.teacher?.name}</div>
                  {r.substitute_teacher && (
                    <div className="journal-sub-teacher">
                      <ArrowLeftRight size={12} /> <span>Pengganti: {r.substitute_teacher.name}</span>
                    </div>
                  )}
                </td>
              )}
              <td>{r.class?.name}</td>
              <td className="journal-wrap">{r.subject?.name}</td>
              <td className="journal-wrap">{r.journal?.materi || "—"}</td>
              <td>
                <div className="d-flex flex-column align-items-start gap-1">
                  <StatusBadge status={journalStatus(r)} />
                  {!teacher && <CorrectionBadge entry={r} />}
                </div>
              </td>
              {teacher && <td className="journal-wrap"><TeacherNote entry={r} /></td>}
              <td><JournalActions entry={r} {...actions} /></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

/** Tampilan HP untuk riwayat guru. */
export function JournalCards({ rows, ...actions }: Props) {
  return (
    <div className="d-md-none journal-cards">
      {rows.map((r) => (
        <article key={r.schedule_id} className="journal-drawer-card">
          <div className="journal-drawer-card-top">
            <span className="journal-drawer-date">{formatJournalDate(r.date)} · {formatJournalTime(r)}</span>
            <StatusBadge status={journalStatus(r)} />
          </div>
          <div className="journal-drawer-card-main">
            <div>
              <strong>{r.subject?.name} · {r.class?.name}</strong>
              <p>{r.journal?.materi || "—"}</p>
            </div>
          </div>
          <CorrectionBadge entry={r} />
          <SubstituteNote entry={r} />
          {journalStatus(r) !== "missed" && <JournalActions entry={r} {...actions} />}
        </article>
      ))}
    </div>
  );
}
