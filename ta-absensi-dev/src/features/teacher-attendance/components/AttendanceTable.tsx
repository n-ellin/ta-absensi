import { Lock, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Table } from "@/components/ui/Table";
import type { AttRow } from "../data/dummy";
import type { useAdminAttendance } from "../hooks/useAdminAttendance";
import { StatusBadge } from "./parts";

type Note = ReturnType<typeof useAdminAttendance>["note"];

function NoteEditor({ id, note }: { id: number; note: Note }) {
  return (
    <div>
      <Input
        containerClassName="mb-1"
        autoFocus
        value={note.draft}
        aria-label="Keterangan"
        onChange={(e) => note.setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !note.saving) void note.save(id);
          if (e.key === "Escape") note.cancel();
        }}
      />
      <div className="ta-note-hint">Tidak mengubah status</div>
      <div className="ta-note-hint mb-1">Enter simpan · Esc batal</div>
      <div className="d-flex justify-content-end gap-1">
        <Button variant="custom" type="button" className="btn btn-sm" onClick={note.cancel}>Batal</Button>
        <Button variant="custom" type="button" className="btn btn-sm btn-dark" disabled={note.saving} onClick={() => void note.save(id)}>
          {note.saving ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>
    </div>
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
                {note.editing === r.id ? <NoteEditor id={r.id} note={note} /> : (
                  <Button variant="custom" type="button" className="ta-note-btn" title={r.id < 0 ? "Catat kehadirannya dulu sebelum menambah keterangan" : "Tambah keterangan"} disabled={!demo && r.id < 0} onClick={() => note.open(r)}>
                    <span className="text-truncate">{r.note}</span>
                    <Pencil size={14} className="flex-shrink-0" />
                  </Button>
                )}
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
