import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarX,
  CheckCircle2,
  Clock,
  QrCode,
  RefreshCw,
  ShieldAlert,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { StateBox } from "@/components/ui/StateBox";
import { useHasRole } from "@/core/dummy/session";
import { BACKUP_CODE, CONFIRM_STATES, CURRENT_SLOT, type ConfirmState } from "../data/dummy";
import { PageHeader, ResultCard, ScenarioPicker, StatusBadge, useStateParam } from "../components/parts";

function DummyQrSvg() {
  const cells = [
    "111111101010101111111",
    "100000100101001000001",
    "101110101110101011101",
    "101110100011001011101",
    "101110101001101011101",
    "100000100110001000001",
    "111111101010101111111",
    "000000001101000000000",
    "101101110010110110101",
    "010010001101001001010",
    "110111010110111010110",
    "001001101001000101001",
    "101110110110101101101",
    "000000001010100010010",
    "111111101101011011011",
    "100000100010100100100",
    "101110101101110110111",
    "101110101010001001001",
    "101110100111011101110",
    "100000101000100010001",
    "111111101101101101101",
  ];
  return (
    <svg viewBox="0 0 21 21" width="240" height="240" aria-label="QR Kehadiran Guru">
      {cells.flatMap((row, y) =>
        [...row].map((c, x) =>
          c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#282333" /> : null,
        ),
      )}
    </svg>
  );
}

function CountdownRing({ sec }: { sec: number }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const ratio = Math.max(0, Math.min(1, sec / 30));
  const stroke = sec <= 5 ? "#b44343" : sec <= 10 ? "#a67c37" : "#2e7d4f";
  return (
    <div className="ta-countdown-ring">
      <svg width="52" height="52" viewBox="0 0 52 52" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="26" cy="26" r={r} fill="none" stroke="#ece8ee" strokeWidth="4" />
        <circle
          cx="26"
          cy="26"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - ratio)}
          strokeLinecap="round"
        />
      </svg>
      <span className="ta-countdown-ring__num" style={{ color: stroke }}>
        {sec}
      </span>
    </div>
  );
}

