import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { SUBSTITUTE_TEACHERS, type AttRow } from "../data/dummy";
import { StatusBadge } from "./parts";

export type ModalVariant =
  | "default" | "filled" | "error" | "loading" | "stale" | "notfound"
  | "locked" | "absent" | "invalid-combo" | "manual" | "manual-recorded";

function seed(v: ModalVariant) {
  switch (v) {
    case "filled": case "stale": case "loading": case "invalid-combo":
      return { status: "Pengganti", sub: "Yusuf Hidayat", reason: "Bu Dewi izin sakit; kelas diisi Pak Yusuf sesuai konfirmasi Waka Kurikulum." };
    case "locked": case "manual": case "manual-recorded":
      return { status: "Hadir", sub: "", reason: v === "locked" ? "Bu Dewi hadir; konfirmasi QR belum sempat dilakukan karena kelas tanpa perangkat." : "Kelas tanpa perangkat dan tanpa Siswa Inti; guru hadir sesuai jadwal." };
    case "absent":
      return { status: "Tidak Hadir", sub: "", reason: "Guru tidak hadir dan tidak ada pengganti sesuai laporan Waka Kurikulum." };
    case "error":
      return { status: "Pengganti", sub: "", reason: "" };
    default:
      return { status: "", sub: "", reason: "" };
  }
}

