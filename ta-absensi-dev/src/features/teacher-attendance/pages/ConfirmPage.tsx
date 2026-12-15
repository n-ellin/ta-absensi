import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CalendarX, CheckCircle2, Clock, QrCode, RefreshCw, ShieldAlert, TriangleAlert, XCircle,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StateBox } from "@/components/ui/StateBox";
import { BACKUP_CODE, CONFIRM_STATES, CURRENT_SLOT, type ConfirmState } from "../data/dummy";
import { PageHeader, ResultCard, ScenarioPicker, StatusBadge, useStateParam } from "../components/parts";

function DummyQrSvg() {
  // Placeholder pola QR statis untuk slicing UI dummy
  const cells = [
    "1111101011111", "1000100110001", "1010101010101", "1000101110001", "1111101011111",
    "0000001000000", "1011010110101", "0100101001010", "1111100110110", "1000101010011",
    "1010101101001", "1000100010110", "1111101011011",
  ];
  return (
    <svg viewBox="0 0 13 13" width="180" height="180" aria-label="QR Kehadiran Guru" className="border rounded p-2 bg-white">
      {cells.flatMap((row, y) =>
        [...row].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#282333" /> : null)),
      )}
    </svg>
  );
}

export function ConfirmPage() {
  const [, setParams] = useSearchParams();
  const state = useStateParam<ConfirmState>("default");
  const initialSec = state === "active30" ? 30 : state === "active24" ? 24 : state === "active05" ? 5 : 30;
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

  const setState = (s: ConfirmState) => setParams((p) => { p.set("state", s); return p; });

  return (
    <>
      <PageHeader
        title="Konfirmasi Kehadiran Guru"
        subtitle="Tampilkan QR ke guru yang masuk kelas"
      />

      {state === "loading" && <StateBox kind="loading" />}

      {state === "default" && (
        <div className="bg-white border rounded-3 p-4 mx-auto" style={{ maxWidth: 480 }}>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="small text-secondary">Jam pelajaran berjalan</span>
            <span className="badge rounded-pill" style={{ background: "var(--color-success-bg)", color: "var(--color-success)" }}>
              Berlangsung
            </span>
          </div>
          <h2 className="h5 fw-bold mb-1">{CURRENT_SLOT.subject}</h2>
          <p className="small text-secondary mb-3">
            Guru terjadwal: <strong className="text-body">{CURRENT_SLOT.teacher}</strong>
          </p>
          <div className="row g-2 small mb-3 bg-light rounded-3 p-2">
            <div className="col-4"><div className="text-secondary">Kelas</div><div className="fw-semibold">{CURRENT_SLOT.cls}</div></div>
            <div className="col-4"><div className="text-secondary">Waktu</div><div className="fw-semibold">{CURRENT_SLOT.time}</div></div>
            <div className="col-4"><div className="text-secondary">Jam ke-</div><div className="fw-semibold">{CURRENT_SLOT.period}</div></div>
          </div>
          <p className="small text-secondary mb-3">QR dan kode cadangan hanya berlaku 30 detik setelah dibuat.</p>
          <Button onClick={() => setState("active30")}>
            <QrCode size={16} /> Generate QR
          </Button>
        </div>
      )}

      {isActive && (
        <div className="bg-white border rounded-3 p-4 text-center mx-auto" style={{ maxWidth: 460 }}>
          <div className="small text-secondary mb-3">
            {CURRENT_SLOT.subject} · {CURRENT_SLOT.cls} · {CURRENT_SLOT.time}
          </div>
          <div className="mb-3"><DummyQrSvg /></div>
          <div className="h3 fw-bold mb-1" style={{ color: sec <= 5 ? "var(--color-danger)" : "var(--color-brand-primary)" }}>
            {sec}
          </div>
          <div className="fw-semibold small mb-1">{sec > 0 ? "QR dan kode masih berlaku" : "QR kedaluwarsa"}</div>
          <p className="small text-secondary mb-3">
            {sec > 0 ? `Sisa ${sec} detik. Minta guru memindai sekarang.` : "Silakan buat QR baru untuk guru memindai."}
          </p>
          <div className="bg-light border rounded-3 py-2 px-3 mb-3">
            <div className="small text-secondary">Kode cadangan</div>
            <div className="h5 fw-bold font-monospace mb-0">{BACKUP_CODE}</div>
          </div>
          {sec <= 0 && (
            <Button onClick={() => setState("active30")}>
              <RefreshCw size={15} /> Buat QR Baru
            </Button>
          )}
        </div>
      )}

      {state === "expired" && (
        <ResultCard
          icon={<Clock size={40} />}
          tone="warning"
          title="QR Kedaluwarsa"
          text="Batas waktu 30 detik telah habis. Buat QR baru agar guru dapat memindai."
        >
          <Button onClick={() => setState("active30")}><RefreshCw size={15} /> Buat QR Baru</Button>
        </ResultCard>
      )}

      {(state === "recorded-hadir" || state === "recorded-pengganti" || state === "recorded-absent") && (
        <div className="bg-white border rounded-3 p-4 mx-auto" style={{ maxWidth: 480 }}>
          <Alert variant={state === "recorded-absent" ? "danger" : "success"} icon={state === "recorded-absent" ? <XCircle size={16} /> : <CheckCircle2 size={16} />} className="small">
            Kehadiran guru untuk jadwal ini sudah tercatat
          </Alert>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h5 fw-bold mb-0">{CURRENT_SLOT.subject}</h2>
            <StatusBadge status={state === "recorded-hadir" ? "Hadir" : state === "recorded-pengganti" ? "Pengganti" : "Tidak Hadir"} />
          </div>
          <p className="small text-secondary mb-2">
            Guru terjadwal: <strong className="text-body">{CURRENT_SLOT.teacher}</strong>
            {state === "recorded-pengganti" && <> · Diisi oleh <strong className="text-body">Yusuf Hidayat</strong></>}
          </p>
          <p className="small text-secondary mb-0">Generate QR disembunyikan karena jadwal ini sudah tercatat.</p>
        </div>
      )}

      {state === "not-active" && (
        <ResultCard icon={<Clock size={40} />} tone="muted" title="Tidak Ada Jam Pelajaran Aktif" text="QR hanya dapat dibuat saat jam pelajaran di kelas Anda sedang berlangsung." />
      )}

      {state === "activity" && (
        <ResultCard icon={<CalendarX size={40} />} tone="info" title="Sedang Kegiatan Sekolah" text="Jadwal pelajaran digantikan oleh kegiatan sekolah. Konfirmasi QR guru tidak diperlukan." />
      )}

      {state === "rate-limited" && (
        <ResultCard icon={<TriangleAlert size={40} />} tone="warning" title="Terlalu Banyak Permintaan" text="Anda membuat QR terlalu sering. Tunggu beberapa saat sebelum mencoba lagi." />
      )}

      {state === "forbidden" && (
        <ResultCard icon={<ShieldAlert size={40} />} tone="danger" title="Akses Ditolak" text="Anda tidak terdaftar sebagai Siswa Inti atau Wali Kelas untuk kelas ini." />
      )}

      {state === "error" && (
        <ResultCard icon={<TriangleAlert size={40} />} tone="danger" title="Gagal Memuat Jadwal" text="Terjadi kesalahan saat memeriksa jam pelajaran aktif.">
          <Button variant="outline" onClick={() => setState("default")}>Coba Lagi</Button>
        </ResultCard>
      )}

      <ScenarioPicker options={CONFIRM_STATES} current={state} />
    </>
  );
}
