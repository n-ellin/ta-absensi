import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/core/store/authStore";
import { teacherAttendanceService } from "../services/teacherAttendanceService";
import { isAxiosError } from "axios";
import { Input } from "@/components/ui/Input";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { Info, X } from "lucide-react";
import { BACKUP_CODE } from "../data/dummy";
import { useIsMobileDevice } from "../hooks/useIsMobileDevice";
import { PageHeader, ResultCard, ScenarioPicker, useStateParam } from "../components/parts";

const demoSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Format kode: XXXX-XXXX"),
});
type Form = z.infer<typeof demoSchema>;

type CodeState =
  | "default"
  | "filled"
  | "invalid"
  | "expired"
  | "loading"
  | "rate-limited"
  | "window-closed"
  | "already-recorded"
  | "already-absent";
const STATES: CodeState[] = [
  "default",
  "filled",
  "invalid",
  "expired",
  "loading",
  "rate-limited",
  "window-closed",
  "already-recorded",
  "already-absent",
];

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
  const token = useAuthStore(s => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const [error,setError] = useState("");
  const scenario = useStateParam<CodeState>("default");
  const state = demo ? scenario : "default";
  const navigate = useNavigate();
  const dev = new URLSearchParams(window.location.search).get("device");
  const q = dev ? `?device=${dev}` : "";
  const [localMsg, setLocalMsg] = useState<CodeState | null>(null);
  const [busy, setBusy] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(demo ? demoSchema : z.object({code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{6}$/, "Masukkan 6 karakter kode cadangan")})),
    defaultValues: {
      code:
        state === "default"
          ? ""
          : state === "invalid"
            ? "K7MQ-4X2Q"
            : BACKUP_CODE,
    },
  });

  if (!isMobile) {
    return (
      <div className="ta-page">
        <PageHeader
          title="Scan Kehadiran"
          subtitle="Konfirmasi kehadiran mengajar lewat QR atau kode cadangan"
        />
        <ResultCard
          tone="muted"
          icon={<Info size={22} />}
          title="Scan hanya tersedia di HP"
          text="Buka E-Absensi lewat browser di HP Anda untuk memindai QR atau memasukkan kode cadangan dari Siswa Inti atau Wali Kelas."
        />
        <div className="text-center">
          <Link to="/kehadiran-guru/riwayat" className="ta-btn ta-btn--outline-dark">
            Lihat Riwayat Kehadiran
          </Link>
        </div>
      </div>
    );
  }

  const shown = localMsg ?? state;
  const loading = busy || shown === "loading";
  const onSubmit = async ({ code }: Form) => {
    setBusy(true);
    if (!demo) {
      setError("");
      try {
        await teacherAttendanceService.confirm({ backup_code: code });
        navigate("/kehadiran-guru/riwayat");
      } catch (err) {
        setError((isAxiosError(err) && err.response?.data?.message) || "Gagal mengonfirmasi kehadiran.");
      } finally {
        setBusy(false);
      }
      return;
    }
    setTimeout(() => {
      setBusy(false);
      if (code === BACKUP_CODE) {
        navigate(`/kehadiran-guru/scan?state=success-hadir${dev ? `&device=${dev}` : ""}`);
      } else {
        setLocalMsg("invalid");
      }
    }, 700);
  };
  const msg = error || MESSAGE[shown];

  return (
    <div className="mx-auto w-100 ta-page" style={{ maxWidth: 420 }}>
      <PageHeader
        title="Scan Kehadiran"
        subtitle="Pindai QR dari HP Siswa Inti atau Wali Kelas"
      />

      <form className="ta-sheet" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="ta-sheet__handle" />

        <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
          <div>
            <h2 className="fw-bold mb-1" style={{ fontSize: "1rem", color: "#282333" }}>
              Input kode cadangan
            </h2>
            <p className="text-secondary small mb-0">
              Kode ada di bawah QR dan berlaku 30 detik
            </p>
          </div>
          <Link
            to={`/kehadiran-guru/scan${q}`}
            className="btn btn-light btn-sm rounded-3 p-1"
            aria-label="Tutup"
          >
            <X size={16} />
          </Link>
        </div>

        <label htmlFor="code" className="form-label small fw-semibold mb-1">
          Kode cadangan
        </label>
        <Input
          containerClassName="mb-0"
          id="code"
          autoComplete="off"
          placeholder={demo ? "Contoh: K7MQ-4X2P" : "Contoh: K7MQ4X"}
          disabled={loading}
          style={{ height: 44, borderRadius: 10, fontSize: "0.875rem" }}
          className="text-uppercase"
          error={errors.code?.message ?? msg ?? undefined}
          {...register("code")}
        />

        <div className="d-flex gap-2 mt-4">
          <Link to={`/kehadiran-guru/scan${q}`} className="ta-btn ta-btn--outline-dark flex-fill">
            Batal
          </Link>
          <Button variant="custom"
            type="submit"
            className="ta-btn ta-btn--primary flex-fill"
            disabled={loading || shown === "rate-limited"}
          >
            {loading ? "Memeriksa…" : "Konfirmasi"}
          </Button>
        </div>
      </form>

      <ScenarioPicker options={STATES} current={state} />
    </div>
  );
}
