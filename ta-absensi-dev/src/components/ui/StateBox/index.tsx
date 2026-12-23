import { Alert } from "@/components/ui/Alert";

// State umum daftar/halaman: kosong, memuat (skeleton), gagal.
export function StateBox({
  kind,
  text,
  onRetry,
}: {
  kind: "empty" | "loading" | "error";
  text?: string;
  onRetry?: () => void;
}) {
  if (kind === "loading")
    return (
      <div className="placeholder-glow" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="placeholder col-12 rounded mb-2 py-3"
            style={{ backgroundColor: "#e5e7eb" }}
          />
        ))}
      </div>
    );
  if (kind === "error")
    return (
      <Alert variant="danger">
        {text ?? "Gagal memuat data."}{" "}
        {onRetry && (
          <button type="button" className="btn btn-link btn-sm p-0" onClick={onRetry}>
            Coba lagi
          </button>
        )}
      </Alert>
    );
  return (
    <div className="text-center text-secondary small py-5">
      {text ?? "Belum ada data."}
    </div>
  );
}
