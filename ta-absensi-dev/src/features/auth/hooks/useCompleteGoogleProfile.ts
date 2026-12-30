import { demo, pause, takenNisn } from "../utils/demo";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";
import {
  completeGoogleSchema,
  type CompleteGoogleFormValues,
} from "../schemas/completeGoogleSchema";
import { AuthServices } from "../services/authService";
import {
  getErrorCode,
  getFieldErrors,
  getServerMessage,
} from "../utils/authError";
import { getDeviceInfo } from "../utils/deviceInfo";
import { useAuth } from "./useAuth";
import type { GoogleRegistrationState } from "../interface/auth";

export function useCompleteGoogleProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuth();

  const googleState =
    (location.state as GoogleRegistrationState | null) ??
    (demo && !new URLSearchParams(location.search).has("expired")
      ? { idToken: "demo", name: "Violitta", email: "violitta@example.org" }
      : null);
  const hasValidSession = Boolean(
    googleState?.idToken && googleState?.email,
  );

  const [isSessionExpired, setIsSessionExpired] = useState(!hasValidSession);
  const [serverError, setServerError] = useState<string | null>(() =>
    hasValidSession
      ? null
      : "Sesi Google kedaluwarsa, silakan masuk ulang dengan Google",
  );

  const form = useForm<CompleteGoogleFormValues>({
    resolver: zodResolver(completeGoogleSchema),
    defaultValues: { nisn: "" },
  });

  const handleBackToLogin = useCallback(() => {
    navigate("/login", { replace: true });
  }, [navigate]);

  const onSubmit = form.handleSubmit(async (values) => {
    if (!googleState?.idToken) {
      setIsSessionExpired(true);
      setServerError(
        "Sesi Google kedaluwarsa, silakan masuk ulang dengan Google",
      );
      return;
    }

    setServerError(null);

    try {
      if (demo) {
        await pause();
        if (takenNisn(values.nisn)) {
          form.setError("nisn", { message: "NISN sudah terdaftar" });
        } else if (values.nisn === "1111111111") {
          setServerError("Akun Google ini sudah terhubung ke akun lain");
        } else if (values.nisn === "2222222222") {
          setServerError("Autentikasi Google gagal, silakan coba lagi");
        } else {
          navigate("/login", { replace: true, state: { registerSuccess: true } });
        }
        return;
      }
      const res = await AuthServices.googleLogin({
        id_token: googleState.idToken,
        nisn: values.nisn,
        name: googleState.name || undefined,
        device_info: getDeviceInfo(),
      });

      if (res.success && res.data) {
        setAuth(
          res.data.user,
          res.data.access_token,
          res.data.refresh_token,
          res.data.expires_in,
        );
        navigate("/dashboard", { replace: true });
      }
    } catch (error) {
      const code = getErrorCode(error);
      if (code === "AUTH_GOOGLE_TOKEN_INVALID") {
        setIsSessionExpired(true);
        setServerError(
          "Sesi Google kedaluwarsa, silakan masuk ulang dengan Google",
        );
        return;
      }

      if (code === "CONFLICT") {
        setServerError("Akun Google ini sudah terhubung ke akun lain");
        return;
      }

      const fieldErrors = getFieldErrors(error);
      const nisnError = fieldErrors.find((e) => e.field === "nisn");
      if (nisnError) {
        form.setError("nisn", {
          type: "server",
          message:
            nisnError.code === "NISN_TAKEN"
              ? "NISN sudah terdaftar"
              : nisnError.code === "INVALID_NISN"
                ? "NISN harus terdiri dari tepat 10 digit angka"
                : nisnError.message,
        });
        return;
      }

      setServerError(
        getServerMessage(error, "Autentikasi Google gagal, silakan coba lagi"),
      );
    }
  });

  return {
    form,
    onSubmit,
    profile: {
      name: googleState?.name ?? "",
      email: googleState?.email ?? "",
    },
    isSessionExpired,
    serverError,
    isSubmitting: form.formState.isSubmitting,
    handleBackToLogin,
  };
}
