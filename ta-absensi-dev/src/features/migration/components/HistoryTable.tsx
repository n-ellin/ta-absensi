import { Table } from "@/components/ui/Table";
import type { MigrationRecord } from "../services/migrationService";
import { hasSpecialNotes, periodText, shortDateTime, TYPE_LABEL } from "../utils";

export function HistoryTable({ items, onOpen }: { items: MigrationRecord[]; onOpen: (id: number) => void }) {
  return (
    <div className="mg-table-wrap">
      <Table className="mg-table">
        <thead>
          <tr>
            <th>Tanggal &amp; Waktu</th>
            <th>Jenis</th>
            <th>Tahun Ajaran &amp; Semester</th>
            <th className="mg-table__count">Siswa Naik Kelas</th>
            <th className="mg-table__count">Siswa Lulus</th>
            <th className="mg-table__count">Kelas Baru Dibuat</th>
            <th>Pelaku</th>
          </tr>
        </thead>
        <tbody>
          {items.map((record) => (
            <tr key={record.id} className="is-clickable" onClick={() => onOpen(record.id)}>
              <td className="text-nowrap">
                {/* Kliknya ditangani baris; tombol ini supaya detail bisa dibuka dengan keyboard. */}
                <button type="button" className="mg-row-btn" aria-haspopup="dialog">
                  {shortDateTime(record.executed_at)}
                </button>
              </td>
              <td>
                <span className="mg-pill mg-pill--neutral">{TYPE_LABEL[record.type]}</span>
              </td>
              <td>{periodText(record)}</td>
              <td>{record.promoted_students_count}</td>
              <td>{record.graduated_students_count}</td>
              <td>{record.created_classes_count}</td>
              <td>
                <div className="mg-actor">
                  <span>{record.executed_by.name}</span>
                  {hasSpecialNotes(record.notes) && <span className="mg-pill mg-pill--s2">Ada Catatan</span>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
