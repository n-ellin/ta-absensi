import { useMemo, useState, type ReactNode } from "react";
import { Link, Outlet, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, SearchX, TriangleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";
import { AccessDenied } from "@/core/routes/RoleGuard";
import { ROLE_LABEL, useDummySession, type Role } from "@/core/dummy/session";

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
  const roles = useDummySession((s) => s.roles);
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
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (v) n.set("state", v); else n.delete("state");
      return n;
    }, { replace: true });
  return [sim, set] as const;
}

export function SimSwitch({ options }: { options: Sim[] }) {
  const [sim, setSim] = useSim();
  const LABEL: Record<string, string> = { "": "Normal", loading: "Memuat", empty: "Kosong", error: "Gagal memuat", stale: "Data usang", noaccount: "Tanpa akun" };
  return (
    <select
      className="form-select form-select-sm w-auto text-secondary"
      aria-label="Simulasi state (dummy)"
      value={sim}
      onChange={(e) => setSim(e.target.value as Sim)}
    >
      {["", ...options].map((o) => (
        <option key={o} value={o}>Simulasi: {LABEL[o]}</option>
      ))}
    </select>
  );
}

// ---------- Layout halaman ----------
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
      <div className="min-w-0">
        <h1 className="h4 fw-bold mb-1">{title}</h1>
        {subtitle && <p className="text-secondary small mb-0">{subtitle}</p>}
      </div>
      <div className="d-flex flex-wrap align-items-center gap-2">{action}</div>
    </div>
  );
}

