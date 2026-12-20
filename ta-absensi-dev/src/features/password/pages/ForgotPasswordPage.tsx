import { Navigate, useLocation } from "react-router-dom";
import { PasswordLayout } from "../components/PasswordLayout";
import { demo } from "@/features/auth/utils/demo";
import { ForgotPasswordForm } from "../components/ForgotPasswordForm";
import { DEV_ACCOUNT_EMAIL, PASSWORD_FLOWS } from "../config/passwordFlow";
import type { PasswordFlow } from "../interface";
import { useAuth } from "@/features/auth/hooks/useAuth";

interface ForgotPasswordPageProps {
  /** "forgot" (default) untuk /forgot-password, "change" untuk /change-password. */
  flow?: PasswordFlow;
}

// Langkah 1 universal untuk Lupa Kata Sandi dan Ganti Kata Sandi.
export default function ForgotPasswordPage({
  flow = "forgot",
}: ForgotPasswordPageProps) {
  const { user } = useAuth();
  const location = useLocation();
  const config = PASSWORD_FLOWS[flow];

  // Ganti Kata Sandi memakai surel akun yang login, bukan input pengguna.
  const accountEmail = config.usesAccountEmail
    ? (user?.email ?? (demo ? DEV_ACCOUNT_EMAIL : undefined))
    : undefined;

  if (config.usesAccountEmail && !accountEmail) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <PasswordLayout flow={flow} step={0}>
      <ForgotPasswordForm flow={flow} accountEmail={accountEmail} />
    </PasswordLayout>
  );
}
