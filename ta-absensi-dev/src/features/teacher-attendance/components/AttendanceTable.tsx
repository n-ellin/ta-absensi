import { Lock, Pencil, Plus } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { NotePopover } from "@/components/ui/NotePopover";
import { Table } from "@/components/ui/Table";
import type { AttRow } from "../data/dummy";
import type { useAdminAttendance } from "../hooks/useAdminAttendance";
import { StatusBadge } from "./parts";

type Note = ReturnType<typeof useAdminAttendance>["note"];

function NoteCell({ row, note, disabled }: { row: AttRow; note: Note; disabled: boolean }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const open = note.editing === row.id;
  return (
    <>
      <Button
        ref={trigger}
        variant="custom"
        type="button"
        className="ta-note-btn"
        title={disabled ? "Catat kehadirannya dulu sebelum menambah keterangan" : "Ubah keterangan"}
        aria-label={`Ubah keterangan ${row.scheduled}, ${row.date} ${row.time}: ${row.note === "—" ? "kosong" : row.note}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => note.open(row)}
      >
        <span className="text-truncate">{row.note}</span>
        <Pencil size={14} className="flex-shrink-0" />
      </Button>
      {open && (
        <NotePopover
          anchorRef={trigger}
          label="Keterangan"
          hint="Tidak mengubah status"
          value={note.draft}
          onChange={note.setDraft}
          onSave={() => void note.save(row.id)}
          onClose={note.cancel}
          saving={note.saving}
        />
      )}
    </>
  );
}

export function AttendanceTable({ rows, note, demo, onDetail, onCorrect }: {
  rows: AttRow[];
  note: Note;
  demo: boolean;
  onDetail: (row: AttRow) => void;
  onCorrect: (row: AttRow) => void;
}) {
  return (
    <div className="ta-table-wrap">
      <Table className="ta-table">
        <thead>
          <tr>
            <th>Tanggal</th><th>Jam</th><th>Kelas</th><th>Guru terjadwal</th><th>Guru terkonfirmasi</th><th>Status</th><th>Keterangan</th>
            <th className="ta-table__aksi">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="text-nowrap">{r.date}</td>
              <td className="text-nowrap">{r.time}</td>
              <td className="text-nowrap fw-medium">{r.cls}</td>
              <td>{r.scheduled}</td>
              <td>
                {r.confirmed}{" "}
                {r.status === "Pengganti" && <span className="ta-pill ta-pill--pengganti">Pengganti</span>}
              </td>
              <td><StatusBadge status={r.status} selfConfirm={r.selfConfirm} /></td>
              <td className="ta-table__note">
                <NoteCell row={r} note={note} disabled={!demo && r.id < 0} />
              </td>
              <td className="ta-table__aksi">
                <div className="d-inline-flex align-items-center gap-2">
                  <Button variant="custom" type="button" className="ta-btn ta-btn--outline ta-btn--sm" onClick={() => onDetail(r)}>Detail</Button>
                  <Button variant="custom" type="button" className="ta-btn ta-btn--amber ta-btn--sm" onClick={() => onCorrect(r)}>
                    {r.status === "Belum Tercatat" ? <><Plus size={13} /> Catat Manual</> : <><Lock size={12} /> Koreksi Status</>}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
