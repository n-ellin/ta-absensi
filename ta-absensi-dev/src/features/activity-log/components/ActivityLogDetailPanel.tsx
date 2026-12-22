import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Cpu,
  RefreshCw,
  X,
} from "lucide-react";
import { ActivityTypeBadge, ActorRoleBadge } from "./ActivityBadge";
import type { ActivityLogItem } from "../interface/activityLog";

interface ActivityLogDetailPanelProps {
  item: ActivityLogItem | null;
  onClose: () => void;
  onRetry?: () => void;
}

export function ActivityLogDetailPanel({
  item,
  onClose,
  onRetry,
}: ActivityLogDetailPanelProps) {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isSystem = item.actor.accountStatus === "system";
  const isDeleted = item.actor.accountStatus === "deleted";
  const isArchived = item.actor.accountStatus === "archived";
  const hasDetails = (item.diff?.length ?? 0) + (item.details?.length ?? 0) > 0;

  return (
    <>
      <div className="al-backdrop" onClick={onClose} aria-hidden="true" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detail Log Aktivitas"
        className="al-drawer"
      >
        <header className="al-drawer__header">
          <div className="al-drawer__top">
            <ActivityTypeBadge type={item.type} />
            <button
              type="button"
              className="al-drawer__close"
              onClick={onClose}
              aria-label="Tutup panel detail"
            >
              <X size={16} />
            </button>
          </div>
          <div className="al-drawer__time">
            <Clock aria-hidden="true" />
            <span>{item.timestampFullDisplay}</span>
          </div>
        </header>

        <div className="al-drawer__body">
          {item.detailErrorState ? (
            <div className="al-empty">
              <AlertTriangle size={32} />
              <strong>
                {item.detailErrorState === "not_found"
                  ? "Data log tidak ditemukan"
                  : "Gagal memuat detail log"}
              </strong>
              <span>
                {item.detailErrorState === "not_found"
                  ? "Aktivitas ini tidak tersedia lagi. Tutup panel lalu pilih baris lain."
                  : "Terjadi gangguan saat mengambil detail aktivitas."}
              </span>
              {onRetry && (
                <button type="button" onClick={onRetry}>
                  <RefreshCw size={14} /> Coba Lagi
                </button>
              )}
            </div>
          ) : (
            <>
              <section className="al-section">
                <span className="al-section-label">Pelaku</span>
                <div className="al-actor-row">
                  <div className="al-avatar">
                    {isSystem ? <Cpu size={18} /> : item.actor.initials}
                  </div>
                  <div>
                    <div className="al-actor-name">{item.actor.name}</div>
                    <div className="al-role-row">
                      <span className="al-section-label">Role saat kejadian</span>
                      <ActorRoleBadge
                        status={item.actor.accountStatus}
                        role={item.actor.roleSnapshot}
                      />
                    </div>
                  </div>
                </div>
                {(isDeleted || isArchived) && (
                  <div className="al-payload">
                    <span className="al-kv-value">
                      {isDeleted
                        ? "Akun ini sudah dihapus permanen — data di atas adalah salinan (snapshot) saat aktivitas tercatat."
                        : "Akun ini sudah diarsipkan — data di atas adalah salinan (snapshot) saat aktivitas tercatat."}
                    </span>
                  </div>
                )}
              </section>

              <section className="al-section">
                <span className="al-section-label">Ringkasan Aktivitas</span>
                <p className="al-summary-title">{item.summary}</p>
              </section>

              <section className="al-section">
                <span className="al-section-label">Detail Aktivitas</span>
                {hasDetails && (
                  <span className="al-section-label">Nilai lama → nilai baru</span>
                )}
                <div className="al-payload">
                  {item.diff?.map((diff) => (
                    <div key={diff.label} className="al-kv">
                      <span className="al-kv-label">{diff.label}</span>
                      <div className="al-diff">
                        <span className="al-pill al-pill--old">{diff.oldValue}</span>
                        <ArrowRight aria-hidden="true" />
                        <span className="al-pill al-pill--new">{diff.newValue}</span>
                      </div>
                    </div>
                  ))}
                  {item.details?.map((field) => (
                    <div key={field.label} className="al-kv">
                      <span className="al-kv-value--strong">{field.label}</span>
                      <span className="al-kv-value">{field.value}</span>
                    </div>
                  ))}
                  {!hasDetails && (
                    <span className="al-kv-value">
                      Tidak ada detail tambahan untuk aktivitas ini.
                    </span>
                  )}
                </div>
              </section>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
