import { useEffect, useRef } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { PasswordLayout } from "../components/PasswordLayout";
import { demo } from "@/features/auth/utils/demo";
import { VerifyOtpForm } from "../components/VerifyOtpForm";
import { PASSWORD_FLOWS } from "../config/passwordFlow";
import type { PasswordFlow } from "../interface";

// Hanya dev: agar halaman ini bisa dibuka langsung lewat URL tanpa lewat langkah 1.
const DEV_FALLBACK_EMAIL = "k@gmail.com";

// Pesan "Kode berhasil diverifikasi" ditampilkan sebentar sebelum pindah langkah.
const VERIFIED_ALERT_DURATION_MS = 1000;

interface VerifyOtpPageProps {
  /** "forgot" (default) untuk /forgot-password/verify, "change" untuk /change-password/verify. */
  flow?: PasswordFlow;
}

// Langkah 2 universal untuk Lupa Kata Sandi dan Ganti Kata Sandi.
export default function VerifyOtpPage({ flow = "forgot" }: VerifyOtpPageProps) {
  const config = PASSWORD_FLOWS[flow];
  const location = useLocation();
  const navigate = useNavigate();
  const stateEmail = (location.state as { email?: string } | null)?.email;
  const email = stateEmail ?? (demo ? DEV_FALLBACK_EMAIL : undefined);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  // Tanpa surel (mis. halaman di-refresh) tidak ada kode yang bisa diverifikasi.
  if (!email) return <Navigate to={config.paths.start} replace />;

  return (
    <PasswordLayout flow={flow} step={1}>
      <VerifyOtpForm
        change={flow === "change"}
        email={email}
        onBack={() => navigate(config.paths.start)}
        onVerified={() => {
          timerRef.current = window.setTimeout(
            () =>
              navigate(config.paths.newPassword, {
                replace: true,
                state: { email, otpVerified: true },
              }),
            VERIFIED_ALERT_DURATION_MS,
          );
        }}
      />
    </PasswordLayout>
  );
}
