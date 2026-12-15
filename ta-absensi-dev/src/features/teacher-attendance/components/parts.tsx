import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";

const BADGE: Record<string, { c: string; bg: string }> = {
  Hadir: { c: "var(--color-success)", bg: "var(--color-success-bg)" },
  Pengganti: { c: "var(--color-info)", bg: "#e8edf3" },
  "Guru Pengganti": { c: "var(--color-info)", bg: "#e8edf3" },
  "Tidak Hadir": { c: "var(--color-danger)", bg: "var(--color-danger-bg)" },
  "Belum Tercatat": { c: "var(--color-warning)", bg: "var(--color-warning-bg)" },
};

export function StatusBadge({ status }: { status: string }) {
  const s = BADGE[status] ?? BADGE["Belum Tercatat"];
  return (
    <span className="badge rounded-pill fw-medium" style={{ color: s.c, background: s.bg }}>
      {status}
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
      <div>
        <h1 className="h4 fw-bold mb-1">{title}</h1>
        {subtitle && <p className="text-secondary small mb-0">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

// Pemilih skenario DUMMY (mengganti ?state=) untuk memicu variasi frame.
export function ScenarioPicker({ options, current }: { options: readonly string[]; current: string }) {
  const [, setParams] = useSearchParams();
  return (
    <div className="d-flex align-items-center gap-2 small text-secondary mt-4 pt-3 border-top">
      <label htmlFor="scenario">Skenario (dummy)</label>
      <select
        id="scenario"
        className="form-select form-select-sm w-auto"
        value={current}
        onChange={(e) => setParams((p) => { p.set("state", e.target.value); return p; })}
      >
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

// Kartu pusat untuk layar hasil/status (lebar mobile 390).
export function ResultCard({ icon, tone, title, text, children }: {
  icon: ReactNode; tone: "success" | "danger" | "warning" | "info" | "muted";
  title: string; text?: string; children?: ReactNode;
}) {
  const color = { success: "var(--color-success)", danger: "var(--color-danger)", warning: "var(--color-warning)", info: "var(--color-info)", muted: "var(--color-text-muted)" }[tone];
  return (
    <div className="bg-white border rounded-3 p-4 text-center mx-auto" style={{ maxWidth: 420 }}>
      <div className="mb-3" style={{ color }}>{icon}</div>
      <h2 className="h5 fw-bold mb-2">{title}</h2>
      {text && <p className="text-secondary small mb-3">{text}</p>}
      {children}
    </div>
  );
}

export function useStateParam<T extends string>(fallback: T): T {
  const [p] = useSearchParams();
  return (p.get("state") as T) ?? fallback;
}
