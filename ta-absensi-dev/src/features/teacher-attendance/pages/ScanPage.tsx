import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/core/store/authStore";
import { teacherAttendanceService } from "../services/teacherAttendanceService";
import { isAxiosError } from "axios";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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

function CameraScanner({
  onDetected, demo,
}: {
  demo: boolean;
  onDetected: (raw: string) => void;
}) {
  const readerId = useId();
  const queue = useRef(Promise.resolve());
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const [status, setStatus] = useState<
    "starting" | "active" | "denied" | "error"
  >("starting");
  const [errorMsg, setErrorMsg] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let finish!: (value?: string) => void;
    const result = new Promise<string | undefined>((resolve) => {
      finish = resolve;
    });

    // Tunggu sesi sebelumnya berhenti sebelum memakai container yang sama.
    queue.current = queue.current.then(async () => {
      if (cancelled) return;
      setStatus("starting");
      setErrorMsg("");

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setErrorMsg(
          "Browser tidak mendukung akses kamera atau halaman tidak dibuka lewat HTTPS/localhost.",
        );
        return;
      }

      const container = document.getElementById(readerId);
      try {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } =
          await import("html5-qrcode");
        if (cancelled) return;
        const scanner = new Html5Qrcode(readerId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        await scanner.start(
          { facingMode: facing },
          { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
          (decodedText) => {
            if (!cancelled && decodedText) finish(decodedText);
          },
          // Frame tanpa QR adalah kondisi normal.
          () => {},
        );
        if (!cancelled) setStatus("active");
        const decodedText = await result;
        await scanner.stop();
        if (!cancelled && decodedText) onDetected(decodedText);
      } catch (error) {
        const stream = container?.querySelector("video")?.srcObject;
        if (stream instanceof MediaStream)
          stream.getTracks().forEach((track) => track.stop());
        if (cancelled) return;
        if (
          /NotAllowedError|PermissionDeniedError|permission denied/i.test(
            String(error),
          )
        ) {
          setStatus("denied");
        } else {
          setStatus("error");
          setErrorMsg(
            "Periksa koneksi dan pastikan kamera tersedia serta tidak dipakai aplikasi lain.",
          );
        }
      }
    });

    return () => {
      cancelled = true;
      finish();
    };
  }, [facing, retryKey, onDetected, readerId]);

  return (
    <>
      <div className="ta-scan-box mb-3">
        <div
          id={readerId}
          className="w-100 h-100 position-absolute top-0 start-0"
          style={{ visibility: status === "active" ? "visible" : "hidden" }}
        />
        {status === "active" && (
          <>
            <div className="ta-scan-corners">
              <span className="ta-scan-corner ta-scan-corner--tl" />
              <span className="ta-scan-corner ta-scan-corner--tr" />
              <span className="ta-scan-corner ta-scan-corner--bl" />
              <span className="ta-scan-corner ta-scan-corner--br" />
            </div>
            <span className="ta-scan-line" />
            <Button variant="custom"
              type="button"
              onClick={() =>
                setFacing((f) => (f === "environment" ? "user" : "environment"))
              }
              className="btn btn-dark position-absolute top-0 end-0 m-3 p-0 d-inline-flex align-items-center justify-content-center"
              style={{ width: 40, height: 40 }}
              title="Ganti kamera"
              aria-label="Ganti kamera"
            >
              <RefreshCw size={22} />
            </Button>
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
              Izinkan akses kamera di browser/HP Anda untuk memindai QR. Anda
              tetap bisa memakai kode cadangan.
            </p>
            <Button variant="custom"
              type="button"
              className="btn btn-light btn-sm d-inline-flex align-items-center gap-1"
              onClick={() => setRetryKey((k) => k + 1)}
            >
              <Camera size={14} /> Coba Izinkan Lagi
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="p-4 text-center">
            <CameraOff size={40} className="mb-2" />
            <div className="fw-semibold mb-1">Kamera tidak dapat dibuka</div>
            <p className="small opacity-75">{errorMsg}</p>
            <Button variant="custom"
              type="button"
              className="btn btn-light btn-sm d-inline-flex align-items-center gap-1"
              onClick={() => setRetryKey((k) => k + 1)}
            >
              <RefreshCw size={14} /> Coba Lagi
            </Button>
          </div>
        )}
      </div>

      <div className="ta-info-strip mb-3">
        <Clock size={16} className="flex-shrink-0" />
        <span>
          QR dan kode hanya berlaku 30 detik. Jika kedaluwarsa, minta dibuat
          ulang.
        </span>
      </div>

      {demo && <div className="text-center mb-2">
        <Link
          to="."
          onClick={event => { event.preventDefault(); onDetected("DEMO:HADIR"); }}
          className="small text-secondary text-decoration-underline"
        >
          Simulasikan pindai QR
        </Link>
      </div>}
    </>
  );
}

