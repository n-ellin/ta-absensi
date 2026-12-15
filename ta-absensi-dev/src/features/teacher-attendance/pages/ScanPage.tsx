import { Link } from "react-router-dom";
import { AlertCircle, CameraOff, CheckCircle2, Clock, Loader2, MonitorSmartphone, ShieldAlert, Smartphone, UserX, XCircle } from "lucide-react";
import { SCAN_STATE_LABEL, type ScanState } from "../data/dummy";
import { useIsMobileDevice } from "../hooks/useIsMobileDevice";
import { PageHeader, ResultCard, ScenarioPicker, useStateParam } from "../components/parts";

const wrap = "mx-auto w-100";

export default function ScanPage() {
  const isMobile = useIsMobileDevice();
  const state = useStateParam<ScanState>("camera");
  const dev = new URLSearchParams(window.location.search).get("device");
  const q = dev ? `?device=${dev}` : "";

  // E6-71: scan hanya di HP.
  if (!isMobile)
    return (
      <div>
        <PageHeader title="Scan Kehadiran" subtitle="Konfirmasi kehadiran mengajar lewat QR atau kode cadangan"
          actions={<Link className="btn btn-outline-secondary btn-sm" to="/kehadiran-guru/riwayat">Riwayat Kehadiran</Link>} />
        <ResultCard tone="muted" icon={<MonitorSmartphone size={44} />} title="Scan hanya tersedia di HP"
          text="Buka E-Absensi lewat browser di HP Anda untuk memindai QR atau memasukkan kode cadangan dari Siswa Inti atau Wali Kelas.">
          <Link to="/kehadiran-guru/riwayat" className="btn btn-outline-secondary">Lihat Riwayat Kehadiran</Link>
        </ResultCard>
      </div>
    );

  const back = <Link to={`/kehadiran-guru/scan${q}`} className="btn btn-outline-secondary w-100">Kembali</Link>;
  const retry = <Link to={`/kehadiran-guru/scan${q}`} className="btn btn-dark w-100 mb-2">Pindai Lagi</Link>;
  const codeLink = <Link to={`/kehadiran-guru/kode-cadangan${q}`} className="d-block text-center small mt-3">Input Kode Cadangan?</Link>;
  const detail = (pengganti: boolean) => (
    <dl className="row small text-start mb-3">
      {([["Mata pelajaran", "Pemrograman Web"], ["Kelas", "XI RPL 1"], ["Waktu", "07.00–08.30"], ["Status", pengganti ? "Guru Pengganti" : "Hadir"]] as const).map(([k, v]) => (
        <div key={k} className="col-6 mb-2"><dt className="text-secondary fw-normal">{k}</dt><dd className="mb-0 fw-medium">{v}</dd></div>
      ))}
    </dl>
  );

  let body;
  switch (state) {
    case "success-hadir":
    case "success-pengganti":
      body = (
        <ResultCard tone="success" icon={<CheckCircle2 size={48} />} title="Kehadiran Anda tercatat" text="Anda dikonfirmasi pada jam pelajaran ini. Mengalihkan ke form absensi siswa…">
          {detail(state === "success-pengganti")}
          {state === "success-pengganti" && <div className="alert alert-info py-2 small">Anda tercatat sebagai guru pengganti di kelas ini</div>}
          <div className="small text-secondary d-flex justify-content-center gap-2"><Loader2 size={16} className="spinner-border spinner-border-sm border-0" />Membuka absensi siswa…</div>
        </ResultCard>
      );
      break;
    case "expired":
      body = <ResultCard tone="warning" icon={<Clock size={48} />} title="QR/kode sudah tidak berlaku" text="Minta digenerate ulang. QR dan kode hanya berlaku 30 detik.">{retry}{codeLink}</ResultCard>;
      break;
    case "invalid":
      body = <ResultCard tone="danger" icon={<XCircle size={48} />} title="QR atau kode tidak dikenali" text="Pastikan Anda memindai QR dari E-Absensi atau periksa huruf dan angka pada kode.">{retry}{codeLink}</ResultCard>;
      break;
    case "already-recorded":
      body = <ResultCard tone="info" icon={<CheckCircle2 size={48} />} title="Kehadiran sudah tercatat" text="Kehadiran untuk jadwal ini sudah tercatat atas nama Rina Marlina.">{back}</ResultCard>;
      break;
    case "rate-limited":
      body = <ResultCard tone="warning" icon={<AlertCircle size={48} />} title="Terlalu banyak percobaan" text="Tunggu sebentar sebelum memindai atau memasukkan kode lagi."><button className="btn btn-dark w-100" disabled>Pindai Lagi (tunggu 45 detik)</button></ResultCard>;
      break;
    case "inactive":
      body = <ResultCard tone="danger" icon={<UserX size={48} />} title="Akun Anda sedang nonaktif" text="Anda tidak dapat mengonfirmasi kehadiran saat ini."><Link to="/" className="btn btn-outline-secondary w-100">Keluar</Link></ResultCard>;
      break;
    case "window-closed":
      body = <ResultCard tone="warning" icon={<ShieldAlert size={48} />} title="Jendela konfirmasi sudah ditutup" text="Jendela konfirmasi untuk jam pelajaran ini sudah ditutup karena jam telah berakhir.">{back}</ResultCard>;
      break;
    case "already-absent":
      body = <ResultCard tone="danger" icon={<XCircle size={48} />} title="Tercatat Tidak Hadir" text="Jam pelajaran ini sudah berakhir dan tercatat Tidak Hadir. Hubungi Admin atau Waka Kurikulum jika perlu koreksi.">{back}</ResultCard>;
      break;
    default:
      body = (
        <div className="mx-auto" style={{ maxWidth: 420 }}>
          <p className="text-secondary small text-center">Pindai QR dari HP Siswa Inti atau Wali Kelas</p>
          <div className="rounded-3 d-flex flex-column align-items-center justify-content-center text-center text-white p-4 mb-3"
            style={{ background: "var(--color-brand-primary)", aspectRatio: "1 / 1" }}>
            {state === "camera-denied" ? (
              <>
                <CameraOff size={44} className="mb-2" />
                <div className="fw-semibold">Akses kamera belum diizinkan</div>
                <p className="small opacity-75">Izinkan akses kamera di pengaturan HP untuk memindai QR. Anda tetap bisa memakai kode cadangan.</p>
                <button className="btn btn-light btn-sm">Buka Pengaturan</button>
              </>
            ) : state === "verifying" ? (
              <><Loader2 size={40} className="spinner-border border-0 mb-2" /><div>Memverifikasi kode…</div></>
            ) : (
              <>
                <Smartphone size={44} className="mb-2" />
                <div>Arahkan kamera ke QR dari HP siswa</div>
                <Link to={`/kehadiran-guru/scan?state=success-hadir${dev ? `&device=${dev}` : ""}`} className="btn btn-light btn-sm mt-3">Simulasikan pindai QR</Link>
              </>
            )}
          </div>
          <p className="text-secondary small text-center mb-0">QR dan kode hanya berlaku 30 detik. Jika kedaluwarsa, minta dibuat ulang.</p>
          {codeLink}
        </div>
      );
  }

  return (
    <div className={wrap} style={{ maxWidth: 480 }}>
      <PageHeader title="Scan Kehadiran" />
      {body}
      <ScenarioPicker options={Object.keys(SCAN_STATE_LABEL)} current={state} />
    </div>
  );
}
