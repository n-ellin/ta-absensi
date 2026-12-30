import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { CircleCheck } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { PasswordLayout } from "../components/PasswordLayout";
import { ResetPasswordForm } from "../components/ResetPasswordForm";
import { ResetPasswordSuccess } from "../components/ResetPasswordSuccess";
import { PASSWORD_FLOWS } from "../config/passwordFlow";
import type { PasswordFlow, ResetPasswordLocationState } from "../interface";

function isResetState(state: unknown): state is ResetPasswordLocationState {
  const value = state as Partial<ResetPasswordLocationState> | null;
  return Boolean(value?.otpVerified && typeof value.email === "string");
}

interface ResetPasswordPageProps {
  /** "forgot" (default) untuk /forgot-password/new-password, "change" untuk /change-password/new-password. */
  flow?: PasswordFlow;
}

// Langkah 3 universal untuk Lupa Kata Sandi dan Ganti Kata Sandi.
export default function ResetPasswordPage({
  flow = "forgot",
}: ResetPasswordPageProps) {
  const config = PASSWORD_FLOWS[flow];
  const location = useLocation();
  const navigate = useNavigate();
  const [isDone, setIsDone] = useState(false);

  // Hanya kenyamanan UI: tanpa langkah OTP, kembalikan ke awal alur.
  // Keamanan sebenarnya harus divalidasi backend (lihat resetPasswordService).
  if (!isResetState(location.state)) {
    return <Navigate to={config.paths.start} replace />;
  }

  return (
    <PasswordLayout flow={flow} step={isDone ? 3 : 2}>
      {isDone && flow === "change" ? (
        <>
          <h1>Ganti Kata Sandi</h1>
          <Alert variant="success" icon={<CircleCheck size={16} />}>
            {config.success.description}
          </Alert>
        </>
      ) : isDone ? (
        <ResetPasswordSuccess
          description={config.success.description}
          buttonLabel={config.success.buttonLabel}
          onContinue={() =>
            navigate(config.exitPath, {
              replace: true,
              state: { passwordResetSuccess: true },
            })
          }
        />
      ) : (
        <ResetPasswordForm
          change={flow === "change"}
          email={location.state.email}
          onSuccess={() => setIsDone(true)}
        />
      )}
    </PasswordLayout>
  );
}
