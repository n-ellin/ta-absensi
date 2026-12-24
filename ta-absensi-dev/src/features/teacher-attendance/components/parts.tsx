import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  RefreshCw,
  XCircle,
} from "lucide-react";
import "../teacher-attendance.css";

export function StatusBadge({
  status,
  selfConfirm = false,
}: {
  status: string;
  selfConfirm?: boolean;
}) {
  const isHadir = status === "Hadir";
  const isSub = status === "Pengganti" || status === "Guru Pengganti";
  const isAbsent = status === "Tidak Hadir";

  const cls = isHadir
    ? "ta-pill ta-pill--hadir"
    : isSub
      ? "ta-pill ta-pill--pengganti"
      : isAbsent
        ? "ta-pill ta-pill--absent"
        : "ta-pill ta-pill--unrecorded";

  const icon = isHadir ? (
    <CheckCircle2 size={13} />
  ) : isSub ? (
    <RefreshCw size={12} />
  ) : isAbsent ? (
    <XCircle size={13} />
  ) : (
    <Clock size={13} />
  );

  const label = status === "Pengganti" ? "Guru Pengganti" : status;

  return (
    <div className="d-inline-flex flex-column align-items-start gap-1">
      <span className={cls}>
        {icon}
        {label}
      </span>
      {selfConfirm && (
        <span className="ta-pill ta-pill--self">
          <AlertTriangle size={12} />
          Konfirmasi Mandiri
        </span>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  badge,
  actions,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-header__title">{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        {badge && <span className="page-header__badge">{badge}</span>}
      </div>
      {actions}
    </div>
  );
}

/** Kartu keadaan: ikon, judul, penjelasan. Tombolnya diletakkan di luar kartu. */
export function ResultCard({ icon, tone, title, text, children }: {
  icon: ReactNode;
  tone: "success" | "danger" | "warning" | "info" | "muted";
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <div className="ta-result-card" role={tone === "danger" || tone === "warning" ? "alert" : "status"}>
      <div className={`ta-result-icon ta-result-icon--${tone}`}>{icon}</div>
      <h2 className="ta-title mb-2">{title}</h2>
      {children}
      {text && <p className="text-secondary small mb-0">{text}</p>}
    </div>
  );
}

export function InfoStrip({ icon = <Info size={16} />, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="ta-info-strip">
      <span className="flex-shrink-0 d-inline-flex">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="ta-fact__label">{label}</div>
      <div className="ta-fact__value">{children}</div>
    </div>
  );
}

export function TeacherTabs() {
  return (
    <nav className="ta-tabs" aria-label="Halaman kehadiran">
      <NavLink to="/kehadiran-guru/riwayat" className={({ isActive }) => `ta-tab${isActive ? " is-active" : ""}`}>Riwayat Kehadiran</NavLink>
      <NavLink to="/kehadiran" className={({ isActive }) => `ta-tab${isActive ? " is-active" : ""}`}>Scan Kehadiran</NavLink>
    </nav>
  );
}
