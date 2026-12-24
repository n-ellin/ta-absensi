import { Table } from "@/components/ui/Table";
import { useAuthStore } from "@/core/store/authStore";
import { Dropdown } from "@/components/ui/Dropdown";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { Link, Outlet, useLocation, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal/Modal";
import { StateBox, StatePage } from "@/components/ui/StateBox";
import { Toggle } from "@/components/ui/Toggle";
import { SearchField } from "@/components/ui/SearchField";
import { Button } from "@/components/ui/Button";
import { AccessDenied } from "@/core/routes/RoleGuard";
import { ROLE_LABEL, useSessionRoles, type Role } from "@/core/dummy/session";
import "../master-data.css";

// ---------- Akses ----------
const DENIED: Partial<Record<Role, string>> = {
  waka_kesiswaan: "Anda hanya memiliki akses lihat-saja untuk Data Siswa dan Daftar Kelas.",
  wali_kelas: "Anda hanya dapat melihat data siswa dan kelas yang menjadi tanggung jawab Anda.",
  guru_mapel: "Anda hanya dapat melihat kelas yang Anda ajar dan mata pelajaran yang Anda ampu.",
  siswa_inti: "Anda hanya dapat melihat informasi kelas Anda sendiri.",
  siswa: "Anda hanya dapat melihat informasi kelas Anda sendiri.",
};

/** Layout route: tampilkan halaman bila peran boleh, selain itu "Akses Ditolak" sesuai peran. */
export function Guard({ allow, message }: { allow: Role[]; message?: string }) {
  const roles = useSessionRoles();
  if (roles.some((r) => allow.includes(r))) return <Outlet />;
  const msg = message ?? roles.map((r) => DENIED[r]).find(Boolean);
  return <AccessDenied message={msg ?? `Peran ${ROLE_LABEL[roles[0]] ?? ""} tidak punya akses.`} />;
}

import { useMaster, useMasterSync, type Collection, type Source } from "../data/store";

// ---------- State simulasi (?state=loading|empty|error|stale|noaccount) ----------
export type Sim = "" | "loading" | "empty" | "error" | "stale" | "noaccount";
/** `needs`: data yang wajib ada di halaman ini; bila salah satunya gagal dimuat, state menjadi "error". */
export function useSim(...needs: Source[]) {
  useMasterSync();
  const loading = useMaster((s) => s.loading);
  const error = useMaster((s) => !!s.error || s.failed.some((key) => needs.includes(key)));
  const [params, setParams] = useSearchParams();
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const rawSim = (params.get("state") ?? "") as Sim;
  const sim: Sim = (demo && rawSim) || (loading ? "loading" : error ? "error" : "");
  const set = (v: Sim) => {
    if (!demo) { void useMaster.getState().fetchAll(token); return; }
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        if (v) n.set("state", v);
        else n.delete("state");
        return n;
      },
      { replace: true },
    );
  };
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
      <Toggle ariaLabel={label} checked={checked} onChange={onChange} />
    </div>
  );
}

export function NotFound({
  text,
  hint = "Data ini mungkin sudah dihapus atau alamat yang dibuka salah.",
  to,
  back,
}: {
  text: string;
  hint?: string;
  to: string;
  back: string;
}) {
  return (
    <StatePage title={text} text={hint}>
      <Link to={to} className="ui-state-page__btn">
        <ArrowLeft size={16} /> {back.startsWith("Kembali") ? back : `Kembali ke ${back}`}
      </Link>
    </StatePage>
  );
}

/** Kerangka halaman detail saat memuat: judul dan dua kartu. */
function DetailSkeleton() {
  return (
    <div className="md-page" role="status" aria-busy="true" aria-label="Memuat data">
      <span className="ui-bone" style={{ width: 220, height: 28 }} />
      <div className="md-skeleton-cards">
        {[0, 1].map((i) => (
          <Card key={i} padded>
            <span className="ui-bone mb-4" style={{ width: "50%", height: 20 }} />
            <span className="ui-bone mb-3" style={{ width: "100%" }} />
            <span className="ui-bone" style={{ width: "75%" }} />
          </Card>
        ))}
      </div>
    </div>
  );
}

