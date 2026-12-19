import { useMemo, useState, type ReactNode } from "react";
import { Link, Outlet, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
  Search,
  SearchX,
  TriangleAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { AccessDenied } from "@/core/routes/RoleGuard";
import { ROLE_LABEL, useSessionRoles, type Role } from "@/core/dummy/session";
import { usePresence } from "@/hooks/usePresence";
import "../master-data.css";

// ---------- Akses ----------
const DENIED: Partial<Record<Role, string>> = {
  waka_kesiswaan: "Anda hanya memiliki akses lihat-saja untuk Data Siswa dan Daftar Kelas.",
  wali_kelas: "Anda hanya dapat melihat data siswa dan kelas yang menjadi tanggung jawab Anda.",
  guru_mapel: "Anda hanya dapat melihat kelas yang Anda ajar dan mata pelajaran yang Anda ampu.",
  siswa_inti: "Anda hanya dapat melihat informasi kelas Anda sendiri.",
  siswa: "Anda hanya dapat melihat informasi kelas Anda sendiri.",
};

/** Layout route: tampilkan halaman bila peran boleh, selain itu "Tidak Punya Akses" sesuai peran. */
export function Guard({ allow, message }: { allow: Role[]; message?: string }) {
  const roles = useSessionRoles();
  if (roles.some((r) => allow.includes(r))) return <Outlet />;
  const msg = message ?? roles.map((r) => DENIED[r]).find(Boolean);
  return <AccessDenied message={msg ?? `Peran ${ROLE_LABEL[roles[0]] ?? ""} tidak punya akses.`} />;
}

// ---------- State simulasi (?state=loading|empty|error|stale|noaccount) ----------
export type Sim = "" | "loading" | "empty" | "error" | "stale" | "noaccount";
export function useSim() {
  const [params, setParams] = useSearchParams();
  const sim = (params.get("state") ?? "") as Sim;
  const set = (v: Sim) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (v) n.set("state", v);
        else n.delete("state");
        return n;
      },
      { replace: true },
    );
  return [sim, set] as const;
}

// Disembunyikan dari UI agar tampilan 100% sesuai Figma; state tetap bisa diuji via ?state=...
export function SimSwitch(_props: { options: Sim[] }) {
  return null;
}

// ---------- Layout halaman ----------
export function PageHeader({
  title,
  subtitle,
  action,
  actionHint,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  actionHint?: string;
}) {
  return (
    <div className="page-header">
      <div className="min-w-0">
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {(action || actionHint) && (
        <div className="page-header__actions">
          {action && <div className="page-header__action-row">{action}</div>}
          {actionHint && <p className="page-header__hint">{actionHint}</p>}
        </div>
      )}
    </div>
  );
}

export function BackLink({
  to,
  children = "Kembali",
  current,
}: {
  to: string;
  children?: ReactNode;
  current?: string;
}) {
  if (current) {
    return (
      <div className="md-breadcrumb-back">
        <Link to={to} className="md-breadcrumb-back mb-0">
          <ArrowLeft size={14} /> {children}
        </Link>
        <span>/</span>
        <span className="md-breadcrumb-back__current">{current}</span>
      </div>
    );
  }
  return (
    <Link to={to} className="md-back-pill">
      <ArrowLeft size={14} /> {children}
    </Link>
  );
}

export function Card({
  children,
  className = "",
  padded = false,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <div className={`md-card${padded ? " md-card--padded" : ""} ${className}`}>
      {children}
    </div>
  );
}

export function ButtonLink({
  to,
  children,
  outline,
  plus,
}: {
  to: string;
  children: ReactNode;
  outline?: boolean;
  plus?: boolean;
}) {
  return (
    <Link
      to={to}
      className={`md-btn ${outline ? "md-btn--outline" : "md-btn--primary"}`}
    >
      {plus && <Plus size={15} />}
      {children}
    </Link>
  );
}

export function FormPageShell({
  backTo,
  title,
  showBack = true,
  children,
}: {
  backTo: string;
  title: string;
  showBack?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="md-form-shell">
      <div className="md-form-shell__top">
        {showBack && <BackLink to={backTo}>Kembali</BackLink>}
        <h1 className="page-header__title">{title}</h1>
      </div>
      <div className="md-form-card">{children}</div>
    </div>
  );
}

