import type { ReactNode } from "react";
import { Inbox, ShieldAlert, TriangleAlert } from "lucide-react";

export type StateCardVariant = "empty" | "forbidden" | "error";

export interface StateCardProps {
  variant?: StateCardVariant;
  icon?: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

const DEFAULTS: Record<
  StateCardVariant,
  { icon: ReactNode; title: string; description: string; iconClass: string }
> = {
  empty: {
    icon: <Inbox size={28} aria-hidden="true" />,
    title: "Belum ada data",
    description: "Data akan tampil di sini setelah tersedia.",
    iconClass:
      "bg-[var(--color-bg-soft)] text-[var(--color-text-muted)]",
  },
  forbidden: {
    icon: <ShieldAlert size={28} aria-hidden="true" />,
    title: "Akses Ditolak",
    description:
      "Anda tidak memiliki izin untuk mengakses halaman ini. Hubungi administrator jika Anda merasa ini adalah kesalahan.",
    iconClass: "bg-[var(--color-danger-bg)] text-[var(--color-danger)]",
  },
  error: {
    icon: <TriangleAlert size={28} aria-hidden="true" />,
    title: "Terjadi Kesalahan",
    description: "Gagal memuat data. Silakan coba lagi.",
    iconClass: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  },
};

export function StateCard({
  variant = "empty",
  icon,
  title,
  description,
  action,
  className = "",
}: StateCardProps) {
  const fallback = DEFAULTS[variant];

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[16px] border border-[#E8E3E8] bg-white px-6 py-10 text-center ${className}`}
      role={variant === "forbidden" ? "alert" : undefined}
    >
      <span
        className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ${fallback.iconClass}`}
      >
        {icon ?? fallback.icon}
      </span>
      <h2 className="h5 fw-bold mb-1">{title ?? fallback.title}</h2>
      <p className="small text-secondary mb-0" style={{ maxWidth: "28rem" }}>
        {description ?? fallback.description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