/** Muat data terbaru (GET /:id) sebelum halaman detail/ubah tampil. `load` harus stabil. */
export function DetailGate({ load, children }: { load: (id: string) => Promise<void>; children: ReactNode }) {
  const { id = "" } = useParams();
  const { pathname } = useLocation();
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [result, setResult] = useState<{ pathname: string; error?: string; missing?: boolean }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (demo) return;
    let cancelled = false;
    setResult(undefined);
    load(id)
      .then(() => { if (!cancelled) setResult({ pathname }); })
      .catch((err) => {
        if (!cancelled)
          setResult({
            pathname,
            error: (isAxiosError(err) && err.response?.data?.message) || "Gagal memuat data. Coba lagi.",
            missing: isAxiosError(err) && err.response?.status === 404,
          });
      });
    return () => { cancelled = true; };
  }, [demo, load, id, pathname, attempt]);

  if (demo) return <>{children}</>;
  if (result?.pathname !== pathname)
    return <DetailSkeleton />;
  if (result.missing && result.error)
    return <NotFound text={result.error} to={pathname.split(`/${id}`)[0]} back="Kembali ke Daftar" />;
  if (result.error)
    return <Card><StateBox kind="error" text={result.error} onRetry={() => setAttempt((n) => n + 1)} /></Card>;
  return <>{children}</>;
}

export function MasterDetail({ entity, children }: { entity: Collection; children: ReactNode }) {
  const load = useCallback((id: string) => useMaster.getState().refresh(entity, id), [entity]);
  return <DetailGate load={load}>{children}</DetailGate>;
}

export function StaleBanner({ onReload }: { onReload: () => void }) {
  return (
    <Alert
      variant="warning"
      icon={<TriangleAlert size={18} />}
      action={{ label: "Muat Ulang", onClick: onReload }}
    >
      Data telah diubah pihak lain, muat ulang halaman
    </Alert>
  );
}

/** Sebab server menolak simpan, tampil di form supaya isian bisa dibetulkan (02-07). */
export function SaveError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Alert variant="danger" className="mb-3" icon={<TriangleAlert size={16} />}>
      {message}
    </Alert>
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

export function TagPill({ children, warn }: { children: ReactNode; warn?: boolean }) {
  return <span className={`md-tag-pill${warn ? " md-tag-pill--warn" : ""}`}>{children}</span>;
}

// ---------- Daftar: state, tabel responsif, paginasi ----------
export function ListState({
  sim,
  entity,
  emptyText,
  headers,
  onRetry,
  children,
}: {
  sim: Sim;
  entity: string;
  emptyText?: string;
  /** Judul kolom tetap tampil di atas state memuat, kosong, dan gagal. */
  headers?: { header: string; desktopHide?: boolean }[];
  /** Muat ulang daftar milik halaman; master data selalu ikut dimuat ulang. */
  onRetry?: () => void;
  children: ReactNode;
}) {
  const [, setSim] = useSim();
  if (sim === "loading")
    return (
      <TableFrame headers={headers} loading>
        <div className="p-3"><StateBox kind="loading" /></div>
      </TableFrame>
    );
  if (sim === "error")
    return (
      <TableFrame headers={headers}>
        <StateBox kind="error" text={`Gagal memuat data ${entity}. Coba lagi.`} onRetry={() => { onRetry?.(); setSim(""); }} />
      </TableFrame>
    );
  if (sim === "empty")
    return (
      <TableFrame headers={headers}>
        <EmptyBox title={emptyText ?? `${entity[0].toUpperCase()}${entity.slice(1)} tidak ditemukan`} />
      </TableFrame>
    );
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
    <StateBox kind="empty" text={title} hint={hint} />
  );
}

/** Judul kolom di layar lebar; isinya skeleton per kolom atau state yang diberikan. Di HP hanya isinya. */
function TableFrame({ headers, loading, children }: { headers?: { header: string; desktopHide?: boolean }[]; loading?: boolean; children: ReactNode }) {
  if (!headers) return <>{children}</>;
  const shown = headers.filter((c) => !c.desktopHide);
  return (
    <>
      <div className="md-table-wrap d-none d-md-block" aria-busy={loading}>
        <Table className="md-table">
          <thead>
            <tr>{shown.map((c) => <th key={c.header} className={getColClass(c as Column<unknown>)}>{c.header}</th>)}</tr>
          </thead>
          {loading && (
            <tbody>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <tr key={i}>{shown.map((c) => <td key={c.header}><span className="ui-bone" style={{ width: "70%" }} /></td>)}</tr>
              ))}
            </tbody>
          )}
        </Table>
      </div>
      <div className={loading ? "d-md-none" : undefined}>{children}</div>
    </>
  );
}