export function ToggleSwitch({
  label = "Status Aktif",
  checked,
  onChange,
}: {
  label?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="md-toggle-row">
      <span className="md-toggle-row__label">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`md-toggle${checked ? " is-on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span className="md-toggle__knob" />
      </button>
    </div>
  );
}

export function InfoCallout({ children }: { children: ReactNode }) {
  return (
    <div className="md-callout md-callout--info">
      <Info size={16} className="md-callout__icon" />
      <div>{children}</div>
    </div>
  );
}

export function WarnCallout({ children }: { children: ReactNode }) {
  return (
    <div className="md-callout md-callout--warn">
      <TriangleAlert size={16} className="md-callout__icon" />
      <div>{children}</div>
    </div>
  );
}

export function NotFound({ text, to, back }: { text: string; to: string; back: string }) {
  return (
    <div className="md-page">
      <div>
        <BackLink to={to}>{back}</BackLink>
      </div>
      <Alert variant="danger" icon={<TriangleAlert size={18} />}>{text}</Alert>
    </div>
  );
}

export function StaleBanner({ onReload }: { onReload: () => void }) {
  return (
    <WarnCallout>
      <span className="d-flex flex-wrap align-items-center gap-2">
        Data telah diubah pihak lain, muat ulang halaman
        <button type="button" className="md-btn md-btn--outline md-btn--sm" onClick={onReload}>
          Muat Ulang
        </button>
      </span>
    </WarnCallout>
  );
}

export function StatusBadge({
  aktif,
  labels = ["Aktif", "Tidak Aktif"],
}: {
  aktif: boolean;
  labels?: [string, string];
}) {
  return (
    <span className={`md-status-pill ${aktif ? "md-status-pill--active" : "md-status-pill--inactive"}`}>
      {aktif ? labels[0] : labels[1]}
    </span>
  );
}

export function TagPill({ children }: { children: ReactNode }) {
  return <span className="md-tag-pill">{children}</span>;
}

// ---------- Daftar: state, tabel responsif, paginasi ----------
export function ListState({
  sim,
  entity,
  emptyText,
  children,
}: {
  sim: Sim;
  entity: string;
  emptyText?: string;
  children: ReactNode;
}) {
  const [, setSim] = useSim();
  if (sim === "loading")
    return (
      <div className="p-4 placeholder-glow" aria-busy="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="placeholder col-12 rounded mb-2 py-3" />
        ))}
      </div>
    );
  if (sim === "error")
    return (
      <div className="text-center py-5 px-3">
        <p className="fw-semibold mb-1">Gagal memuat data {entity}. Coba lagi.</p>
        <p className="text-secondary small">Periksa koneksi, lalu muat ulang data.</p>
        <div style={{ maxWidth: 160 }} className="mx-auto">
          <Button onClick={() => setSim("")}>Coba Lagi</Button>
        </div>
      </div>
    );
  if (sim === "empty")
    return <EmptyBox title={emptyText ?? `${entity[0].toUpperCase()}${entity.slice(1)} tidak ditemukan`} />;
  return <>{children}</>;
}

export function EmptyBox({
  title,
  hint = "Coba ubah kata kunci atau filter",
}: {
  title: string;
  hint?: string;
}) {
  return (
    <div className="text-center py-5 px-3 text-secondary">
      <SearchX size={32} className="mb-2" />
      <p className="fw-semibold mb-1 text-body">{title}</p>
      {hint && <p className="small mb-0">{hint}</p>}
    </div>
  );
}

export interface Column<T> {
  header: string;
  render: (row: T, index: number) => ReactNode;
  primary?: boolean;
  badge?: boolean;
  mobileHide?: boolean;
  align?: "left" | "center" | "end";
}

function getColClass(c: Column<unknown>) {
  if (c.header === "NO" || c.header === "No") return "md-table__col-no";
  if (c.header === "Aksi") return "md-table__col-aksi";
  if (c.align === "center") return "md-table__col-center";
  if (c.align === "end") return "md-table__col-end";
  return "md-table__col-left";
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  offset = 0,
  empty,
}: {
  columns: Column<T>[];
  rows: T[];
  offset?: number;
  empty: string;
}) {
  if (!rows.length) return <EmptyBox title={empty} />;
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const badge = columns.find((c) => c.badge);
  const action = columns.find((c) => c.header === "Aksi");
  const rest = columns.filter(
    (c) => c !== primary && c !== badge && c !== action && !c.mobileHide && c.header !== "NO" && c.header !== "No",
  );
  return (
    <>
      <div className="md-table-wrap d-none d-md-block">
        <table className="md-table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.header} className={getColClass(c as Column<unknown>)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                {columns.map((c) => {
                  const isNo = c.header === "NO" || c.header === "No";
                  const cls = `${getColClass(c as Column<unknown>)}${c.primary ? " md-table__primary" : ""}`;
                  return (
                    <td key={c.header} className={cls}>
                      {isNo ? offset + i + 1 : c.render(r, offset + i)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="md-mobile-cards d-md-none">
        {rows.map((r, i) => (
          <div key={r.id} className="md-mobile-card">
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div className="fw-semibold min-w-0 text-break">{primary.render(r, offset + i)}</div>
              {badge && badge.render(r, offset + i)}
            </div>
            {rest.map((c) => (
              <div key={c.header} className="small text-secondary mt-1 d-flex gap-1">
                <span>{c.header}:</span>
                <span className="text-body text-break">{c.render(r, offset + i)}</span>
              </div>
            ))}
            {action && <div className="mt-2 d-flex flex-wrap gap-2">{action.render(r, offset + i)}</div>}
          </div>
        ))}
      </div>
    </>
  );
}

export const PER_PAGE = 10;
export function usePaged<T>(rows: T[], resetKey: string) {
  const [state, setState] = useState({ key: resetKey, page: 1 });
  const page = state.key === resetKey ? state.page : 1;
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const safe = Math.min(page, pages);
  const slice = useMemo(() => rows.slice((safe - 1) * PER_PAGE, safe * PER_PAGE), [rows, safe]);
  return {
    slice,
    page: safe,
    pages,
    offset: (safe - 1) * PER_PAGE,
    setPage: (p: number) => setState({ key: resetKey, page: p }),
  };
}

function buildPageList(page: number, pages: number): (number | "dots")[] {
  if (pages <= 6) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "dots", pages];
  if (page >= pages - 3) return [1, "dots", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "dots", page - 1, page, page + 1, "dots", pages];
}

export function Pagination({
  page,
  pages,
  total,
  offset,
  shown,
  unit,
  onPage,
  separate = false,
}: {
  page: number;
  pages: number;
  total: number;
  offset: number;
  shown: number;
  unit: string;
  onPage: (p: number) => void;
  separate?: boolean;
}) {
  if (!total) return null;
  const list = buildPageList(page, pages);
  return (
    <div className={`md-pagination${separate ? " md-pagination--separate" : ""}`}>
      <span className="md-pagination__info">
        Menampilkan {offset + 1} sampai {offset + shown} dari {total} {unit}
      </span>
      <div className="md-pagination__controls">
        <button
          type="button"
          className="md-page-btn"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft size={14} /> Sebelumnya
        </button>
        {list.map((item, idx) =>
          item === "dots" ? (
            <span key={`d-${idx}`} className="md-page-dots">
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`md-page-btn${item === page ? " is-active" : ""}`}
              onClick={() => onPage(item)}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="md-page-btn"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Berikutnya <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="md-filter-card">{children}</div>;
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="md-search">
      <Search size={15} className="md-search__icon" />
      <input
        type="search"
        className="md-search__input"
        placeholder={placeholder}
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  const currentLabel = options.find((o) => o.value === value)?.label ?? "Semua";
  return (
    <div className="md-select-pill">
      <span className="md-select-pill__label">{label} :</span>
      <span className="md-select-pill__value">{currentLabel}</span>
      <ChevronDown size={15} className="md-select-pill__chevron" />
      <select
        className="md-select-pill__native"
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Semua</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ---------- Modal konfirmasi (sesuai Figma E3-32 / E3-45 / E3-57) ----------
export function ConfirmModal({
  open,
  title,
  name,
  aktif,
  description,
  confirmLabel,
  confirmTone = "danger",
  confirmIcon,
  onConfirm,
  onClose,
  cancelLabel = "Batal",
}: {
  open: boolean;
  title: string;
  name: string;
  aktif?: boolean;
  description: string;
  confirmLabel: string;
  confirmTone?: "danger" | "success";
  confirmIcon?: ReactNode;
  onConfirm: () => void;
  onClose: () => void;
  cancelLabel?: string;
}) {
  const [visible, setVisible] = useState(open);
  const { mounted, state } = usePresence(visible);
  const dismiss = (fn: () => void) => {
    setVisible(false);
    window.setTimeout(fn, 180);
  };
  if (!mounted) return null;
  const cls = state === "entering" ? "is-entering" : "is-leaving";
  return (
    <div
      className={`md-modal-backdrop presence-backdrop ${cls}`}
      role="dialog"
      aria-modal="true"
      onClick={() => dismiss(onClose)}
    >
      <div className={`md-modal presence-dialog ${cls}`} onClick={(e) => e.stopPropagation()}>
        <div className="md-modal__head">
          <span
            className={`md-modal__icon${
              confirmTone === "success" ? " md-modal__icon--success" : ""
            }`}
          >
            <TriangleAlert size={18} />
          </span>
          <h2 className="md-modal__title">{title}</h2>
        </div>

        <div className="md-modal__item-box">
          <span>{name}</span>
          {aktif !== undefined && <StatusBadge aktif={aktif} />}
        </div>

        <WarnCallout>{description}</WarnCallout>

        <div className="md-modal__footer">
          <button type="button" className="md-btn md-btn--outline" onClick={() => dismiss(onClose)}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`md-btn ${
              confirmTone === "success" ? "md-btn--soft-success" : "md-btn--soft-danger"
            }`}
            onClick={() => dismiss(onConfirm)}
          >
            {confirmIcon}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function InfoRow({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-3">
      <div className="small text-secondary">{label}</div>
      <div className="fw-medium">{children}</div>
      {hint && <div className="small text-secondary">{hint}</div>}
    </div>
  );
}

export const norm = (s: string) => s.toLowerCase();
