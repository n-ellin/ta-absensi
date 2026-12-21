import { Button } from "@/components/ui/Button";
import { useEffect } from "react";
import { AlertTriangle, ArrowRight, Cpu, RefreshCw, X } from "lucide-react";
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
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const isSystem = item.actor.accountStatus === "system";
  const isDeleted = item.actor.accountStatus === "deleted";
  const isArchived = item.actor.accountStatus === "archived";

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="presence-backdrop is-entering"
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(40, 35, 51, 0.36)",
          zIndex: "var(--z-backdrop)",
        }}
      />

      {/* Slide-over Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detail Log Aktivitas"
        className="d-flex flex-column shadow-lg presence-drawer is-entering"
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "min(460px, 100vw)",
          backgroundColor: "var(--color-bg-card)",
          borderLeft: "1px solid var(--color-border-light)",
          zIndex: "var(--z-modal)",
        }}
      >
        {/* Header */}
        <div
          className="d-flex align-items-start justify-content-between gap-3 px-4 py-3 border-bottom"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div className="d-flex flex-column gap-1">
            <span
              className="d-inline-flex align-self-start px-2 py-1 rounded-2 fw-medium"
              style={{
                fontSize: "0.75rem",
                backgroundColor: "var(--color-bg-soft)",
                color: "var(--color-text-secondary)",
                border: "1px solid var(--color-border)",
              }}
            >
              {item.type}
            </span>
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--color-text-muted)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {item.timestampFullDisplay}
            </span>
          </div>

          <Button variant="custom"
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="btn btn-sm p-1 rounded-2"
            style={{ color: "var(--color-text-muted)" }}
          >
            <X size={18} />
          </Button>
        </div>

        {/* Body */}
        <div
          className="flex-grow-1 overflow-y-auto px-4 py-3 d-flex flex-column gap-4"
        >
          {item.detailErrorState ? (
            <div className="d-flex flex-column align-items-center text-center py-5 px-3 gap-2">
              <div
                className="d-flex align-items-center justify-content-center rounded-circle mb-1"
                style={{
                  width: 44,
                  height: 44,
                  backgroundColor: "var(--color-danger-bg)",
                  color: "var(--color-danger)",
                }}
              >
                <AlertTriangle size={20} />
              </div>
              <h6
                className="fw-semibold mb-0"
                style={{ color: "var(--color-text-primary)" }}
              >
                {item.detailErrorState === "not_found"
                  ? "Data log tidak ditemukan"
                  : "Gagal memuat detail log"}
              </h6>
              <p
                className="mb-2"
                style={{
                  fontSize: "0.8125rem",
                  color: "var(--color-text-muted)",
                }}
              >
                {item.detailErrorState === "not_found"
                  ? "Aktivitas ini tidak tersedia lagi. Tutup panel lalu pilih baris lain."
                  : "Terjadi gangguan saat mengambil detail aktivitas."}
              </p>
              {onRetry && (
                <Button variant="custom"
                  type="button"
                  onClick={onRetry}
                  className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 rounded-3"
                  style={{
                    backgroundColor: "var(--color-brand-primary)",
                    color: "var(--color-text-light)",
                    fontSize: "0.8125rem",
                  }}
                >
                  <RefreshCw size={14} />
                  <span>Coba Lagi</span>
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Pelaku */}
              <section className="d-flex flex-column gap-2">
                <span
                  className="fw-medium"
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Pelaku
                </span>

                <div
                  className="p-3 rounded-3 border d-flex flex-column gap-2"
                  style={{
                    backgroundColor: "var(--color-bg-soft)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-circle fw-semibold flex-shrink-0"
                      style={{
                        width: 40,
                        height: 40,
                        backgroundColor: isSystem
                          ? "var(--color-info-bg)"
                          : "var(--color-brand-primary)",
                        color: isSystem
                          ? "var(--color-info)"
                          : "var(--color-text-light)",
                        fontSize: "0.8125rem",
                      }}
                    >
                      {isSystem ? <Cpu size={18} /> : item.actor.initials}
                    </div>
                    <div className="d-flex flex-column">
                      <span
                        className="fw-semibold"
                        style={{
                          fontSize: "0.875rem",
                          color: "var(--color-text-primary)",
                        }}
                      >
                        {item.actor.name}
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--color-text-muted)",
                        }}
                      >
                        {isSystem
                          ? item.actor.roleSnapshot
                          : `Role saat kejadian: ${item.actor.roleSnapshot}`}
                      </span>
                    </div>
                  </div>

                  {(isDeleted || isArchived) && (
                    <div
                      className="px-2 py-2 rounded-2 mt-1"
                      style={{
                        backgroundColor: "var(--color-warning-bg)",
                        color: "var(--color-warning)",
                        fontSize: "0.75rem",
                      }}
                    >
                      {isDeleted
                        ? "Akun ini sudah dihapus permanen — data di atas adalah salinan (snapshot) saat aktivitas tercatat."
                        : "Akun ini sudah diarsipkan — data di atas adalah salinan (snapshot) saat aktivitas tercatat."}
                    </div>
                  )}
                </div>
              </section>

              {/* Ringkasan Aktivitas */}
              <section className="d-flex flex-column gap-1">
                <span
                  className="fw-medium"
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Ringkasan Aktivitas
                </span>
                <p
                  className="mb-0 fw-medium"
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--color-text-primary)",
                    lineHeight: 1.5,
                  }}
                >
                  {item.summary}
                </p>
              </section>

              {/* Detail Aktivitas */}
              <section className="d-flex flex-column gap-2">
                <span
                  className="fw-medium"
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--color-text-muted)",
                  }}
                >
                  Detail Aktivitas
                </span>

                {item.diff && item.diff.length > 0 && (
                  <div
                    className="p-3 rounded-3 border d-flex flex-column gap-2"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-bg-card)",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Nilai lama → nilai baru
                    </span>
                    {item.diff.map((d) => (
                      <div
                        key={d.label}
                        className="d-flex flex-column gap-1"
                      >
                        <span
                          className="fw-medium"
                          style={{
                            fontSize: "0.8125rem",
                            color: "var(--color-text-secondary)",
                          }}
                        >
                          {d.label}
                        </span>
                        <div className="d-flex flex-wrap align-items-center gap-2">
                          <span
                            className="px-2 py-1 rounded-2"
                            style={{
                              fontSize: "0.75rem",
                              backgroundColor: "var(--color-danger-bg)",
                              color: "var(--color-danger)",
                            }}
                          >
                            {d.oldValue}
                          </span>
                          <ArrowRight
                            size={14}
                            style={{ color: "var(--color-text-muted)" }}
                          />
                          <span
                            className="px-2 py-1 rounded-2"
                            style={{
                              fontSize: "0.75rem",
                              backgroundColor: "var(--color-success-bg)",
                              color: "var(--color-success)",
                            }}
                          >
                            {d.newValue}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {item.details && item.details.length > 0 && (
                  <div
                    className="rounded-3 border overflow-hidden"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    {item.details.map((field, idx) => (
                      <div
                        key={field.label}
                        className="d-flex justify-content-between align-items-start gap-3 px-3 py-2"
                        style={{
                          backgroundColor:
                            idx % 2 === 0
                              ? "var(--color-bg-card)"
                              : "var(--color-bg-soft)",
                          borderBottom:
                            idx < item.details!.length - 1
                              ? "1px solid var(--color-border)"
                              : "none",
                          fontSize: "0.8125rem",
                        }}
                      >
                        <span style={{ color: "var(--color-text-muted)" }}>
                          {field.label}
                        </span>
                        <span
                          className="fw-medium text-end"
                          style={{ color: "var(--color-text-primary)" }}
                        >
                          {field.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {(!item.diff || item.diff.length === 0) &&
                  (!item.details || item.details.length === 0) && (
                    <div
                      className="p-3 rounded-3 border"
                      style={{
                        backgroundColor: "var(--color-bg-soft)",
                        borderColor: "var(--color-border)",
                        fontSize: "0.8125rem",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Tidak ada detail tambahan untuk aktivitas ini.
                    </div>
                  )}
              </section>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
