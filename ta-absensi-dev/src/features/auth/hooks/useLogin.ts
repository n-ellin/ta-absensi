import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate } from "react-router-dom";
import { loginSchema, type LoginFormValues } from "../schemas/LoginSchema";
import { AuthServices } from "../services/authService";
import {
  getErrorCode,
  getErrorData,
  getLoginErrorType,
  getServerMessage,
} from "../utils/authError";
import { useAuth } from "./useAuth";
import { useGoogleAuth } from "./useGoogleAuth";
import { LOGOUT_UNCONFIRMED_STORAGE_KEY } from "./useLogout";
import { SESSION_EXPIRED_STORAGE_KEY } from "./useSessionBootstrap";
import type { AuthData, GoogleProfileData } from "../interface/auth";
import type { LoginAlert } from "../interface/hooks";
import { getDeviceInfo } from "../utils/deviceInfo";
import { demo } from "../utils/demo";
import { matchDummyAccount } from "@/core/dummyData";

const accountNotFoundMessage =
  "Email belum terdaftar. Siswa silakan registrasi, Staf/Guru hubungi Admin.";

interface LoginLocationState {
  sessionExpired?: boolean;
  passwordResetSuccess?: boolean;
  registerSuccess?: boolean;
}

function resolveInitialAlert(state: LoginLocationState | null): LoginAlert | null {
  if (sessionStorage.getItem(LOGOUT_UNCONFIRMED_STORAGE_KEY) === "1") {
    sessionStorage.removeItem(LOGOUT_UNCONFIRMED_STORAGE_KEY);
    return {
      variant: "warning",
      message:
        "Anda sudah keluar dari perangkat ini, tetapi server tidak dapat dihubungi. Sesi di server mungkin masih aktif.",
    };
  }
  const hasExpiredFlag =
    sessionStorage.getItem(SESSION_EXPIRED_STORAGE_KEY) === "1";
  if (hasExpiredFlag) {
    sessionStorage.removeItem(SESSION_EXPIRED_STORAGE_KEY);
    return {
      variant: "info",
      message: "Sesi Anda telah berakhir, silakan login kembali",
    };
  }
  if (state?.sessionExpired) {
    return {
      variant: "info",
      message: "Sesi Anda telah berakhir, silakan login kembali",
    };
  }
  if (state?.passwordResetSuccess) {
    return {
      variant: "success",
      message:
        "Kata sandi berhasil diatur ulang. Silakan login dengan kata sandi baru Anda.",
    };
  }
  if (state?.registerSuccess) {
    return {
      variant: "success",
      message: "Pendaftaran berhasil! Silakan masuk dengan akun Anda.",
    };
  }
  return null;
}

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuth();
  const locationState = (location.state as LoginLocationState | null) ?? null;

  const [alert, setAlert] = useState<LoginAlert | null>(() =>
    resolveInitialAlert(locationState),
  );
  const [hasCredentialError, setHasCredentialError] = useState(false);

  // Bersihkan flag navigation state agar alert tidak muncul lagi saat reload manual.
  useEffect(() => {
    if (
      locationState?.sessionExpired ||
      locationState?.passwordResetSuccess ||
      locationState?.registerSuccess
    ) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, locationState, navigate]);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const finishLogin = useCallback(
    (data: AuthData) => {
      setAuth(data.user, data.access_token, data.refresh_token, data.expires_in);
      navigate("/dashboard", { replace: true });
    },
    [setAuth, navigate],
  );

  const onSubmit = form.handleSubmit(async (values) => {
    setAlert(null);
    setHasCredentialError(false);

    const dummyAuth = demo && matchDummyAccount(values.email, values.password);
    if (dummyAuth) {
      finishLogin(dummyAuth);
      return;
    }

    try {
      const res = await AuthServices.login({
        identifier: values.email,
        password: values.password,
        device_info: getDeviceInfo(),
      });
      if (res.success && res.data) {
        finishLogin(res.data);
      }
    } catch (error) {
      switch (getLoginErrorType(error)) {
        case "account_not_found":
          setHasCredentialError(true);
          setAlert({ variant: "danger", message: accountNotFoundMessage });
          break;
        case "invalid_credentials":
          setHasCredentialError(true);
          setAlert({
            variant: "danger",
            message: "Surel atau kata sandi salah",
          });
          break;
        case "locked":
          setAlert({
            variant: "warning",
            message:
              "Akun Anda sementara dikunci karena terlalu banyak percobaan gagal. Coba lagi dalam beberapa menit.",
          });
          break;
        case "disabled":
          setHasCredentialError(true);
          setAlert({
            variant: "danger",
            message: "Akun dinonaktifkan, hubungi Admin",
          });
          break;
        case "rate_limited":
          setAlert({
            variant: "warning",
            message:
              "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.",
          });
          break;
        default:
          setAlert({
            variant: "danger",
            message: getServerMessage(
              error,
              "Login gagal, coba lagi beberapa saat.",
            ),
          });
      }
    }
  });

  const handleGoogleCredential = useCallback(
    async (idToken: string) => {
      setAlert(null);
      setHasCredentialError(false);

      try {
        const res = await AuthServices.googleLogin({
          id_token: idToken,
          device_info: getDeviceInfo(),
        });
        if (res.success && res.data) {
          finishLogin(res.data);
        }
      } catch (error) {
        const code = getErrorCode(error);
        if (code === "AUTH_ACCOUNT_NOT_FOUND") {
          const profile = getErrorData<GoogleProfileData>(error);
          if (profile?.email) {
            navigate("/register/google", {
              state: {
                idToken,
                email: profile.email,
                name: profile.name ?? "",
                avatarUrl: profile.avatar_url,
              },
            });
            return;
          }
          setAlert({
            variant: "danger",
            message: accountNotFoundMessage,
          });
        } else if (code === "AUTH_ACCOUNT_INACTIVE") {
          setAlert({
            variant: "danger",
            message: "Akun dinonaktifkan, hubungi Admin",
          });
        } else if (code === "AUTH_ACCOUNT_LOCKED") {
          setAlert({
            variant: "warning",
            message:
              "Akun Anda sementara dikunci karena terlalu banyak percobaan gagal. Coba lagi dalam beberapa menit.",
          });
        } else if (code === "CONFLICT") {
          setAlert({
            variant: "danger",
            message: "Akun Google ini sudah terhubung ke akun lain",
          });
        } else if (code === "AUTH_GOOGLE_DISABLED") {
          setAlert({
            variant: "warning",
            message: "Login Google belum diaktifkan di server.",
          });
        } else if (code === "AUTH_GOOGLE_EMAIL_UNVERIFIED") {
          setAlert({
            variant: "danger",
            message: "Email Google Anda belum terverifikasi.",
          });
        } else {
          setAlert({
            variant: "danger",
            message: getServerMessage(
              error,
              "Login Google gagal, coba lagi beberapa saat.",
            ),
          });
        }
      }
    },
    [finishLogin, navigate],
  );

  const handleGoogleError = useCallback(() => {
    setAlert({
      variant: "warning",
      message:
        "Login dengan Google sedang tidak tersedia. Silakan masuk dengan surel dan kata sandi.",
    });
  }, []);

  const { googleEnabled, googleFailed, googleContainerRef } = useGoogleAuth(
    handleGoogleCredential,
    handleGoogleError,
  );

  return {
    form,
    onSubmit,
    alert,
    hasCredentialError,
    isSubmitting: form.formState.isSubmitting,
    googleEnabled,
    googleFailed,
    handleGoogleUnavailable: handleGoogleError,
    googleContainerRef,
  };
}
