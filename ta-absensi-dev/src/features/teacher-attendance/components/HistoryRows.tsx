import { Table } from "@/components/ui/Table";
import type { HistoryRow } from "../data/dummy";
import { StatusBadge } from "./parts";

export function HistoryTable({ rows }: { rows: HistoryRow[] }) {
  return (
    <div className="ta-table-wrap d-none d-md-block">
      <Table className="ta-table">
        <thead>
          <tr>
            <th>Tanggal</th><th>Jam</th><th>Kelas</th><th>Mata pelajaran</th><th>Peran mengajar</th><th>Status</th><th>Keterangan</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="text-nowrap">{r.date}</td>
              <td className="text-nowrap">{r.time}</td>
              <td className="fw-medium text-nowrap">{r.cls}</td>
              <td>{r.subject}</td>
              <td>{r.role}</td>
              <td><StatusBadge status={r.status} selfConfirm={r.selfConfirm} /></td>
              <td className="text-secondary">{r.note}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

export function HistoryCards({ rows }: { rows: HistoryRow[] }) {
  return (
    <div className="d-md-none d-flex flex-column gap-3">
      {rows.map((r, i) => (
        <div key={i} className="ta-qr-card ta-history-card">
          <div className="d-flex justify-content-between align-items-start gap-2">
            <span className="ta-fact__label">{r.date} · {r.time}</span>
            <StatusBadge status={r.status} selfConfirm={r.selfConfirm} />
          </div>
          <div className="fw-semibold">{r.subject} · {r.cls}</div>
          {r.status === "Guru Pengganti" && <div className="ta-fact__label">{r.role}</div>}
          {r.note !== "—" && <div className="ta-fact__label">Keterangan: {r.note}</div>}
        </div>
      ))}
    </div>
  );
}
