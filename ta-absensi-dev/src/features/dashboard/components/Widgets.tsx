import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock,
  RotateCw,
  TriangleAlert,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { TextLink } from "@/components/ui/TextLink";
import type { Load, Shortcut, Tone } from "../types";

export function Badge({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return <span className={`db-badge db-${tone} ${className}`.trim()}>{children}</span>;
}

const STATUS_ICON: Record<string, LucideIcon> = {
  Terkonfirmasi: Check,
  "Belum Konfirmasi": Clock,
  "Guru Pengganti": UserCheck,
  "Tidak Hadir": TriangleAlert,
};

export function StatusBadge({ status, tone }: { status: string; tone: Tone }) {
  const Icon = STATUS_ICON[status];
  return (
    <Badge tone={tone}>
      {Icon && <Icon size={12} aria-hidden="true" />}
      {status}
    </Badge>
  );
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
  icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="db-empty">
      <SymbolBox icon={icon} />
      <div>{children}</div>
    </div>
  );
}

function SkeletonRows({ label, rows }: { label: string; rows: number }) {
  return (
    <div role="status">
      <span className="visually-hidden">Memuat {label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="db-line db-skeleton-row" aria-hidden="true">
          <i style={{ width: 90 }} />
          <div>
            <i style={{ width: 180 }} />
            <i style={{ width: 110, height: 10 }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Kartu yang memuat dan gagal sendiri, tanpa memengaruhi kartu lain. */
export function Panel<T>({
  load,
  title,
  icon,
  tone,
  extra,
  skeletonRows = 2,
  children,
}: {
  load: Load<T>;
  title: string;
  icon: LucideIcon;
  tone?: Tone;
  extra?: ReactNode;
  skeletonRows?: number;
  children: (data: T) => ReactNode;
}) {
  return (
    <section className="db-card">
      <header className="db-heading">
        <SymbolBox icon={icon} tone={tone} />
        <h2>{title}</h2>
        {extra}
      </header>
      {load.error ? (
        <div className="db-error" role="alert">
          <span>
            <TriangleAlert size={20} aria-hidden="true" /> Gagal memuat
          </span>
          <Button variant="custom" type="button" className="db-action" onClick={load.retry}>
            <RotateCw size={14} aria-hidden="true" /> Coba Lagi
          </Button>
        </div>
      ) : load.data === undefined ? (
        <SkeletonRows label={title} rows={skeletonRows} />
      ) : (
        children(load.data)
      )}
    </section>
  );
}

export function Shortcuts({ title, items }: { title: string; items: Shortcut[] }) {
  if (!items.length) return null;
  // 7 menu disusun 4 kolom; selebihnya mengikuti jumlah menu, paling banyak 5.
  const columns = items.length === 7 ? 4 : Math.min(items.length, 5);
  return (
    <section className="db-shortcuts">
      <h2>{title}</h2>
      <div className={"db-links db-count-" + columns}>
        {items.map((item, index) => (
          <Link
            key={item.label}
            to={item.to}
            className="db-card db-shortcut"
            style={{ "--stagger-index": index } as CSSProperties}
          >
            <SymbolBox icon={item.icon} />
            <div>
              <strong>{item.label}</strong>
              <small>{item.hint}</small>
            </div>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function More({ to, state, children }: { to: string; state?: object; children: ReactNode }) {
  return (
    <TextLink to={to} state={state} className="db-more">
      {children}
      <ArrowRight size={14} aria-hidden="true" />
    </TextLink>
  );
}
