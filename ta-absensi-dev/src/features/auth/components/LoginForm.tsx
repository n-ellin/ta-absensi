import { Link } from "react-router-dom";
import { CheckCircle2, Info, Lock, Mail, TriangleAlert } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { Alert, type AlertVariant } from "@/components/ui/Alert";
import { Divider } from "@/components/ui/Divider";
import { useLogin } from "../hooks/useLogin";
import { GoogleButton } from "./GoogleButton";

function renderAlertIcon(variant: AlertVariant) {
  switch (variant) {
    case "warning":
      return <Lock size={16} />;
    case "info":
      return <Info size={16} />;
    case "success":
      return <CheckCircle2 size={16} />;
    default:
      return <TriangleAlert size={16} />;
  }
}

export function LoginForm() {
  const {
    form: {
      register,
      formState: { errors },
    },
    onSubmit,
    alert,
    hasCredentialError,
    isSubmitting,
    googleEnabled,
    googleFailed,
    handleGoogleUnavailable,
    googleContainerRef,
  } = useLogin();

  return (
    <form onSubmit={onSubmit} noValidate className="auth-card-form">
      <div className="auth-card-form__header">
        <h1 className="auth-card-form__title">Masuk ke E-Absensi</h1>
        {!isSubmitting && (
          <p className="auth-card-form__subtitle d-none d-sm-block">
            Masuk ke akun Anda untuk melanjutkan
          </p>
        )}
      </div>

      {alert && (
        <Alert variant={alert.variant} icon={renderAlertIcon(alert.variant)}>
          {alert.message}
        </Alert>
      )}

      <Input
        label="Surel"
        type="email"
        icon={<Mail size={16} />}
        placeholder="nama@sekolah.sch.id"
        autoComplete="email"
        spellCheck={false}
        containerClassName="mb-0"
        disabled={isSubmitting}
        className={hasCredentialError ? "is-invalid" : ""}
        error={errors.email?.message}
        {...register("email")}
      />

      <PasswordInput
        label="Kata Sandi"
        icon={<Lock size={16} />}
        placeholder="Masukkan kata sandi"
        autoComplete="current-password"
        containerClassName="mb-0"
        disabled={isSubmitting}
        className={hasCredentialError ? "is-invalid" : ""}
        error={errors.password?.message}
        {...register("password")}
      />

      {!isSubmitting && (
        <div className="d-flex justify-content-end">
          <Link to="/forgot-password" className="auth-card-form__link">
            Lupa Kata Sandi?
          </Link>
        </div>
      )}

      <Button
        type="submit"
        className="auth-card-form__btn"
        isLoading={isSubmitting}
      >
        {isSubmitting ? "Memproses..." : "Masuk"}
      </Button>

      <Divider text="ATAU" />

      {!googleEnabled || googleFailed ? (
        <GoogleButton
          onClick={handleGoogleUnavailable}
          disabled={isSubmitting}
        >
          Masuk dengan Google
        </GoogleButton>
      ) : (
        <div
          ref={googleContainerRef}
          className="d-flex justify-content-center w-100"
        />
      )}

      {!isSubmitting && (
        <p className="auth-card-form__footer">
          Siswa baru?{" "}
          <Link to="/register" className="auth-card-form__link">
            Daftar Akun
          </Link>
        </p>
      )}
      {errors.email?.type === "invalid_format" && (
        <p className="auth-card-form__note d-none d-lg-block">
          Baru dibuatkan akun staf oleh Admin? Gunakan Lupa Kata Sandi atau
          Login dengan Google.
        </p>
      )}
    </form>
  );
}
