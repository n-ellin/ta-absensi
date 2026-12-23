import { useState } from "react";
import { Link } from "react-router-dom";
import { useWatch } from "react-hook-form";
import { Contact, Lock, Mail, TriangleAlert, User } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { useRegister } from "../hooks/useRegister";
import { PasswordStrength } from "./PasswordStrength";

const PASSWORD_RULES_ID = "register-password-rules";

export function RegisterForm() {
  const [showStrength, setShowStrength] = useState(false);
  const {
    form: {
      register,
      control,
      formState: { errors },
    },
    onSubmit,
    serverError,
    isSubmitting,
  } = useRegister();

  const password = useWatch({ control, name: "password" }) ?? "";

  return (
    <form onSubmit={onSubmit} noValidate className="auth-card-form registration">
      <div className="auth-card-form__header">
        <h1 className="auth-card-form__title">Daftar Akun Siswa</h1>
        <p className="auth-card-form__subtitle">
          Khusus untuk pendaftaran mandiri Siswa
        </p>
      </div>

      {serverError && (
        <Alert variant="danger" icon={<TriangleAlert size={16} />}>
          {serverError}
        </Alert>
      )}

      <Input
        label="Nama Lengkap"
        icon={<User size={16} />}
        placeholder="Masukkan nama lengkap sesuai ijazah/rapor"
        autoComplete="name"
        containerClassName="mb-0"
        disabled={isSubmitting}
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        label="Surel"
        type="email"
        icon={<Mail size={16} />}
        placeholder="nama@surel.com"
        autoComplete="email"
        spellCheck={false}
        containerClassName="mb-0"
        disabled={isSubmitting}
        error={errors.email?.message}
        {...register("email")}
      />

      <Input
        label="NISN"
        icon={<Contact size={16} />}
        placeholder="Masukkan NISN"
        inputMode="numeric"
        maxLength={10}
        containerClassName="mb-0"
        disabled={isSubmitting}
        helperText={isSubmitting ? undefined : "Tepat 10 digit angka NISN"}
        error={errors.nisn?.message}
        {...register("nisn")}
      />

      <PasswordInput
        label="Kata Sandi"
        icon={<Lock size={16} />}
        placeholder="Masukkan kata sandi"
        autoComplete="new-password"
        containerClassName="mb-0"
        disabled={isSubmitting}
        aria-describedby={showStrength ? PASSWORD_RULES_ID : undefined}
        error={errors.password?.message}
        {...register("password", {
          deps: ["confirmPassword"],
          onChange: () => setShowStrength(true),
        })}
        onFocus={() => setShowStrength(true)}
      />

      {!isSubmitting && (showStrength || password.length > 0) && (
        <PasswordStrength id={PASSWORD_RULES_ID} value={password} />
      )}

      <PasswordInput
        label="Konfirmasi Kata Sandi"
        icon={<Lock size={16} />}
        placeholder="Ulangi kata sandi"
        autoComplete="new-password"
        containerClassName="mb-0"
        disabled={isSubmitting}
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      <Button
        type="submit"
        className="auth-card-form__btn"
        isLoading={isSubmitting}
      >
        {isSubmitting ? "Memproses..." : "Daftar"}
      </Button>

      {!isSubmitting && (
        <p className="auth-card-form__footer">
          Sudah punya akun?{" "}
          <Link to="/login" className="auth-card-form__link">
            Masuk
          </Link>
        </p>
      )}

      <p className="auth-card-form__note">
        Guru dan staf mendapatkan akun dari Admin Sekolah.
      </p>
    </form>
  );
}
