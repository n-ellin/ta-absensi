import { useState } from "react";
import { AlertTriangle, History, Lock, X } from "lucide-react";
import { SUBSTITUTE_TEACHERS, type AttRow } from "../data/dummy";
import { StatusBadge } from "./parts";
import { usePresence } from "@/hooks/usePresence";

export type ModalVariant =
  | "default"
  | "filled"
  | "error"
  | "loading"
  | "stale"
  | "notfound"
  | "locked"
  | "absent"
  | "invalid-combo"
  | "manual"
  | "manual-recorded";

function seed(v: ModalVariant) {
  switch (v) {
    case "filled":
    case "stale":
    case "loading":
    case "invalid-combo":
      return {
        status: "Pengganti",
        sub: "Yusuf Hidayat",
        reason: "Bu Dewi izin sakit; kelas diisi Pak Yusuf sesuai konfirmasi Waka Kurikulum.",
      };
    case "locked":
    case "manual":
    case "manual-recorded":
      return {
        status: "Hadir",
        sub: "",
        reason:
          v === "locked"
            ? "Bu Dewi hadir; konfirmasi QR belum sempat dilakukan karena kelas tanpa perangkat."
            : "Kelas tanpa perangkat dan tanpa Siswa Inti; guru hadir sesuai jadwal.",
      };
    case "absent":
      return {
        status: "Tidak Hadir",
        sub: "",
        reason: "Guru tidak hadir dan tidak ada pengganti sesuai laporan Waka Kurikulum.",
      };
    case "error":
      return { status: "Pengganti", sub: "", reason: "" };
    default:
      return { status: "", sub: "", reason: "" };
  }
}

