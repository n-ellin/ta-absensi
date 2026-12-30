import { useEffect, useRef } from "react";
import { AlertTriangle, ArrowRight, Clock, Info, RefreshCw, Settings, X } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { ActivityLogItem } from "../interface/activityLog";
import { ActivityTypeBadge, ActorRoleBadge } from "./ActivityBadge";

const TONES: [string, RegExp][] = [
  ["success", /^(hadir|aktif|disetujui|sudah diisi)$/i],
  ["warning", /^(izin|sakit.*|draft|dispensasi|menunggu.*|guru pengganti)$/i],
  ["danger", /^(alpha|ditolak|tidak hadir|tidak aktif)$/i],
];

function ValuePill({ value }: { value: string }) {
  const tone = TONES.find(([, pattern]) => pattern.test(value))?.[0] ?? "neutral";
  return <span className={`al-value al-value--${tone}`}>{value}</span>;
}

export function ActivityLogDetailPanel({ item, onClose, onRetry }: {
  item: ActivityLogItem;
  onClose: () => void;
  onRetry: () => void;
}) {
  // <dialog> bawaan peramban mengurus Escape, kurungan fokus, dan fokus kembali ke tombol.
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const close = () => dialog.current?.close();

  const { actor, diff = [], details = [], detailErrorState } = item;
  const gone = actor.accountStatus === "deleted" ? "dihapus permanen" : actor.accountStatus === "archived" ? "diarsipkan" : null;

  return (
    <dialog
      ref={dialog}
      className="al-drawer"
      aria-label="Detail Log Aktivitas"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && close()}
    >
      <div className="al-drawer__panel">
        <header className="al-drawer__header">
          <div className="al-drawer__top">
            {!detailErrorState && <ActivityTypeBadge type={item.type} />}
            <Button variant="custom" type="button" className="al-drawer__close" onClick={close} aria-label="Tutup panel detail">
              <X size={16} />
            </Button>
          </div>
          {!detailErrorState && (
            <div className="al-drawer__time">
              <Clock aria-hidden="true" />
              <span>{item.timestampFullDisplay}</span>
            </div>
          )}
        </header>

        {detailErrorState ? (
          <div className="al-state" role="alert">
            <AlertTriangle size={32} aria-hidden="true" />
            {detailErrorState === "not_found" ? (
              <>
                <strong>Data log tidak ditemukan</strong>
                <span>Aktivitas ini tidak tersedia lagi. Tutup panel lalu pilih baris lain.</span>
              </>
            ) : (
              <>
                <strong>Gagal memuat detail aktivitas</strong>
                <Button variant="custom" type="button" className="al-btn al-btn--large" onClick={onRetry}>
                  <RefreshCw size={16} aria-hidden="true" /> Coba Lagi
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="al-drawer__body">
            <section className="al-section">
              <span className="al-section-label">Pelaku</span>
              {actor.accountStatus === "system" ? (
                <div className="al-actor-row">
                  <div className="al-avatar al-avatar--system"><Settings size={20} aria-hidden="true" /></div>
                  <div className="al-actor-info">
                    <ActorRoleBadge status="system" role="" />
                    <span className="al-section-note">Dijalankan otomatis oleh sistem</span>
                  </div>
                </div>
              ) : (
                <div className="al-actor-row">
                  <div className="al-avatar" aria-hidden="true">{actor.initials}</div>
                  <div className="al-actor-info">
                    <strong>{actor.name}</strong>
                    <div className="al-role-row">
                      <span className="al-section-note">Role saat kejadian</span>
                      <ActorRoleBadge status={actor.accountStatus} role={actor.roleSnapshot} />
                    </div>
                  </div>
                </div>
              )}
              {gone && (
                <Alert variant="info" icon={<Info size={16} />}>
                  Akun ini sudah {gone} — data di atas adalah salinan (snapshot) saat aktivitas tercatat
                </Alert>
              )}
            </section>

            <section className="al-section">
              <span className="al-section-label">Ringkasan Aktivitas</span>
              <p className="al-summary-title">{item.summary}</p>
            </section>

            <section className="al-section">
              <span className="al-section-label">Detail Aktivitas</span>
              {diff.length > 0 && <span className="al-section-note">Nilai lama → nilai baru</span>}
              <div className="al-payload">
                {diff.map(({ label, oldValue, newValue }) => (
                  <div key={label} className="al-kv">
                    <span className="al-section-label">{label}</span>
                    <div className="al-diff">
                      <ValuePill value={oldValue} />
                      <ArrowRight size={14} aria-label="menjadi" />
                      <ValuePill value={newValue} />
                    </div>
                  </div>
                ))}
                {details.map(({ label, value }) => (
                  <div key={label} className="al-kv">
                    <span className="al-kv-label">{label}</span>
                    <span className="al-kv-value">{value}</span>
                  </div>
                ))}
                {!diff.length && !details.length && <span className="al-kv-empty">Tidak ada detail tambahan</span>}
              </div>
            </section>
          </div>
        )}
      </div>
    </dialog>
  );
}