export interface Column<T> {
  header: string;
  render: (row: T, index: number) => ReactNode;
  primary?: boolean;
  badge?: boolean;
  mobileHide?: boolean;
  desktopHide?: boolean;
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
  if (!rows.length) return <TableFrame headers={columns}><EmptyBox title={empty} hint={empty.startsWith("Belum") || empty.startsWith("Anda") ? "" : undefined} /></TableFrame>;
  const desktop = columns.filter((c) => !c.desktopHide);
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const badge = columns.find((c) => c.badge);
  const action = columns.find((c) => c.header === "Aksi");
  const rest = columns.filter(
    (c) => c !== primary && c !== badge && c !== action && !c.mobileHide && c.header !== "NO" && c.header !== "No",
  );
  return (
    <>
      <div className="md-table-wrap d-none d-md-block">
        <Table className="md-table">
          <thead>
            <tr>
              {desktop.map((c) => (
                <th key={c.header} className={getColClass(c as Column<unknown>)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                {desktop.map((c) => {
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
        </Table>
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
    total: rows.length,
    page: safe,
    pages,
    offset: (safe - 1) * PER_PAGE,
    setPage: (p: number) => setState({ key: resetKey, page: p }),
  };
}

export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function useServerList<T>(
  enabled: boolean,
  fetcher: (page: number, limit: number) => Promise<{ items: T[]; total: number; totalPages: number }>,
  depsKey: string,
) {
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<T[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [depsKey]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    fetcher(page, PER_PAGE)
      .then((res) => {
        if (cancelled) return;
        setRows(res.items);
        setTotal(res.total);
        setPages(Math.max(1, res.totalPages));
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoading(false);
        setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [enabled, page, depsKey, reloadKey]);

  return {
    slice: rows,
    total,
    pages,
    page,
    offset: (page - 1) * PER_PAGE,
    setPage,
    sim: (loading ? "loading" : error ? "error" : "") as Sim,
    retry: () => setReloadKey((k) => k + 1),
  };
}

function buildPageList(page: number, pages: number): (number | "dots")[] {
  if (pages <= 6) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "dots", pages];
  if (page >= pages - 3) return [1, "dots", pages - 4, pages - 3, pages - 2, pages - 1, pages];
  return [1, "dots", page - 1, page, page + 1, "dots", pages];
}

export { Pagination } from "@/components/ui/Pagination";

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
  const [draft, setDraft] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setDraft(value);
    return () => clearTimeout(timer.current);
  }, [value]);

  function updateSearch(next: string) {
    setDraft(next);
    clearTimeout(timer.current);
    if (!next) {
      onChange("");
      return;
    }
    timer.current = setTimeout(() => onChange(next), 300);
  }

  return (
    <SearchField
      className="md-search"
      value={draft}
      onChange={updateSearch}
      placeholder={placeholder}
      clearable
    />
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
  return (
    <Dropdown
      variant="filter"
      filterLabel={label}
      options={[{ value: "", label: "Semua" }, ...options]}
      value={value}
      onChange={onChange}
    />
  );
}

// ---------- Modal konfirmasi (sesuai Figma E3-32 / E3-45 / E3-57) ----------
export function ConfirmModal({
  title,
  name,
  aktif,
  description,
  descriptionTone = "warning",
  confirmLabel,
  confirmTone = "danger",
  confirmIcon,
  onConfirm,
  onClose,
}: {
  title: string;
  name: string;
  aktif?: boolean;
  description?: string;
  descriptionTone?: "warning" | "danger";
  /** Kosong: aksinya tidak tersedia, hanya ada "Tutup". */
  confirmLabel?: string;
  confirmTone?: "danger" | "success";
  confirmIcon?: ReactNode;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const confirm = async () => {
    setSaving(true);
    try {
      await onConfirm();
    } finally {
      setSaving(false);
    }
  };
  return (
    <Modal
      open
      variant="start"
      size="md"
      title={title}
      icon={
        <span className={`md-modal__icon${confirmTone === "success" ? " md-modal__icon--success" : ""}`}>
          <TriangleAlert size={18} />
        </span>
      }
      onClose={() => { if (!saving) onClose(); }}
      footer={
        <>
          <Button variant="custom" type="button" className="md-btn md-btn--outline" disabled={saving} onClick={onClose}>
            {confirmLabel ? "Batal" : "Tutup"}
          </Button>
          {confirmLabel && (
            <Button variant="custom"
              type="button"
              className={`md-btn ${confirmTone === "success" ? "md-btn--soft-success" : "md-btn--soft-danger"}`}
              isLoading={saving}
              onClick={confirm}
            >
              {!saving && confirmIcon}
              {confirmLabel}
            </Button>
          )}
        </>
      }
    >
      <div className="md-modal__item-box">
        <span>{name}</span>
        {aktif !== undefined && <StatusBadge aktif={aktif} />}
      </div>
      {description && (
        <Alert variant={descriptionTone} icon={<TriangleAlert size={16} />}>
          {description}
        </Alert>
      )}
    </Modal>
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