export function CorrectionModal({
  row,
  variant,
  onClose,
  onSave,
  onReload,
}: {
  row: AttRow;
  variant: ModalVariant;
  onClose: () => void;
  onSave: (status: string, reason: string) => void;
  onReload: () => void;
}) {
  const init = seed(variant);
  const [status, setStatus] = useState(init.status);
  const [sub, setSub] = useState(init.sub);
  const [reason, setReason] = useState(init.reason);
  const [touched, setTouched] = useState(variant === "error");
  const [visible, setVisible] = useState(true);
  const { mounted, state } = usePresence(visible);
  const dismiss = (fn: () => void) => {
    setVisible(false);
    window.setTimeout(fn, 180);
  };
  if (!mounted) return null;
  const cls = state === "entering" ? "is-entering" : "is-leaving";
  const manual = variant.startsWith("manual") || row.status === "Belum Tercatat";
  const loading = variant === "loading";
  const reasonErr = touched && !reason.trim();
  const subErr = touched && status === "Pengganti" && !sub;
  const locked = status === "Hadir";
  const title = manual ? "Catat Manual Kehadiran Guru" : "Koreksi Status Kehadiran Guru";
  const subtitle = manual
    ? "Slot ini belum tercatat. Pencatatan manual ditandai di riwayat."
    : "Perubahan ini mengubah data historis dan tercatat di riwayat.";

  const submit = () => {
    setTouched(true);
    if (!reason.trim() || (status === "Pengganti" && !sub) || !status) return;
    dismiss(() => onSave(status, reason));
  };

  if (variant === "notfound") {
    return (
      <Shell onClose={() => dismiss(onClose)} cls={cls} title="Data tidak ditemukan">
        <p className="text-secondary small">
          Baris kehadiran ini mungkin sudah dihapus. Muat ulang halaman untuk melihat data terbaru.
        </p>
        <div className="d-flex gap-2 justify-content-end mt-3">
          <button type="button" className="ta-btn ta-btn--outline-dark" onClick={() => dismiss(onClose)}>
            Tutup
          </button>
          <button type="button" className="ta-btn ta-btn--primary" onClick={() => dismiss(onReload)}>
            Muat ulang
          </button>
        </div>
      </Shell>
    );
  }

  return (
    <Shell onClose={() => dismiss(onClose)} cls={cls} title={title} subtitle={subtitle}>
      {variant === "stale" && (
        <div className="alert alert-warning py-2 small mb-3">
          Data telah diubah pihak lain, muat ulang halaman
        </div>
      )}
      {variant === "manual-recorded" && (
        <div className="alert alert-warning py-2 small mb-3">
          Kehadiran jadwal ini baru saja tercatat. Muat ulang halaman untuk melakukan koreksi.
        </div>
      )}
      {variant === "invalid-combo" && (
        <div className="alert alert-danger py-2 small mb-3">
          Kombinasi status dan guru terkonfirmasi tidak valid
        </div>
      )}

      <div className="ta-summary-box">
        <div className="row g-2 small">
          {(
            [
              ["Tanggal", row.date],
              ["Jam", row.time],
              ["Kelas", row.cls],
              ["Guru terjadwal", row.scheduled],
              ["Mata pelajaran", row.subject],
            ] as const
          ).map(([k, v]) => (
            <div className="col-6" key={k}>
              <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                {k}
              </div>
              <div className="fw-semibold" style={{ color: "#282333" }}>
                {v}
              </div>
            </div>
          ))}
          <div className="col-12 mt-2 d-flex align-items-center gap-2">
            <span className="text-secondary" style={{ fontSize: "0.78125rem" }}>
              Status saat ini
            </span>
            <StatusBadge status={row.status} />
          </div>
        </div>
      </div>

      <div className="mb-3">
        <label className="form-label small fw-semibold mb-1" htmlFor="st-new">
          Status baru
        </label>
        <select
          id="st-new"
          className="form-select"
          style={{ borderRadius: 10, height: 42, fontSize: "0.8125rem" }}
          value={status}
          disabled={loading}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="" disabled>
            Pilih status baru
          </option>
          <option value="Hadir">Hadir</option>
          <option value="Pengganti">Guru Pengganti</option>
          <option value="Tidak Hadir">Tidak Hadir</option>
        </select>
      </div>

      {status === "Pengganti" && (
        <div className="mb-3">
          <label className="form-label small fw-semibold mb-1" htmlFor="st-sub">
            Guru terkonfirmasi
          </label>
          <select
            id="st-sub"
            className={`form-select${subErr ? " is-invalid" : ""}`}
            style={{ borderRadius: 10, height: 42, fontSize: "0.8125rem" }}
            value={sub}
            disabled={loading}
            onChange={(e) => setSub(e.target.value)}
          >
            <option value="" disabled>
              Pilih guru
            </option>
            {SUBSTITUTE_TEACHERS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          {subErr && (
            <div className="invalid-feedback">
              Pilih guru pengganti yang berbeda dari guru terjadwal
            </div>
          )}
        </div>
      )}

      {locked && (
        <div className="mb-3">
          <label className="form-label small fw-semibold mb-1">Guru terkonfirmasi</label>
          <input
            className="form-control bg-light"
            style={{ borderRadius: 10, height: 42, fontSize: "0.8125rem" }}
            readOnly
            value={row.scheduled}
          />
          <div className="text-secondary mt-1" style={{ fontSize: "0.75rem" }}>
            Terkunci otomatis sesuai guru terjadwal
          </div>
        </div>
      )}

      <div className="mb-2">
        <label className="form-label small fw-semibold mb-1" htmlFor="st-reason">
          Alasan koreksi (wajib)
        </label>
        <textarea
          id="st-reason"
          rows={3}
          className={`form-control${reasonErr ? " is-invalid" : ""}`}
          style={{ borderRadius: 10, fontSize: "0.8125rem" }}
          placeholder="Jelaskan alasan koreksi"
          value={reason}
          disabled={loading}
          onChange={(e) => setReason(e.target.value)}
        />
        {reasonErr && <div className="invalid-feedback">Alasan koreksi wajib diisi</div>}
      </div>

      {status === "Tidak Hadir" && (
        <div className="small text-secondary mb-2 d-flex align-items-center gap-1">
          <AlertTriangle size={14} /> Mengubah ke Tidak Hadir tidak menghapus absensi siswa yang sudah
          tercatat.
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between mt-4 pt-3 border-top">
        <span className="small text-secondary">
          <kbd className="bg-light text-dark border">Esc</kbd> untuk menutup
        </span>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="ta-btn ta-btn--outline-dark"
            onClick={() => dismiss(onClose)}
            disabled={loading}
          >
            Batal
          </button>
          <button
            type="button"
            className="ta-btn ta-btn--amber-solid"
            onClick={submit}
            disabled={loading}
          >
            <Lock size={14} />
            {loading ? "Menyimpan…" : manual ? "Simpan Pencatatan" : "Simpan Koreksi"}
          </button>
        </div>
      </div>
    </Shell>
  );
}

function Shell({
  title,
  subtitle,
  onClose,
  cls,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  cls: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className={`ta-backdrop presence-backdrop ${cls}`} onClick={onClose} />
      <div
        className={`ta-modal-wrap presence-dialog ${cls}`}
        role="dialog"
        aria-modal="true"
        onClick={onClose}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
      >
        <div className="ta-modal" onClick={(e) => e.stopPropagation()}>
          <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-start gap-2">
              <Lock size={17} className="mt-1 flex-shrink-0" style={{ color: "#282333" }} />
              <div>
                <h2 className="fw-bold mb-0" style={{ fontSize: "1rem", color: "#282333" }}>
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-secondary mb-0" style={{ fontSize: "0.78125rem" }}>
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm p-1 border-0 text-secondary"
              aria-label="Tutup"
              onClick={onClose}
            >
              <X size={18} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

export function DetailDrawer({
  row,
  onClose,
  onCorrect,
}: {
  row: AttRow;
  onClose: () => void;
  onCorrect: () => void;
}) {
  const [visible, setVisible] = useState(true);
  const { mounted, state } = usePresence(visible);
  const dismiss = (fn: () => void) => {
    setVisible(false);
    window.setTimeout(fn, 180);
  };
  if (!mounted) return null;
  const cls = state === "entering" ? "is-entering" : "is-leaving";
  const items: [string, React.ReactNode][] = [
    ["Guru terjadwal", row.scheduled],
    ["Guru terkonfirmasi", row.confirmed],
    ["Metode konfirmasi", row.method ?? "-"],
    ["Konfirmasi mandiri", row.selfConfirm ? "Ya, guru mengonfirmasi dirinya sendiri" : "Tidak"],
    ["Waktu konfirmasi", row.confirmedAt ?? "-"],
    ["Pembangkit QR", row.qrBy ?? "-"],
    ["Keterangan", row.note],
    ["Alasan koreksi", "-"],
  ];

  return (
    <>
      <div className={`ta-backdrop presence-backdrop ${cls}`} onClick={() => dismiss(onClose)} />
      <aside className={`ta-drawer presence-drawer ${cls}`} aria-label="Detail Kehadiran Guru">
        <div className="d-flex justify-content-between align-items-start mb-3">
          <div>
            <h2 className="fw-bold mb-1" style={{ fontSize: "1.0625rem", color: "#282333" }}>
              Detail Kehadiran Guru
            </h2>
            <p className="small text-secondary mb-0">
              {row.date} · {row.time} · {row.cls}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm p-1 border-0 text-secondary"
            aria-label="Tutup"
            onClick={() => dismiss(onClose)}
          >
            <X size={18} />
          </button>
        </div>

        <div className="d-flex align-items-center gap-2 mb-3">
          <span className="small text-secondary">Status</span>
          <StatusBadge status={row.status} selfConfirm={row.selfConfirm} />
        </div>

        <div className="ta-summary-box">
          {items.map(([k, v]) => (
            <div key={k} className="mb-2">
              <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                {k}
              </div>
              <div className="fw-semibold" style={{ fontSize: "0.8125rem", color: "#282333" }}>
                {v}
              </div>
            </div>
          ))}
        </div>

        <h3 className="fw-bold mb-2" style={{ fontSize: "0.875rem", color: "#282333" }}>
          Riwayat koreksi
        </h3>
        <div className="ta-drawer__empty-hist mb-4">
          <History size={15} />
          <span>Belum ada koreksi status pada data ini.</span>
        </div>

        <div className="d-flex justify-content-end">
          <button type="button" className="ta-btn ta-btn--amber" onClick={() => dismiss(onCorrect)}>
            <Lock size={14} /> Koreksi Status
          </button>
        </div>
      </aside>
    </>
  );
}
