import { demo, pause, takenNisn } from "../utils/demo";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import {
  registerSchema,
  type RegisterFormValues,
} from "../schemas/registerSchema";
import { AuthServices } from "../services/authService";
import { getFieldErrors, getServerMessage } from "../utils/authError";
import { useAuth } from "./useAuth";
import { getDeviceInfo } from "../utils/deviceInfo";

const FIELD_MAP: Record<string, keyof RegisterFormValues> = {
  name: "name",
  email: "email",
  nisn: "nisn",
  password: "password",
  confirm_password: "confirmPassword",
};

const CODE_MESSAGE_MAP: Record<string, string> = {
  EMAIL_TAKEN: "Surel sudah terdaftar",
  NISN_TAKEN: "NISN sudah terdaftar",
  PASSWORD_MISMATCH: "Konfirmasi kata sandi tidak sama",
};

export function useRegister() {
  const navigate = useNavigate();
  const { setAuth } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      nisn: "",
      password: "",
      confirmPassword: "",
    },
  });

  function checkDuplicates(values: RegisterFormValues) {
    const taken = values.email.trim().toLowerCase() === "vava@gmail.com";
    const duplicateNisn = takenNisn(values.nisn);
    if (taken) form.setError("email", { message: CODE_MESSAGE_MAP.EMAIL_TAKEN });
    if (duplicateNisn) form.setError("nisn", { message: CODE_MESSAGE_MAP.NISN_TAKEN });
    return taken || duplicateNisn;
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);

    try {
      if (demo) {
        await pause();
        if (checkDuplicates(values)) return;
      } else {
        await AuthServices.register({
          name: values.name,
          email: values.email,
          nisn: values.nisn,
          password: values.password,
          confirm_password: values.confirmPassword,
        });
        try {
          const loginRes = await AuthServices.login({
            identifier: values.email,
            password: values.password,
            device_info: getDeviceInfo(),
          });
          if (loginRes.success && loginRes.data) {
            setAuth(
              loginRes.data.user,
              loginRes.data.access_token,
              loginRes.data.refresh_token,
              loginRes.data.expires_in,
            );
            navigate("/dashboard", { replace: true });
            return;
          }
        } catch {
          // Fallback ke halaman login jika auto-login gagal.
        }
      }
      navigate("/login", {
        replace: true,
        state: { registerSuccess: true },
      });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      let mappedAny = false;

      for (const err of fieldErrors) {
        const target = FIELD_MAP[err.field];
        if (target) {
          mappedAny = true;
          form.setError(target, {
            type: "server",
            message: CODE_MESSAGE_MAP[err.code] ?? err.message,
          });
        }
      }

      if (!mappedAny) {
        setServerError(
          getServerMessage(error, "Pendaftaran gagal, coba lagi beberapa saat."),
        );
      }
    }
  }, () => {
    if (demo) checkDuplicates(form.getValues());
  });

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
  };
}
