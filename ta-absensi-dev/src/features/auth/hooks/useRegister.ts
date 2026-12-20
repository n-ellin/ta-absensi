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

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);

    try {
      await AuthServices.register({
        name: values.name,
        email: values.email,
        nisn: values.nisn,
        password: values.password,
        confirm_password: values.confirmPassword,
      });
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
  });

  return {
    form,
    onSubmit,
    serverError,
    isSubmitting: form.formState.isSubmitting,
  };
}
