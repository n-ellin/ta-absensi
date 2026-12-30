import { Camera, Clock, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useQrCamera } from "../hooks/useQrCamera";
import { InfoStrip, ResultCard } from "./parts";

export function ScanFrame() {
  return (
    <div className="ta-scan-corners">
      {["tl", "tr", "bl", "br"].map((corner) => <span key={corner} className={`ta-scan-corner ta-scan-corner--${corner}`} />)}
    </div>
  );
}

export function CameraScanner({ onDetected, demo }: { demo: boolean; onDetected: (raw: string) => void }) {
  const { readerId, status, errorMsg, retry, switchCamera } = useQrCamera(onDetected);
  const blocked = status === "denied" || status === "error";

  return (
    <>
      <div className={`ta-scan-box ${blocked ? "d-none" : ""}`}>
        <div id={readerId} className="w-100 h-100 position-absolute top-0 start-0" style={{ visibility: status === "active" ? "visible" : "hidden" }} />
        {status === "active" ? (
          <>
            <ScanFrame />
            <span className="ta-scan-line" />
            <Button variant="custom" type="button" onClick={switchCamera} className="btn btn-dark position-absolute top-0 end-0 m-2 p-2 d-inline-flex" title="Ganti kamera" aria-label="Ganti kamera">
              <RefreshCw size={20} />
            </Button>
            <div className="ta-scan-hint">Arahkan kamera ke QR dari HP siswa</div>
          </>
        ) : (
          <div className="p-4 text-center" role="status">
            <Loader2 size={36} className="spinner-border border-0 mb-2" />
            <div className="small">Membuka kamera…</div>
          </div>
        )}
      </div>

      {blocked ? (
        <>
          <ResultCard
            tone="muted"
            icon={<Camera size={22} />}
            title={status === "denied" ? "Akses kamera belum diizinkan" : "Kamera tidak dapat dibuka"}
            text={status === "denied"
              ? "Izinkan akses kamera di pengaturan HP untuk memindai QR. Anda tetap bisa memakai kode cadangan."
              : errorMsg}
          />
          <Button type="button" onClick={retry}>Coba Lagi</Button>
        </>
      ) : (
        <InfoStrip icon={<Clock size={16} />}>QR dan kode hanya berlaku 30 detik. Jika kedaluwarsa, minta dibuat ulang.</InfoStrip>
      )}

      {demo && (
        <Button variant="custom" type="button" className="btn btn-link btn-sm" onClick={() => onDetected("DEMO:HADIR")}>Simulasikan pindai QR</Button>
      )}
    </>
  );
}
