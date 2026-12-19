import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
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

// Disembunyikan dari UI agar 100% sesuai Figma; state tetap bisa diuji via ?state=...
export function ScenarioPicker(_props: { options: readonly string[]; current: string }) {
  return null;
}

export function ResultCard({
  icon,
  tone,
  title,
  text,
  children,
}: {
  icon: ReactNode;
  tone: "success" | "danger" | "warning" | "info" | "muted";
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <div className="ta-result-card">
      <div className={`ta-result-icon ta-result-icon--${tone}`}>{icon}</div>
      <h2 className="fw-bold mb-2" style={{ fontSize: "1rem", color: "#282333" }}>
        {title}
      </h2>
      {text && (
        <p className="text-secondary small mb-3" style={{ lineHeight: 1.5 }}>
          {text}
        </p>
      )}
      {children}
    </div>
  );
}

export function useStateParam<T extends string>(fallback: T): T {
  const [p] = useSearchParams();
  return (p.get("state") as T) ?? fallback;
}
