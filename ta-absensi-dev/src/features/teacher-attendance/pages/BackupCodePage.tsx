import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { MonitorSmartphone } from "lucide-react";
import { BACKUP_CODE } from "../data/dummy";
import { useIsMobileDevice } from "../hooks/useIsMobileDevice";
import { PageHeader, ResultCard, ScenarioPicker, useStateParam } from "../components/parts";

const schema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Format kode: XXXX-XXXX"),
});
type Form = z.infer<typeof schema>;

type CodeState = "default" | "filled" | "invalid" | "expired" | "loading" | "rate-limited" | "window-closed" | "already-recorded" | "already-absent";
const STATES: CodeState[] = ["default", "filled", "invalid", "expired", "loading", "rate-limited", "window-closed", "already-recorded", "already-absent"];

const MESSAGE: Partial<Record<CodeState, string>> = {
  invalid: "Kode tidak dikenali. Periksa kembali huruf dan angkanya.",
  expired: "QR/kode sudah tidak berlaku. Minta Siswa Inti atau Wali Kelas membuatnya ulang.",
  "rate-limited": "Terlalu banyak percobaan. Coba lagi dalam 45 detik.",
  "window-closed": "Jendela konfirmasi untuk jam pelajaran ini sudah ditutup.",
  "already-recorded": "Kehadiran untuk jadwal ini sudah tercatat.",
  "already-absent": "Jam pelajaran ini sudah berakhir dan tercatat Tidak Hadir.",
};

export default function BackupCodePage() {
  const isMobile = useIsMobileDevice();
  const state = useStateParam<CodeState>("default");
  const navigate = useNavigate();
  const dev = new URLSearchParams(window.location.search).get("device");
  const [localMsg, setLocalMsg] = useState<CodeState | null>(null);
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { code: state === "default" || state === "loading" && false ? "" : state === "invalid" ? "K7MQ-4X2Q" : BACKUP_CODE },
  });

  if (!isMobile)
    return (
      <div>
        <PageHeader title="Scan Kehadiran" subtitle="Konfirmasi kehadiran mengajar lewat QR atau kode cadangan" />
        <ResultCard tone="muted" icon={<MonitorSmartphone size={44} />} title="Scan hanya tersedia di HP"
          text="Buka E-Absensi lewat browser di HP Anda untuk memindai QR atau memasukkan kode cadangan dari Siswa Inti atau Wali Kelas.">
          <Link to="/kehadiran-guru/riwayat" className="btn btn-outline-secondary">Lihat Riwayat Kehadiran</Link>
        </ResultCard>
      </div>
    );

  const shown = localMsg ?? state;
  const loading = busy || shown === "loading";
  const onSubmit = ({ code }: Form) => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      if (code === BACKUP_CODE) navigate(`/kehadiran-guru/scan?state=success-hadir${dev ? `&device=${dev}` : ""}`);
      else setLocalMsg("invalid");
    }, 700);
  };
  const msg = MESSAGE[shown];

  return (
    <div className="mx-auto w-100" style={{ maxWidth: 480 }}>
      <PageHeader title="Scan Kehadiran" subtitle="Pindai QR dari HP Siswa Inti atau Wali Kelas" />
      <form className="bg-white border rounded-3 p-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <h2 className="h6 fw-bold">Input kode cadangan</h2>
        <p className="text-secondary small">Kode ada di bawah QR dan berlaku 30 detik</p>
        <label htmlFor="code" className="form-label small fw-semibold mb-1">Kode cadangan</label>
        <input id="code" autoComplete="off" placeholder="Contoh: K7MQ-4X2P" disabled={loading}
          className={`form-control text-uppercase ${errors.code || msg ? "is-invalid" : ""}`} {...register("code")} />
        <div className="invalid-feedback">{errors.code?.message ?? msg}</div>
        <div className="d-flex gap-2 mt-3">
          <Link to={`/kehadiran-guru/scan${dev ? `?device=${dev}` : ""}`} className="btn btn-outline-secondary flex-fill">Batal</Link>
          <button type="submit" className="btn btn-dark flex-fill" disabled={loading || shown === "rate-limited"}>
            {loading ? "Memeriksa…" : "Konfirmasi"}
          </button>
        </div>
      </form>
      <ScenarioPicker options={STATES} current={state} />
    </div>
  );
}
