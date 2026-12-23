import { AlertTriangle, Inbox } from "lucide-react";
import { Button } from "@/components/ui/Button";
import "./StateBox.css";

// State umum daftar/halaman: kosong, memuat (skeleton), gagal.
export function StateBox({
  kind,
  text,
  description,
  onRetry,
}: {
  kind: "empty" | "loading" | "error";
  text?: string;
  description?: string;
  onRetry?: () => void;
}) {
  if (kind === "loading")
    return (
      <div className="placeholder-glow" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="placeholder col-12 rounded mb-2 py-3"
            style={{ backgroundColor: "var(--color-border-subtle)" }}
          />
        ))}
      </div>
    );

  const isError = kind === "error";
  const Icon = isError ? AlertTriangle : Inbox;
  return (
    <div className={`ui-state ui-state--${kind}`} role={isError ? "alert" : undefined}>
      <span className="ui-state__tile">
        <Icon size={28} aria-hidden="true" />
      </span>
      <p className="ui-state__title">
        {text ?? (isError ? "Gagal memuat data." : "Belum ada data.")}
      </p>
      {description && <p className="ui-state__desc">{description}</p>}
      {isError && onRetry && (
        <Button type="button" variant="outline" className="ui-state__action" onClick={onRetry}>
          Coba lagi
        </Button>
      )}
    </div>
  );
}