export function CorrectionModal({ row, variant, onClose, onSave, onReload }: {
  row: AttRow; variant: ModalVariant; onClose: () => void;
  onSave: (status: string, reason: string) => void; onReload: () => void;
}) {
  const init = seed(variant);
  const [status, setStatus] = useState(init.status);
  const [sub, setSub] = useState(init.sub);
  const [reason, setReason] = useState(init.reason);
  const [touched, setTouched] = useState(variant === "error");
  const manual = variant.startsWith("manual") || row.status === "Belum Tercatat";
  const loading = variant === "loading";
  const reasonErr = touched && !reason.trim();
  const subErr = touched && status === "Pengganti" && !sub;
  const locked = status === "Hadir";
  const title = manual ? "Catat Manual Kehadiran Guru" : "Koreksi Status Kehadiran Guru";

  const submit = () => {
    setTouched(true);
    if (!reason.trim() || (status === "Pengganti" && !sub) || !status) return;
    onSave(status, reason);
  };

  if (variant === "notfound")
    return (
      <Shell onClose={onClose} title="Data tidak ditemukan">
        <p className="text-secondary small">Baris kehadiran ini mungkin sudah dihapus. Muat ulang halaman untuk melihat data terbaru.</p>
        <div className="d-flex gap-2 justify-content-end">
          <button className="btn btn-outline-secondary" onClick={onClose}>Tutup</button>
          <button className="btn btn-dark" onClick={onReload}>Muat ulang</button>
        </div>
      </Shell>
    );

  return (
    <Shell onClose={onClose} title={title}>
      <p className="text-secondary small">
        {manual ? "Slot ini belum tercatat. Pencatatan manual ditandai di riwayat." : "Perubahan ini mengubah data historis dan tercatat di riwayat."}
      </p>
      {variant === "stale" && (
        <div className="alert alert-warning py-2 small">Data telah diubah pihak lain, muat ulang halaman</div>
      )}
      {variant === "manual-recorded" && (
        <div className="alert alert-warning py-2 small">Kehadiran jadwal ini baru saja tercatat. Muat ulang halaman untuk melakukan koreksi.</div>
      )}
      {variant === "invalid-combo" && (
        <div className="alert alert-danger py-2 small">Kombinasi status dan guru terkonfirmasi tidak valid</div>
      )}
      <dl className="row small mb-3">
        {([["Tanggal", row.date], ["Jam", row.time], ["Kelas", row.cls], ["Guru terjadwal", row.scheduled], ["Mata pelajaran", row.subject]] as const).map(([k, v]) => (
          <div className="col-6 mb-2" key={k}><dt className="text-secondary fw-normal">{k}</dt><dd className="mb-0 fw-medium">{v}</dd></div>
        ))}
        <div className="col-6 mb-2"><dt className="text-secondary fw-normal">Status saat ini</dt><dd className="mb-0"><StatusBadge status={row.status} /></dd></div>
      </dl>
      <div className="mb-3">
        <label className="form-label small fw-semibold mb-1" htmlFor="st-new">Status baru</label>
        <select id="st-new" className="form-select" value={status} disabled={loading} onChange={(e) => setStatus(e.target.value)}>
          <option value="" disabled>Pilih status baru</option>
          <option>Hadir</option><option>Pengganti</option><option>Tidak Hadir</option>
        </select>
      </div>
      {status === "Pengganti" && (
        <div className="mb-3">
          <label className="form-label small fw-semibold mb-1" htmlFor="st-sub">Guru terkonfirmasi</label>
          <select id="st-sub" className={`form-select ${subErr ? "is-invalid" : ""}`} value={sub} disabled={loading} onChange={(e) => setSub(e.target.value)}>
            <option value="" disabled>Pilih guru</option>
            {SUBSTITUTE_TEACHERS.map((t) => <option key={t}>{t}</option>)}
          </select>
          {subErr ? <div className="invalid-feedback">Pilih guru pengganti yang berbeda dari guru terjadwal</div> : null}
        </div>
      )}
      {locked && (
        <div className="mb-3">
          <label className="form-label small fw-semibold mb-1">Guru terkonfirmasi</label>
          <input className="form-control" readOnly value={manual ? row.scheduled : row.scheduled} />
          <div className="text-secondary" style={{ fontSize: "0.75rem" }}>Terkunci otomatis sesuai guru terjadwal</div>
        </div>
      )}
      <div className="mb-2">
        <label className="form-label small fw-semibold mb-1" htmlFor="st-reason">Alasan koreksi (wajib)</label>
        <textarea id="st-reason" rows={3} className={`form-control ${reasonErr ? "is-invalid" : ""}`} placeholder="Jelaskan alasan koreksi"
          value={reason} disabled={loading} onChange={(e) => setReason(e.target.value)} />
        {reasonErr && <div className="invalid-feedback">Alasan koreksi wajib diisi</div>}
      </div>
      {status === "Tidak Hadir" && (
        <div className="small text-secondary mb-2"><AlertTriangle size={14} className="me-1" />Mengubah ke Tidak Hadir tidak menghapus absensi siswa yang sudah tercatat.</div>
      )}
      <div className="d-flex align-items-center justify-content-between mt-3">
        <span className="small text-secondary"><kbd>Esc</kbd> untuk menutup</span>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={onClose} disabled={loading}>Batal</button>
          <button className="btn btn-dark" onClick={submit} disabled={loading}>
            {loading ? "Menyimpan…" : manual ? "Simpan Pencatatan" : "Simpan Koreksi"}
          </button>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <>
      <div className="modal-backdrop fade show" />
      <div className="modal fade show d-block" role="dialog" aria-modal="true" onClick={onClose} onKeyDown={(e) => e.key === "Escape" && onClose()}>
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable" onClick={(e) => e.stopPropagation()}>
          <div className="modal-content border-0 shadow">
            <div className="modal-header">
              <h2 className="h6 fw-bold mb-0">{title}</h2>
              <button className="btn-close" aria-label="Tutup" onClick={onClose} />
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}

export function DetailDrawer({ row, onClose, onCorrect }: { row: AttRow; onClose: () => void; onCorrect: () => void }) {
  const items: [string, React.ReactNode][] = [
    ["Status", <>
      <StatusBadge status={row.status} />
      {row.selfConfirm && <span className="badge bg-secondary-subtle text-secondary-emphasis ms-1">Konfirmasi Mandiri</span>}
    </>],
    ["Guru terjadwal", row.scheduled],
    ["Guru terkonfirmasi", row.confirmed],
    ["Metode konfirmasi", row.method ?? "—"],
    ["Konfirmasi mandiri", row.selfConfirm ? "Ya — guru mengonfirmasi dirinya sendiri" : "Tidak"],
    ["Waktu konfirmasi", row.confirmedAt ?? "—"],
    ["Pembangkit QR", row.qrBy ?? "—"],
    ["Keterangan", row.note],
    ["Alasan koreksi", "—"],
  ];
  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} />
      <aside className="position-fixed top-0 end-0 bottom-0 bg-white shadow p-4 overflow-auto" style={{ width: 420, maxWidth: "100%", zIndex: 1055 }} aria-label="Detail Kehadiran Guru">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h2 className="h5 fw-bold mb-1">Detail Kehadiran Guru</h2>
            <p className="small text-secondary mb-0">{row.date} · {row.time} · {row.cls}</p>
          </div>
          <button className="btn btn-sm" aria-label="Tutup" onClick={onClose}><X size={18} /></button>
        </div>
        <dl className="mb-3">
          {items.map(([k, v]) => (
            <div key={k} className="mb-2"><dt className="small text-secondary fw-normal">{k}</dt><dd className="mb-0 fw-medium">{v}</dd></div>
          ))}
        </dl>
        <h3 className="small fw-bold">Riwayat koreksi</h3>
        <p className="small text-secondary">Belum ada koreksi status pada data ini.</p>
        <button className="btn btn-dark w-100" onClick={onCorrect}>Koreksi Status</button>
      </aside>
    </>
  );
}
