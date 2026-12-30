import { Keyboard, Loader2, QrCode } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { CameraScanner } from "../components/CameraScanner";
import { PageHeader } from "../components/parts";
import { ScanDesktopNotice } from "../components/ScanDesktopNotice";
import { ScanFailure, ScanSuccess } from "../components/ScanResult";
import { useScanPage } from "../hooks/useScanPage";

export default function ScanPage() {
  const page = useScanPage();
  const { state, waitSeconds } = page;
  if (!page.isMobile) return <ScanDesktopNotice />;

  const camera = state === "camera" || state === "verifying" || state === "camera-denied";
  const success = state === "success-hadir" || state === "success-pengganti";
  // Sebab yang tidak hilang dengan memindai ulang cukup diberi "Kembali".
  const final = state === "already-recorded" || state === "window-closed" || state === "already-absent";

  return (
    <div className="ta-page ta-page--phone ta-page--footer">
      <PageHeader title="Scan Kehadiran" subtitle={camera ? "Pindai QR dari HP Siswa Inti atau Wali Kelas" : undefined} />

      {success ? (
        <ScanSuccess substitute={state === "success-pengganti"} slot={page.slot} />
      ) : state === "verifying" ? (
        <div className="ta-scan-box" role="status">
          <Loader2 size={36} className="spinner-border border-0 mb-2" />
          <div className="small">Memverifikasi kode…</div>
        </div>
      ) : camera ? (
        <CameraScanner demo={page.demo} onDetected={page.onDetected} />
      ) : (
        <ScanFailure state={state} message={page.message} />
      )}

      {!success && (
        <div className="ta-footer">
          {final && <Button variant="outline" type="button" onClick={page.scanAgain}>Kembali</Button>}
          {state === "inactive" && <Link to="/dashboard" className="btn btn-outline-secondary w-100 py-2 fw-medium">Kembali ke Beranda</Link>}
          {!camera && !final && state !== "inactive" && (
            <Button type="button" onClick={page.scanAgain} disabled={waitSeconds > 0}>
              <QrCode size={16} /> Pindai Lagi{waitSeconds > 0 && ` (tunggu ${waitSeconds} detik)`}
            </Button>
          )}
          {!final && state !== "inactive" && state !== "rate-limited" && (
            <Link to={`/kehadiran-guru/kode-cadangan${page.query}`} className="btn btn-outline-secondary w-100 py-2 fw-medium d-flex align-items-center justify-content-center gap-2">
              <Keyboard size={16} /> Input Kode Cadangan?
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
