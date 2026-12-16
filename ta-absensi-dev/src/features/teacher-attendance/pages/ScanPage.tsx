import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  Clock,
  Info,
  Keyboard,
  Loader2,
  RefreshCw,
  ShieldAlert,
  UserX,
  XCircle,
} from "lucide-react";
import { SCAN_STATE_LABEL, type ScanState } from "../data/dummy";
import { useIsMobileDevice } from "../hooks/useIsMobileDevice";
import {
  PageHeader,
  ResultCard,
  ScenarioPicker,
  StatusBadge,
  useStateParam,
} from "../components/parts";

interface BarcodeResult {
  rawValue?: string;
}
interface BarcodeDetectorLike {
  detect: (source: HTMLVideoElement) => Promise<BarcodeResult[]>;
}
type BarcodeDetectorCtor = new (opts: { formats: string[] }) => BarcodeDetectorLike;

function CameraScanner({
  onDetected,
  simulateTo,
}: {
  onDetected: (raw: string) => void;
  simulateTo: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<"starting" | "active" | "denied" | "error">("starting");
  const [errorMsg, setErrorMsg] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;

    async function start() {
      stopStream();
      setStatus("starting");
      setErrorMsg("");

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setErrorMsg("Browser tidak mendukung akses kamera atau halaman tidak dibuka lewat HTTPS/localhost.");
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing } },
          audio: false,
        });
      } catch (err) {
        const name = (err as DOMException)?.name;
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          if (!cancelled) setStatus("denied");
          return;
        }
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } catch (err2) {
          if (cancelled) return;
          const name2 = (err2 as DOMException)?.name;
          if (name2 === "NotAllowedError" || name2 === "PermissionDeniedError") {
            setStatus("denied");
          } else {
            setStatus("error");
            setErrorMsg("Kamera tidak ditemukan atau sedang dipakai aplikasi lain.");
          }
          return;
        }
      }

      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        try {
          await video.play();
        } catch {
          // autoplay mungkin tertunda
        }
      }
      setStatus("active");

      const Ctor = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
      if (Ctor && video) {
        const detector = new Ctor({ formats: ["qr_code"] });
        const scanLoop = async () => {
          if (cancelled || !videoRef.current) return;
          if (videoRef.current.readyState >= 2) {
            try {
              const codes = await detector.detect(videoRef.current);
              const val = codes[0]?.rawValue;
              if (val) {
                stopStream();
                onDetected(val);
                return;
              }
            } catch {
              // abaikan error per frame
            }
          }
          rafId = window.setTimeout(scanLoop, 250);
        };
        rafId = window.setTimeout(scanLoop, 400);
      }
    }

    void start();

    return () => {
      cancelled = true;
      window.clearTimeout(rafId);
      stopStream();
    };
  }, [facing, retryKey, onDetected, stopStream]);

  return (
    <>
      <div className="ta-scan-box mb-3">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-100 h-100"
          style={{
            objectFit: "cover",
            display: status === "active" ? "block" : "none",
          }}
        />

        {status === "active" && (
          <>
            <div className="ta-scan-corners">
              <span className="ta-scan-corner ta-scan-corner--tl" />
              <span className="ta-scan-corner ta-scan-corner--tr" />
              <span className="ta-scan-corner ta-scan-corner--bl" />
              <span className="ta-scan-corner ta-scan-corner--br" />
            </div>
            <button
              type="button"
              onClick={() => setFacing((f) => (f === "environment" ? "user" : "environment"))}
              className="btn btn-dark btn-sm position-absolute top-0 end-0 m-3 d-inline-flex align-items-center gap-1 opacity-75"
              title="Ganti kamera"
            >
              <RefreshCw size={14} /> Balik
            </button>
            <div
              className="position-absolute bottom-0 start-0 end-0 py-2 px-3 small text-center"
              style={{ background: "rgba(40, 35, 51, 0.55)" }}
            >
              Arahkan kamera ke QR dari HP siswa
            </div>
          </>
        )}

        {status === "starting" && (
          <div className="p-4 text-center">
            <Loader2 size={36} className="spinner-border border-0 mb-2" />
            <div className="small">Membuka kamera…</div>
          </div>
        )}

        {status === "denied" && (
          <div className="p-4 text-center">
            <CameraOff size={40} className="mb-2" />
            <div className="fw-semibold mb-1">Akses kamera belum diizinkan</div>
            <p className="small opacity-75">
              Izinkan akses kamera di browser/HP Anda untuk memindai QR. Anda tetap bisa memakai kode cadangan.
            </p>
            <button
              type="button"
              className="btn btn-light btn-sm d-inline-flex align-items-center gap-1"
              onClick={() => setRetryKey((k) => k + 1)}
            >
              <Camera size={14} /> Coba Izinkan Lagi
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="p-4 text-center">
            <CameraOff size={40} className="mb-2" />
            <div className="fw-semibold mb-1">Kamera tidak dapat dibuka</div>
            <p className="small opacity-75">{errorMsg}</p>
            <button
              type="button"
              className="btn btn-light btn-sm d-inline-flex align-items-center gap-1"
              onClick={() => setRetryKey((k) => k + 1)}
            >
              <RefreshCw size={14} /> Coba Lagi
            </button>
          </div>
        )}
      </div>

      <div className="ta-info-strip mb-3">
        <Clock size={16} className="flex-shrink-0" />
        <span>QR dan kode hanya berlaku 30 detik. Jika kedaluwarsa, minta dibuat ulang.</span>
      </div>

      <div className="text-center mb-2">
        <Link to={simulateTo} className="small text-secondary text-decoration-underline">
          Simulasikan pindai QR
        </Link>
      </div>
    </>
  );
}

