import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Download, Loader2, Pencil } from "lucide-react";
import { StateBox } from "@/components/ui/StateBox";
import { useToast } from "@/components/ui/Toast";
import { ATT_ROWS, STATUS_OPTIONS, type AttRow } from "../data/dummy";
import { CorrectionModal, DetailDrawer, type ModalVariant } from "../components/AdminDialogs";
import { PageHeader, StatusBadge } from "../components/parts";

type ListState = "default" | "loading" | "empty" | "error";
type ExportState = "" | "preparing" | "empty" | "background" | "saved";

export default function AdminAttendancePage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast((s) => s.show);
  const listState = (params.get("state") ?? "default") as ListState;
  const [from, setFrom] = useState(params.get("range") === "invalid" ? "2026-12-08" : "2026-12-01");
  const [to, setTo] = useState(params.get("range") === "invalid" ? "2026-12-01" : "2026-12-08");
  const [status, setStatus] = useState("Semua");
  const [selfOnly, setSelfOnly] = useState(false);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState<number | null>(params.get("inline") ? 4 : null);
  const [draft, setDraft] = useState("Sakit, surat menyusul");
  const [drawerId, setDrawerId] = useState<number | null>(params.get("drawer") ? Number(params.get("drawer")) : null);
  const [modal, setModal] = useState<{ id: number; variant: ModalVariant } | null>(
    params.get("modal") ? { id: params.get("modal") === "manual" || params.get("modal") === "manual-recorded" ? 1 : 4, variant: params.get("modal") as ModalVariant } : null,
  );
  const [exp, setExp] = useState<ExportState>((params.get("export") as ExportState) ?? "");
  const [rows, setRows] = useState<AttRow[]>(ATT_ROWS);
  const [tick, setTick] = useState(0);

  const invalidRange = from > to;
  const visible = useMemo(
    () => rows.filter((r) => (status === "Semua" || r.status === status) && (!selfOnly || r.selfConfirm)),
    [rows, status, selfOnly],
  );
  const shown = listState === "empty" ? [] : visible;
  const drawerRow = rows.find((r) => r.id === drawerId);
  const modalRow = rows.find((r) => r.id === modal?.id);
  const fmt = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

  const setState = (s: string) => setParams((p) => { p.set("state", s); return p; });

  const doExport = () => {
    if (!shown.length) return setExp("empty");
    setExp("preparing");
    setTimeout(() => setExp("saved"), 1200);
  };

  const saveNote = (id: number) => {
    setNotes((n) => ({ ...n, [id]: draft }));
    setEditing(null);
    toast("Perubahan keterangan tersimpan");
  };

  return (
    <div>
      <PageHeader
        title="Kehadiran Guru"
        subtitle="Pantau dan koreksi kehadiran guru di seluruh kelas"
        actions={
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={doExport} disabled={exp === "preparing"}>
            {exp === "preparing" ? <Loader2 size={16} className="spinner-border spinner-border-sm border-0" /> : <Download size={16} />}
            {exp === "preparing" ? "Menyiapkan file…" : "Export Excel"}
          </button>
        }
      />

      {exp === "saved" && <Banner variant="success" onClose={() => setExp("")}>File tersimpan di Unduhan <button className="btn btn-link btn-sm p-0 ms-2">Buka Folder</button></Banner>}
      {exp === "empty" && <Banner variant="warning" onClose={() => setExp("")}><b>Tidak ada data pada rentang ini untuk diekspor</b> — Ubah rentang tanggal atau filter, lalu coba lagi.</Banner>}
      {exp === "background" && <Banner variant="info" onClose={() => setExp("")}><b>Sedang memproses export</b> — Anda akan menerima notifikasi begitu selesai. Tautan unduh muncul di notifikasi.</Banner>}

      <div className="bg-white border rounded-3 p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-6 col-lg-4">
            <label className="form-label small fw-semibold mb-1">Rentang tanggal</label>
            <div className="input-group">
              <input type="date" className={`form-control ${invalidRange ? "is-invalid" : ""}`} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Dari tanggal" />
              <span className="input-group-text">—</span>
              <input type="date" className={`form-control ${invalidRange ? "is-invalid" : ""}`} value={to} onChange={(e) => setTo(e.target.value)} aria-label="Sampai tanggal" />
            </div>
            {invalidRange ? <div className="text-danger small mt-1">Rentang tanggal tidak valid</div> : <div className="small text-secondary mt-1">{fmt(from)} — {fmt(to)}</div>}
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label small fw-semibold mb-1">Guru</label>
            <select className="form-select" aria-label="Guru"><option>Semua</option><option>Rina Marlina</option><option>Agus Setiawan</option></select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label small fw-semibold mb-1">Kelas</label>
            <select className="form-select" aria-label="Kelas"><option>Semua</option><option>XI RPL 1</option><option>X TKJ 1</option></select>
          </div>
          <div className="col-6 col-md-3 col-lg-2">
            <label className="form-label small fw-semibold mb-1">Status</label>
            <select className="form-select" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="col-12 col-lg-2">
            <div className="form-check form-switch">
              <input id="self" className="form-check-input" type="checkbox" role="switch" checked={selfOnly} onChange={(e) => setSelfOnly(e.target.checked)} />
              <label htmlFor="self" className="form-check-label small fw-semibold">Hanya Konfirmasi Mandiri</label>
            </div>
            <div className="text-secondary" style={{ fontSize: "0.75rem" }}>Audit baris yang dikonfirmasi sendiri oleh guru lewat kode cadangan</div>
          </div>
        </div>
      </div>

      <div className="bg-white border rounded-3 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0 small">
            <thead className="table-light">
              <tr><th>Tanggal</th><th>Jam</th><th>Kelas</th><th>Guru terjadwal</th><th>Guru terkonfirmasi</th><th>Status</th><th>Keterangan</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {listState === "default" && shown.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td><td>{r.time}</td><td>{r.cls}</td><td>{r.scheduled}</td><td>{r.confirmed}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td style={{ minWidth: 200 }}>
                    {editing === r.id ? (
                      <div>
                        <input className="form-control form-control-sm" autoFocus value={draft} aria-label="Keterangan"
                          onChange={(e) => setDraft(e.target.value)}
                          onKeyDown={(e) => { if (e.key === "Enter") saveNote(r.id); if (e.key === "Escape") setEditing(null); }} />
                        <div className="d-flex align-items-center justify-content-between mt-1">
                          <span className="text-secondary" style={{ fontSize: "0.7rem" }}>Tidak mengubah status · Enter simpan · Esc batal</span>
                          <span className="d-flex gap-1">
                            <button className="btn btn-sm btn-outline-secondary py-0" onClick={() => setEditing(null)}>Batal</button>
                            <button className="btn btn-sm btn-dark py-0" onClick={() => saveNote(r.id)}>Simpan</button>
                          </span>
                        </div>
                      </div>
                    ) : (
                      <button className="btn btn-link btn-sm text-start p-0 text-decoration-none text-body" title="Tambah keterangan"
                        onClick={() => { setDraft(notes[r.id] ?? (r.note === "—" ? "" : r.note)); setEditing(r.id); }}>
                        {notes[r.id] ?? r.note} <Pencil size={12} className="text-secondary ms-1" />
                      </button>
                    )}
                  </td>
                  <td className="text-nowrap">
                    <button className="btn btn-link btn-sm" onClick={() => setDrawerId(r.id)}>Detail</button>
                    <button className="btn btn-link btn-sm" onClick={() => setModal({ id: r.id, variant: r.status === "Belum Tercatat" ? "manual" : "default" })}>
                      {r.status === "Belum Tercatat" ? "Catat Manual" : "Koreksi Status"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-3">
          {listState === "loading" && <StateBox kind="loading" />}
          {listState === "error" && <StateBox kind="error" text="Gagal memuat data. Periksa koneksi, lalu coba lagi." onRetry={() => setState("default")} />}
          {listState === "empty" || (listState === "default" && !shown.length) ? (
            <StateBox kind="empty" text="Belum ada data kehadiran guru pada rentang tanggal ini. Ubah rentang tanggal atau filter untuk melihat data lain." />
          ) : null}
          {listState === "default" && shown.length > 0 && (
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 small text-secondary">
              <span>Menampilkan 1 sampai {shown.length} dari 312 data</span>
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-secondary" disabled>Sebelumnya</button>
                {["1", "2", "3", "4", "5", "…", "32"].map((n) => <button key={n} className={`btn btn-outline-secondary ${n === "1" ? "active" : ""}`}>{n}</button>)}
                <button className="btn btn-outline-secondary">Berikutnya</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {drawerRow && !modal && (
        <DetailDrawer row={drawerRow} onClose={() => setDrawerId(null)}
          onCorrect={() => { setModal({ id: drawerRow.id, variant: drawerRow.status === "Belum Tercatat" ? "manual" : "default" }); setDrawerId(null); }} />
      )}
      {modal && modalRow && (
        <CorrectionModal key={`${modal.id}-${modal.variant}-${tick}`} row={modalRow} variant={modal.variant}
          onClose={() => setModal(null)}
          onReload={() => { setModal(null); setTick((t) => t + 1); }}
          onSave={(st, reason) => {
            setRows((rs) => rs.map((r) => r.id === modalRow.id ? { ...r, status: st as AttRow["status"], note: reason } : r));
            setModal(null);
            toast("Kehadiran guru tersimpan");
          }} />
      )}
    </div>
  );
}

function Banner({ variant, children, onClose }: { variant: "success" | "warning" | "info"; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className={`alert alert-${variant} py-2 d-flex justify-content-between align-items-center small`} role="status">
      <span>{children}</span>
      <button className="btn-close" aria-label="Tutup" onClick={onClose} />
    </div>
  );
}
