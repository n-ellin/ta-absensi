import { useSyncExternalStore } from "react";
import { Contact, Mail, TriangleAlert, User } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { useCompleteGoogleProfile } from "../hooks/useCompleteGoogleProfile";

const compact = window.matchMedia("(max-width: 575px)");
function subscribe(update: () => void) {
  compact.addEventListener("change", update);
  return () => compact.removeEventListener("change", update);
}

export function CompleteGoogleProfileForm() {
  const mobile = useSyncExternalStore(subscribe, () => compact.matches);
  const {
    form: {
      register,
      formState: { errors },
    },
    onSubmit,
    profile,
    isSessionExpired,
    serverError,
    isSubmitting,
    handleBackToLogin,
  } = useCompleteGoogleProfile();

  return (
    <form onSubmit={onSubmit} noValidate className="auth-card-form google-profile">
      {serverError && (
        <Alert variant="danger" icon={<TriangleAlert size={16} />}>
          {serverError}
        </Alert>
      )}

      <div className="auth-card-form__header">
        <h1 className="auth-card-form__title">Lengkapi Data Pendaftaran</h1>
        <p className="auth-card-form__subtitle">
          Satu langkah lagi untuk mengaktifkan akun siswa Anda
        </p>
      </div>

      <Input
        label="Nama Lengkap"
        icon={<User size={16} />}
        value={profile.name}
        locked
        containerClassName="mb-0"
      />

      <Input
        label="Surel"
        type="email"
        icon={<Mail size={16} />}
        value={profile.email}
        locked
        containerClassName="mb-0"
      />

      <Input
        label="NISN"
        icon={<Contact size={16} />}
        placeholder={mobile || isSessionExpired ? "Masukkan NISN" : "Masukkan nomor induk siswa nasional"}
        inputMode="numeric"
        maxLength={10}
        containerClassName="mb-0"
        disabled={isSubmitting || isSessionExpired}
        helperText={mobile || isSessionExpired ? "Masukkan tepat 10 digit angka NISN" : undefined}
        error={errors.nisn?.message}
        {...register("nisn")}
      />

      <Button
        type="submit"
        className="auth-card-form__btn"
        isLoading={isSubmitting}
        disabled={isSessionExpired || !!errors.nisn}
      >
        {isSubmitting ? "Memproses..." : "Selesaikan Pendaftaran"}
      </Button>

      {isSessionExpired && !mobile ? (
        <Button
          type="button"
          variant="outline"
          className="auth-card-form__btn"
          onClick={handleBackToLogin}
        >
          Kembali
        </Button>
      ) : (mobile || serverError || errors.nisn) && (
        <div className="text-center">
          <Button variant="custom"
            type="button"
            className="btn btn-link p-0 border-0 auth-card-form__link"
            onClick={handleBackToLogin}
            disabled={isSubmitting}
          >
            Gunakan akun Google lain
          </Button>
        </div>
      )}
    </form>
  );
}
