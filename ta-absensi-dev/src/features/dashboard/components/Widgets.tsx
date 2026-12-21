import { Button } from "@/components/ui/Button";
import {
  ArrowRight,
  ChevronRight,
  RotateCw,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import type { DashboardState, CardKey, Shortcut, Tone } from "../types";

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return <span className={"db-badge db-" + tone}>{children}</span>;
}

export function SymbolBox({
  icon: Icon,
  tone = "neutral",
}: {
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <span className={"db-symbol db-" + tone}>
      <Icon size={18} aria-hidden="true" />
    </span>
  );
}

export function Empty({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="db-empty">
      <SymbolBox icon={Icon} />
      <div>{children}</div>
    </div>
  );
}

export function Skeleton({ label }: { label: string }) {
  return (
    <div className="db-skeleton" role="status">
      <span className="visually-hidden">Memuat {label}</span>
      <i />
      <i />
      <i />
    </div>
  );
}

export function Panel({
  state,
  id,
  title,
  icon,
  tone,
  extra,
  children,
}: {
  state: DashboardState;
  id: CardKey;
  title: string;
  icon: LucideIcon;
  tone?: Tone;
  extra?: ReactNode;
  children: ReactNode;
}) {
  const failed = state.failed(id);
  return (
    <section className="db-card">
      <header className="db-heading">
        <SymbolBox icon={icon} tone={tone} />
        <h2>{title}</h2>
        {!failed && !state.loading && extra}
      </header>
      {state.loading ? (
        <Skeleton label={title} />
      ) : failed ? (
        <Empty icon={TriangleAlert}>
          Gagal memuat {title.toLowerCase()}
          <Button variant="custom"
            type="button"
            className="db-action"
            onClick={() => state.retry(id)}
          >
            <RotateCw size={14} aria-hidden="true" /> Coba Lagi
          </Button>
        </Empty>
      ) : (
        children
      )}
    </section>
  );
}

function ModulePreviewModal({
  title,
  description,
  onClose,
}: {
  title: string;
  description?: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="db-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="db-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="db-modal">
        <div className="db-modal-head">
          <h3 id="db-preview-title">{title}</h3>
          <Button variant="custom"
            type="button"
            className="db-modal-close"
            aria-label="Tutup dialog"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </Button>
        </div>
        <p className="db-modal-body">
          {description ||
            "Halaman modul ini sedang disiapkan dan akan segera terhubung ke rute aplikasi."}
        </p>
        <div className="db-modal-foot">
          <span className="db-badge db-amber">Dalam Pengembangan</span>
          <Button variant="custom" type="button" className="db-action" onClick={onClose}>
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Destination({
  to,
  label,
  description,
  className,
  style,
  children,
}: {
  to?: string;
  label?: string;
  description?: string;
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  if (to) {
    return (
      <Link to={to} className={className} style={style}>
        {children}
      </Link>
    );
  }

  return (
    <>
      <Button variant="custom"
        type="button"
        className={className + " db-btn-dest"}
        style={style}
        onClick={() => setOpen(true)}
      >
        {children}
      </Button>
      {open && (
        <ModulePreviewModal
          title={label ?? "Informasi Modul"}
          description={description}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function Shortcuts({
  items,
  staff = false,
  staggerOffset = 0,
}: {
  items: Shortcut[];
  staff?: boolean;
  staggerOffset?: number;
}) {
  if (!items.length) return null;
  return (
    <section className="db-stack">
      <h2>{staff ? "Menu akses cepat" : "Pintasan"}</h2>
      <div className={"db-links db-count-" + Math.min(items.length, 5)}>
        {items.map((item, index) => (
          <Destination
            key={item.label}
            to={item.to}
            label={item.label}
            description={item.hint}
            className="db-card db-shortcut"
            style={{ "--stagger-index": staggerOffset + index } as CSSProperties}
          >
            <SymbolBox icon={item.icon} />
            <div>
              <strong>{item.label}</strong>
              <small>{item.hint}</small>
            </div>
            <ChevronRight size={16} aria-hidden="true" />
          </Destination>
        ))}
      </div>
    </section>
  );
}

export function More({
  to,
  description,
  children,
}: {
  to?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Destination
      to={to}
      label={typeof children === "string" ? children : undefined}
      description={description}
      className="db-more"
    >
      {children}
      <ArrowRight size={15} aria-hidden="true" />
    </Destination>
  );
}
