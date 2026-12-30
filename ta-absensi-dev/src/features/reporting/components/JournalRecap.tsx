import { Button } from "@/components/ui/Button";
import { Table } from "@/components/ui/Table";
import type { useJournals } from "../hooks/useJournals";
import { StatusCounts } from "./JournalBadges";

type Journals = ReturnType<typeof useJournals>;

function Progress({ percent }: { percent: number }) {
  return (
    <div className="journal-progress">
      <div className={`journal-progress-bar journal-progress-bar--${percent >= 85 ? "good" : "warn"}`} style={{ width: `${percent}%` }} />
    </div>
  );
}

export function JournalSummary({ summary }: { summary: Journals["summary"] }) {
  return (
    <div className="journal-summary-card">
      <div className="journal-summary-row">
        <div className="journal-summary-big">
          <strong>{summary.percent}%</strong>
          <span>kelengkapan jurnal</span>
        </div>
        <div className="journal-summary-mid">
          <span>{summary.percent}% jurnal terisi dari {summary.total} jadwal pelajaran efektif</span>
          <Progress percent={summary.percent} />
        </div>
        <StatusCounts counts={summary} />
      </div>
      <p className="journal-summary-note">
        Kalkulasi hanya mencakup jadwal pelajaran hari efektif (jadwal kegiatan sekolah dan hari libur dikecualikan otomatis).
      </p>
    </div>
  );
}

const HEADS = ["Guru", "Persentase kelengkapan", "Terisi", "Belum Diisi", "Tidak Mengisi Jurnal", "Aksi"];

export function JournalRecapTable({ groups, onOpen }: { groups: Journals["groups"]; onOpen: Journals["openGroup"] }) {
  return (
    <div className="scroll">
      <Table className="journal-table">
        <thead><tr>{HEADS.map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>
          {groups.map((g) => (
            <tr key={g.id}>
              <td>{g.name}</td>
              <td><div className="journal-pb"><Progress percent={g.percent} /> <span>{g.percent}%</span></div></td>
              <td>{g.filled}</td>
              <td>{g.pending}</td>
              <td>{g.missed}</td>
              <td><div className="journal-actions"><Button variant="outline" onClick={() => onOpen(g.id)}>Detail</Button></div></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
