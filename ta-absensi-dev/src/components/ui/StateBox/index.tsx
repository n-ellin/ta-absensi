import type { ReactNode } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import school from "@/assets/school-illustration.svg";
import "./StateBox.css";

/** Kartu di tengah halaman: akses ditolak, data tidak ditemukan. */
export function StatePage({ icon, title, text, children }: { icon?: ReactNode; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="ui-state-page">
      <div className="ui-state-page__card">
        {icon ?? <span className="ui-state-page__school"><img src={school} alt="" /></span>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
        {children}
      </div>
    </div>
  );
}

// State umum daftar/halaman: kosong, memuat (skeleton), gagal.
export function StateBox({
  kind,
  text,
  hint,
  onRetry,
}: {
  kind: "empty" | "loading" | "error";
  text?: string;
  hint?: string;
  onRetry?: () => void;
}) {
  if (kind === "loading")
    return (
      <div className="ui-state-skeleton" role="status" aria-busy="true" aria-label="Memuat data">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}><i /><i /></div>
        ))}
      </div>
    );
  if (kind === "error")
    return (
      <div className="ui-state" role="alert">
        <span className="ui-state__error"><TriangleAlert size={20} /></span>
        <p>{text ?? "Gagal memuat data. Coba lagi."}</p>
        {onRetry && (
          <button type="button" className="ui-state__retry" onClick={onRetry}>
            <RotateCw size={14} /> Coba Lagi
          </button>
        )}
      </div>
    );
  return (
    <div className="ui-state">
      <img src={school} alt="" />
      <p>{text ?? "Belum ada data."}</p>
      {hint && <small>{hint}</small>}
    </div>
  );
}