// Local demo responses only. Unknown camera payloads must never imply attendance.
function verifyDemoScan(raw: string): ScanState {
  switch (raw.trim()) {
    case "DEMO:HADIR": return "success-hadir";
    case "DEMO:PENGGANTI": return "success-pengganti";
    case "DEMO:EXPIRED": return "expired";
    case "DEMO:RECORDED": return "already-recorded";
    case "DEMO:LIMIT": return "rate-limited";
    case "DEMO:INACTIVE": return "inactive";
    case "DEMO:CLOSED": return "window-closed";
    case "DEMO:ABSENT": return "already-absent";
    default: return "invalid";
  }
}

export default function ScanPage() {
  const location = useLocation();
  return <ScanSession key={location.key} />;
}

function ScanSession() {
  const isMobile = useIsMobileDevice();
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const navigate = useNavigate();
  const [error,setError] = useState("");
  const scenario = useStateParam<ScanState>("camera");
  const state = demo ? scenario : "camera";
  const [scannedValue, setScannedValue] = useState<string | null>(null);
  const dev = new URLSearchParams(window.location.search).get("device");
  const q = dev ? `?device=${dev}` : "";

  const [result, setResult] = useState<ScanState | null>(null);
  useEffect(() => {
    if (!demo || !scannedValue) return;
    const timer = window.setTimeout(() => setResult(verifyDemoScan(scannedValue)), 600);
    return () => window.clearTimeout(timer);
  }, [scannedValue, demo]);

  const handleDetected = useCallback(async (raw: string) => {
    setResult(null);
    setScannedValue(raw);
    if (!demo) {
      try {
        await teacherAttendanceService.confirm({ qr_token: raw });
        navigate("/kehadiran-guru/riwayat");
      } catch (err) {
        setError((isAxiosError(err) && err.response?.data?.message) || "Gagal mengonfirmasi kehadiran.");
        setResult("invalid");
      }
    }
  }, [demo, navigate]);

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
            <Link
              to="/kehadiran-guru/riwayat"
              className="ta-btn ta-btn--outline-dark"
            >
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
    <Link
      to={`/kehadiran-guru/kode-cadangan${q}`}
      className="ta-btn ta-btn--outline-dark w-100 mt-2"
    >
      <Keyboard size={16} /> Input Kode Cadangan?
    </Link>
  );

  const effectiveState: ScanState = scannedValue ? (result ?? "verifying") : state;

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
                  status={
                    effectiveState === "success-pengganti"
                      ? "Guru Pengganti"
                      : "Hadir"
                  }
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
            <div className="small text-secondary mb-2">
              Membuka absensi siswa...
            </div>
            <div
              className="progress"
              style={{ height: 5, background: "#ece8ee" }}
            >
              <div
                className="progress-bar"
                style={{ width: "58%", background: "#2e7d4f" }}
              />
            </div>
          </div>

          {scannedValue && (
            <Button variant="custom"
              type="button"
              className="ta-btn ta-btn--outline-dark w-100"
              onClick={() => setScannedValue(null)}
            >
              Pindai Lagi
            </Button>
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
          text={error || "Pastikan Anda memindai QR dari E-Absensi atau periksa huruf dan angka pada kode."}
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
          <Button variant="custom"
            type="button"
            className="ta-btn ta-btn--primary w-100"
            disabled
          >
            Pindai Lagi (tunggu 45 detik)
          </Button>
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
          <Link to="/dashboard" className="ta-btn ta-btn--outline-dark w-100">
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
              <div className="fw-semibold mb-1">
                Akses kamera belum diizinkan
              </div>
              <p className="small opacity-75">
                Izinkan akses kamera di pengaturan HP untuk memindai QR. Anda
                tetap bisa memakai kode cadangan.
              </p>
              <Link
                to={`/kehadiran-guru/scan${q}`}
                className="btn btn-light btn-sm"
              >
                Coba Lagi
              </Link>
            </div>
          ) : effectiveState === "verifying" ? (
            <div className="ta-scan-box p-4 text-center mb-3">
              <Loader2 size={36} className="spinner-border border-0 mb-2" />
              <div className="small">Memverifikasi kode…</div>
            </div>
          ) : (
            <CameraScanner demo={demo} onDetected={handleDetected} />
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
      <ScenarioPicker
        options={Object.keys(SCAN_STATE_LABEL)}
        current={effectiveState}
      />
    </div>
  );
}