export function ConfirmPage() {
  const [, setParams] = useSearchParams();
  const isWali = useHasRole("wali_kelas");
  const state = useStateParam<ConfirmState>("default");
  const initialSec =
    state === "active30" ? 30 : state === "active24" ? 24 : state === "active05" ? 5 : 30;
  const [sec, setSec] = useState(initialSec);
  const isActive = state === "active30" || state === "active24" || state === "active05";

  useEffect(() => {
    setSec(initialSec);
  }, [initialSec, state]);

  useEffect(() => {
    if (!isActive || sec <= 0) return;
    const t = setTimeout(() => setSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [isActive, sec]);

  const setState = (s: ConfirmState) =>
    setParams((p) => {
      p.set("state", s);
      return p;
    });

  return (
    <div className="ta-page">
      <PageHeader
        title="Konfirmasi Kehadiran Guru"
        subtitle="Tampilkan QR ke guru yang masuk kelas Anda"
        badge={isWali ? "Alternatif Wali Kelas" : undefined}
      />

      {state === "loading" && (
        <div className="ta-qr-card">
          <StateBox kind="loading" />
        </div>
      )}

      {state === "default" && (
        <>
          <div className="ta-qr-card">
            <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-3"
                  style={{ width: 32, height: 32, background: "#f2edf4", color: "#4b4257" }}
                >
                  <Clock size={16} />
                </span>
                <span className="fw-semibold small" style={{ color: "#282333" }}>
                  Jam pelajaran berjalan
                </span>
              </div>
              <span
                className="badge rounded-pill px-3 py-2 fw-medium"
                style={{ background: "#282333", color: "#ffffff", fontSize: "0.75rem" }}
              >
                Berlangsung
              </span>
            </div>

            <h2 className="fw-bold mb-3" style={{ fontSize: "1.0625rem", color: "#282333" }}>
              {CURRENT_SLOT.subject}
            </h2>

            <div className="row g-3 small">
              <div className="col-6">
                <div className="text-secondary">Guru terjadwal</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  {CURRENT_SLOT.teacher}
                </div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Kelas</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  {CURRENT_SLOT.cls}
                </div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Waktu</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  {CURRENT_SLOT.time}
                </div>
              </div>
              <div className="col-6">
                <div className="text-secondary">Jam ke-</div>
                <div className="fw-bold" style={{ color: "#282333" }}>
                  {CURRENT_SLOT.period}
                </div>
              </div>
            </div>
          </div>

          <div className="ta-info-strip">
            <Clock size={15} className="flex-shrink-0" />
            <span>QR dan kode cadangan hanya berlaku 30 detik setelah dibuat.</span>
          </div>

          <div>
            <button
              type="button"
              className="ta-btn ta-btn--primary"
              style={{ height: 42, padding: "0 22px" }}
              onClick={() => setState("active30")}
            >
              <QrCode size={16} /> Generate QR
            </button>
          </div>
        </>
      )}

      {isActive && (
        <div className="ta-qr-grid">
          <div className="d-flex flex-column gap-3">
            <div className="ta-qr-card py-3 d-flex align-items-center gap-2 small fw-semibold" style={{ color: "#282333" }}>
              <Clock size={16} className="text-secondary flex-shrink-0" />
              <span>
                {CURRENT_SLOT.subject} · {CURRENT_SLOT.cls} · {CURRENT_SLOT.time}
              </span>
            </div>

            <div className="ta-qr-card d-flex align-items-center gap-3">
              <CountdownRing sec={sec} />
              <div>
                <div className="fw-bold small" style={{ color: "#282333" }}>
                  {sec > 0 ? "QR dan kode masih berlaku" : "QR kedaluwarsa"}
                </div>
                <div className="text-secondary" style={{ fontSize: "0.78125rem" }}>
                  {sec > 0
                    ? `Sisa ${sec} detik. Minta guru memindai sekarang.`
                    : "Silakan buat QR baru untuk guru memindai."}
                </div>
              </div>
            </div>

            <div className="ta-qr-card text-center py-4">
              <div className="text-secondary small mb-1">Kode cadangan</div>
              <div
                className="fw-bold font-monospace"
                style={{ fontSize: "1.5rem", letterSpacing: "0.08em", color: "#282333" }}
              >
                {BACKUP_CODE}
              </div>
            </div>

            {sec <= 0 && (
              <div>
                <button
                  type="button"
                  className="ta-btn ta-btn--primary"
                  onClick={() => setState("active30")}
                >
                  <RefreshCw size={15} /> Buat QR Baru
                </button>
              </div>
            )}
          </div>

          <div className="ta-qr-canvas-card">
            <DummyQrSvg />
          </div>
        </div>
      )}

      {state === "expired" && (
        <ResultCard
          icon={<Clock size={24} />}
          tone="warning"
          title="QR Kedaluwarsa"
          text="Batas waktu 30 detik telah habis. Buat QR baru agar guru dapat memindai."
        >
          <button
            type="button"
            className="ta-btn ta-btn--primary"
            onClick={() => setState("active30")}
          >
            <RefreshCw size={15} /> Buat QR Baru
          </button>
        </ResultCard>
      )}

      {(state === "recorded-hadir" || state === "recorded-pengganti" || state === "recorded-absent") && (
        <div className="ta-qr-card" style={{ maxWidth: 520 }}>
          <Alert
            variant={state === "recorded-absent" ? "danger" : "success"}
            icon={state === "recorded-absent" ? <XCircle size={16} /> : <CheckCircle2 size={16} />}
            className="small"
          >
            Kehadiran guru untuk jadwal ini sudah tercatat
          </Alert>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h6 fw-bold mb-0">{CURRENT_SLOT.subject}</h2>
            <StatusBadge
              status={
                state === "recorded-hadir"
                  ? "Hadir"
                  : state === "recorded-pengganti"
                    ? "Guru Pengganti"
                    : "Tidak Hadir"
              }
            />
          </div>
          <p className="small text-secondary mb-2">
            Guru terjadwal: <strong className="text-body">{CURRENT_SLOT.teacher}</strong>
            {state === "recorded-pengganti" && (
              <>
                {" "}
                · Diisi oleh <strong className="text-body">Yusuf Hidayat</strong>
              </>
            )}
          </p>
          <p className="small text-secondary mb-0">
            Generate QR disembunyikan karena jadwal ini sudah tercatat.
          </p>
        </div>
      )}

      {state === "not-active" && (
        <ResultCard
          icon={<Clock size={24} />}
          tone="muted"
          title="Tidak Ada Jam Pelajaran Aktif"
          text="QR hanya dapat dibuat saat jam pelajaran di kelas Anda sedang berlangsung."
        />
      )}

      {state === "activity" && (
        <ResultCard
          icon={<CalendarX size={24} />}
          tone="info"
          title="Sedang Kegiatan Sekolah"
          text="Jadwal pelajaran digantikan oleh kegiatan sekolah. Konfirmasi QR guru tidak diperlukan."
        />
      )}

      {state === "rate-limited" && (
        <ResultCard
          icon={<TriangleAlert size={24} />}
          tone="warning"
          title="Terlalu Banyak Permintaan"
          text="Anda membuat QR terlalu sering. Tunggu beberapa saat sebelum mencoba lagi."
        />
      )}

      {state === "forbidden" && (
        <ResultCard
          icon={<ShieldAlert size={24} />}
          tone="danger"
          title="Akses Ditolak"
          text="Anda tidak terdaftar sebagai Siswa Inti atau Wali Kelas untuk kelas ini."
        />
      )}

      {state === "error" && (
        <ResultCard
          icon={<TriangleAlert size={24} />}
          tone="danger"
          title="Gagal Memuat Jadwal"
          text="Terjadi kesalahan saat memeriksa jam pelajaran aktif."
        >
          <button
            type="button"
            className="ta-btn ta-btn--outline-dark"
            onClick={() => setState("default")}
          >
            Coba Lagi
          </button>
        </ResultCard>
      )}

      <ScenarioPicker options={CONFIRM_STATES} current={state} />
    </div>
  );
}