export function BackLink({ to, children = "Kembali" }: { to: string; children?: ReactNode }) {
  return (
    <Link to={to} className="d-inline-flex align-items-center gap-1 small text-secondary text-decoration-none mb-3">
      <ChevronLeft size={16} /> {children}
    </Link>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white border rounded-3 p-3 p-md-4 ${className}`}>{children}</div>;
}

export function ButtonLink({ to, children, outline }: { to: string; children: ReactNode; outline?: boolean }) {
  return (
    <Link to={to} className={`btn btn-sm fw-medium ${outline ? "btn-outline-secondary" : "btn-dark"}`}>
      {children}
    </Link>
  );
}

export function NotFound({ text, to, back }: { text: string; to: string; back: string }) {
  return (
    <>
      <BackLink to={to}>{back}</BackLink>
      <Alert variant="danger" icon={<TriangleAlert size={18} />}>{text}</Alert>
    </>
  );
}

export function StaleBanner({ onReload }: { onReload: () => void }) {
  return (
    <Alert variant="warning" icon={<TriangleAlert size={18} />}>
      <span className="d-flex flex-wrap align-items-center gap-2">
        Data telah diubah pihak lain, muat ulang halaman
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onReload}>Muat Ulang</button>
      </span>
    </Alert>
  );
}

export function StatusBadge({ aktif, labels = ["Aktif", "Tidak Aktif"] }: { aktif: boolean; labels?: [string, string] }) {
  return (
    <span
      className="badge rounded-pill fw-medium"
      style={{
        background: aktif ? "var(--color-success-bg)" : "var(--color-bg-soft)",
        color: aktif ? "var(--color-success)" : "var(--color-text-muted)",
        border: "1px solid var(--color-border)",
      }}
    >
      {aktif ? labels[0] : labels[1]}
    </span>
  );
}

// ---------- Daftar: state, tabel responsif, paginasi ----------
export function ListState({ sim, entity, emptyText, children }: { sim: Sim; entity: string; emptyText?: string; children: ReactNode }) {
  const [, setSim] = useSim();
  if (sim === "loading")
    return (
      <div className="placeholder-glow" aria-busy="true">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="placeholder col-12 rounded mb-2 py-3" />)}
      </div>
    );
  if (sim === "error")
    return (
      <div className="text-center py-5">
        <p className="fw-semibold mb-1">Gagal memuat data {entity}. Coba lagi.</p>
        <p className="text-secondary small">Periksa koneksi, lalu muat ulang data.</p>
        <div style={{ maxWidth: 160 }} className="mx-auto"><Button onClick={() => setSim("")}>Coba Lagi</Button></div>
      </div>
    );
  if (sim === "empty") return <EmptyBox title={emptyText ?? `${entity[0].toUpperCase()}${entity.slice(1)} tidak ditemukan`} />;
  return <>{children}</>;
}

export function EmptyBox({ title, hint = "Coba ubah kata kunci atau filter" }: { title: string; hint?: string }) {
  return (
    <div className="text-center py-5 text-secondary">
      <SearchX size={32} className="mb-2" />
      <p className="fw-semibold mb-1 text-body">{title}</p>
      {hint && <p className="small mb-0">{hint}</p>}
    </div>
  );
}

export interface Column<T> {
  header: string;
  render: (row: T, index: number) => ReactNode;
  primary?: boolean; // judul kartu di mobile
  badge?: boolean; // ditaruh di kanan judul kartu di mobile
  mobileHide?: boolean;
  align?: "end";
}

export function DataTable<T extends { id: string }>({ columns, rows, offset = 0, empty }: { columns: Column<T>[]; rows: T[]; offset?: number; empty: string }) {
  if (!rows.length) return <EmptyBox title={empty} />;
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const badge = columns.find((c) => c.badge);
  const action = columns.find((c) => c.header === "Aksi");
  const rest = columns.filter((c) => c !== primary && c !== badge && c !== action && !c.mobileHide && c.header !== "NO");
  return (
    <>
      <div className="table-responsive d-none d-md-block">
        <table className="table align-middle mb-0">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.header} className={`small text-secondary fw-semibold text-uppercase ${c.align === "end" ? "text-end" : ""}`}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id}>
                {columns.map((c) => (
                  <td key={c.header} className={`small ${c.align === "end" ? "text-end" : ""}`}>{c.header === "NO" ? offset + i + 1 : c.render(r, offset + i)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d-md-none d-flex flex-column gap-2">
        {rows.map((r, i) => (
          <div key={r.id} className="border rounded-3 p-3">
            <div className="d-flex justify-content-between align-items-start gap-2">
              <div className="fw-semibold min-w-0 text-break">{primary.render(r, offset + i)}</div>
              {badge && badge.render(r, offset + i)}
            </div>
            {rest.map((c) => (
              <div key={c.header} className="small text-secondary mt-1 d-flex gap-1">
                <span>{c.header}:</span><span className="text-body text-break">{c.render(r, offset + i)}</span>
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
  return { slice, page: safe, pages, offset: (safe - 1) * PER_PAGE, setPage: (p: number) => setState({ key: resetKey, page: p }) };
}

export function Pagination({ page, pages, total, offset, shown, unit, onPage }: { page: number; pages: number; total: number; offset: number; shown: number; unit: string; onPage: (p: number) => void }) {
  if (!total) return null;
  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
      <span className="small text-secondary">Menampilkan {offset + 1} sampai {offset + shown} dari {total} {unit}</span>
      <div className="btn-group btn-group-sm">
        <button type="button" className="btn btn-outline-secondary" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={14} /> Sebelumnya</button>
        <span className="btn btn-outline-secondary disabled">{page} / {pages}</span>
        <button type="button" className="btn btn-outline-secondary" disabled={page >= pages} onClick={() => onPage(page + 1)}>Berikutnya <ChevronRight size={14} /></button>
      </div>
    </div>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return <div className="d-flex flex-column flex-md-row flex-wrap gap-2 mb-3">{children}</div>;
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <input type="search" className="form-control form-control-sm" style={{ maxWidth: 320 }} placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
  );
}

export function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <select className="form-select form-select-sm w-auto" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{label} : Semua</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// ---------- Modal konfirmasi ----------
export function ConfirmModal({ open, title, name, aktif, description, confirmLabel, onConfirm, onClose, cancelLabel = "Batal" }: { open: boolean; title: string; name: string; aktif?: boolean; description: string; confirmLabel: string; onConfirm: () => void; onClose: () => void; cancelLabel?: string }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      icon={
        <span className="d-inline-flex align-items-center gap-2 small">
          <strong>{name}</strong>
          {aktif !== undefined && <StatusBadge aktif={aktif} />}
        </span>
      }
    >
      <Button variant="outline" onClick={onClose}>{cancelLabel}</Button>
      <Button onClick={onConfirm}>{confirmLabel}</Button>
    </Modal>
  );
}

export function InfoRow({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="mb-3">
      <div className="small text-secondary">{label}</div>
      <div className="fw-medium">{children}</div>
      {hint && <div className="small text-secondary">{hint}</div>}
    </div>
  );
}

export const norm = (s: string) => s.toLowerCase();