export default function ScanPage() {
  const isMobile = useIsMobileDevice();
  const state = useStateParam<ScanState>("camera");
  const [scannedValue, setScannedValue] = useState<string | null>(null);
  const dev = new URLSearchParams(window.location.search).get("device");
  const q = dev ? `?device=${dev}` : "";

  const handleDetected = useCallback((raw: string) => {
    setScannedValue(raw);
  }, []);

  // E6-71: scan hanya di HP (Desktop guard sesuai Figma)
  if (!isMobile) {
    return (
      <div className="ta-page">
        <PageHeader
          title="Scan Kehadiran"
          subtitle="Konfirmasi kehadiran mengajar lewat QR atau kode cadangan"
        />

        <div className="ta-tabs">
          <Link to="/kehadiran-guru/riwayat" className="ta-tab">
            Riwayat Kehadiran
          </Link>
          <span className="ta-tab is-active">Scan Kehadiran</span>
        </div>

        <div className="mt-2">
          <ResultCard
            tone="muted"
            icon={<Info size={22} />}
            title="Scan hanya tersedia di HP"
            text="Buka E-Absensi lewat browser di HP Anda untuk memindai QR atau memasukkan kode cadangan dari Siswa Inti atau Wali Kelas."
          />
          <div className="text-center mt-3">
            <Link to="/kehadiran-guru/riwayat" className="ta-btn ta-btn--outline-dark">
              Lihat Riwayat Kehadiran
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const back = (
    <Link
      to={`/kehadiran-guru/scan${q}`}
      onClick={() => setScannedValue(null)}
      className="ta-btn ta-btn--outline-dark w-100"
    >
      Kembali
    </Link>
  );
  const retry = (
    <Link
      to={`/kehadiran-guru/scan${q}`}
      onClick={() => setScannedValue(null)}
      className="ta-btn ta-btn--primary w-100 mb-2"
    >
      Pindai Lagi
    </Link>
  );
  const codeBtn = (
    <Link to={`/kehadiran-guru/kode-cadangan${q}`} className="ta-btn ta-btn--outline-dark w-100 mt-2">
      <Keyboard size={16} /> Input Kode Cadangan?
    </Link>
  );

  const effectiveState: ScanState = scannedValue ? "success-hadir" : state;

  let body;
  switch (effectiveState) {
    case "success-hadir":
    case "success-pengganti":
      body = (
        <div className="d-flex flex-column gap-3">
          <ResultCard
            tone="success"
            icon={<CheckCircle2 size={24} />}
            title="Kehadiran Anda tercatat"
            text="Anda dikonfirmasi pada jam pelajaran ini. Mengalihkan ke form absensi siswa..."
          />

          <div className="ta-qr-card">
            <div className="row g-3 small">
              <div className="col-6">
                <div className="text-secondary">Mata pelajaran</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  Pemrograman Web
                </div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Kelas</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  XI RPL 1
                </div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Waktu</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  07.00–08.30
                </div>
              </div>
              <div className="col-6">
                <div className="text-secondary mb-1">Status</div>
                <StatusBadge
                  status={effectiveState === "success-pengganti" ? "Guru Pengganti" : "Hadir"}
                />
              </div>
            </div>
            {scannedValue && (
              <div className="mt-3 pt-2 border-top small text-break text-secondary">
                <strong>QR Terbaca:</strong> {scannedValue}
              </div>
            )}
          </div>

          <div>
            <div className="small text-secondary mb-2">Membuka absensi siswa...</div>
            <div className="progress" style={{ height: 5, background: "#ece8ee" }}>
              <div className="progress-bar" style={{ width: "58%", background: "#2e7d4f" }} />
            </div>
          </div>

          {scannedValue && (
            <button
              type="button"
              className="ta-btn ta-btn--outline-dark w-100"
              onClick={() => setScannedValue(null)}
            >
              Pindai Lagi
            </button>
          )}
        </div>
      );
      break;
    case "expired":
      body = (
        <ResultCard
          tone="warning"
          icon={<Clock size={24} />}
          title="QR/kode sudah tidak berlaku"
          text="Minta digenerate ulang. QR dan kode hanya berlaku 30 detik."
        >
          {retry}
          {codeBtn}
        </ResultCard>
      );
      break;
    case "invalid":
      body = (
        <ResultCard
          tone="danger"
          icon={<XCircle size={24} />}
          title="QR atau kode tidak dikenali"
          text="Pastikan Anda memindai QR dari E-Absensi atau periksa huruf dan angka pada kode."
        >
          {retry}
          {codeBtn}
        </ResultCard>
      );
      break;
    case "already-recorded":
      body = (
        <ResultCard
          tone="info"
          icon={<CheckCircle2 size={24} />}
          title="Kehadiran sudah tercatat"
          text="Kehadiran untuk jadwal ini sudah tercatat atas nama Rina Marlina."
        >
          {back}
        </ResultCard>
      );
      break;
    case "rate-limited":
      body = (
        <ResultCard
          tone="warning"
          icon={<AlertCircle size={24} />}
          title="Terlalu banyak percobaan"
          text="Tunggu sebentar sebelum memindai atau memasukkan kode lagi."
        >
          <button type="button" className="ta-btn ta-btn--primary w-100" disabled>
            Pindai Lagi (tunggu 45 detik)
          </button>
        </ResultCard>
      );
      break;
    case "inactive":
      body = (
        <ResultCard
          tone="danger"
          icon={<UserX size={24} />}
          title="Akun Anda sedang nonaktif"
          text="Anda tidak dapat mengonfirmasi kehadiran saat ini."
        >
          <Link to="/" className="ta-btn ta-btn--outline-dark w-100">
            Keluar
          </Link>
        </ResultCard>
      );
      break;
    case "window-closed":
      body = (
        <ResultCard
          tone="warning"
          icon={<ShieldAlert size={24} />}
          title="Jendela konfirmasi sudah ditutup"
          text="Jendela konfirmasi untuk jam pelajaran ini sudah ditutup karena jam telah berakhir."
        >
          {back}
        </ResultCard>
      );
      break;
    case "already-absent":
      body = (
        <ResultCard
          tone="danger"
          icon={<XCircle size={24} />}
          title="Tercatat Tidak Hadir"
          text="Jam pelajaran ini sudah berakhir dan tercatat Tidak Hadir. Hubungi Admin atau Waka Kurikulum jika perlu koreksi."
        >
          {back}
        </ResultCard>
      );
      break;
    default:
      body = (
        <div>
          {state === "camera-denied" ? (
            <div className="ta-scan-box p-4 text-center mb-3">
              <CameraOff size={40} className="mb-2" />
              <div className="fw-semibold mb-1">Akses kamera belum diizinkan</div>
              <p className="small opacity-75">
                Izinkan akses kamera di pengaturan HP untuk memindai QR. Anda tetap bisa memakai kode cadangan.
              </p>
              <Link to={`/kehadiran-guru/scan${q}`} className="btn btn-light btn-sm">
                Coba Lagi
              </Link>
            </div>
          ) : state === "verifying" ? (
            <div className="ta-scan-box p-4 text-center mb-3">
              <Loader2 size={36} className="spinner-border border-0 mb-2" />
              <div className="small">Memverifikasi kode…</div>
            </div>
          ) : (
            <CameraScanner
              onDetected={handleDetected}
              simulateTo={`/kehadiran-guru/scan?state=success-hadir${dev ? `&device=${dev}` : ""}`}
            />
          )}
          {codeBtn}
        </div>
      );
  }

  return (
    <div className="mx-auto w-100 ta-page" style={{ maxWidth: 420 }}>
      <PageHeader
        title="Scan Kehadiran"
        subtitle="Pindai QR dari HP Siswa Inti atau Wali Kelas"
      />
      {body}
      <ScenarioPicker options={Object.keys(SCAN_STATE_LABEL)} current={effectiveState} />
    </div>
  );
}
