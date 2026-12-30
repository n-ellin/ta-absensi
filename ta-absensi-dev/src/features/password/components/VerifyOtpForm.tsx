import { useEffect, useRef } from "react";
import { Controller } from "react-hook-form";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Clock,
  Info,
  MailCheck,
  TriangleAlert,
} from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { OtpInput } from "@/components/ui/OtpInput";
import { useVerifyOtp } from "../hooks/useVerifyOtp";
import { demo } from "@/features/auth/utils/demo";
import { OTP_LENGTH } from "../schemas/verifyOtpSchema";
import { formatCountdown, maskEmail } from "../utils/otpFormat";
import { AuthFormHeader } from "./AuthFormHeader";

const FEEDBACK_ID = "otp-feedback";

interface VerifyOtpFormProps {
  change: boolean;
  email: string;
  /** Tombol "Kembali": tujuan ditentukan alur pemakai (Reset Password / Ganti Password). */
  onBack: () => void;
  /** Dipanggil setelah kode terverifikasi: lanjut ke langkah berikutnya alur pemakai. */
  onVerified?: () => void;
}

// Layar OTP universal (PRD: dipakai bersama untuk Reset Password dan Ganti Password).
export function VerifyOtpForm({ email, change, onBack, onVerified }: VerifyOtpFormProps) {
  const resendRef = useRef<HTMLButtonElement>(null);
  const resendMobileRef = useRef<HTMLButtonElement>(null);
  const {
    form: { control },
    onSubmit,
    onCodeEdited,
    resend,
    validFor,
    attemptsLeft,
    secondsLeft,
    isSubmitting,
    isResending,
    isVerified,
    isExhausted,
    isExpired,
    quotaBlocked,
    showResend,
    feedback,
    isCodeInvalid,
    isCodeMuted,
    isCodeLocked,
  } = useVerifyOtp(email, { onVerified, change });

  // PRD: kode kedaluwarsa -> fokus pindah ke tautan "Kirim ulang".
  // Menunggu isSubmitting selesai karena tautan masih disabled selama submit.
  useEffect(() => {
    if (!isExpired || isSubmitting) return;
    // Hanya satu yang tampil per lebar layar; focus() pada yang tersembunyi diabaikan browser.
    resendRef.current?.focus();
    resendMobileRef.current?.focus();
  }, [isExpired, isSubmitting]);

  const errorMessage = feedback?.tone === "error" ? feedback.message : null;
  const resendDisabled = isResending || isSubmitting || isVerified;

  return (
    <form onSubmit={onSubmit} noValidate className="auth-form">
      <AuthFormHeader icon={<MailCheck size={26} />} title="Masukkan Kode Verifikasi">
        Masukkan {OTP_LENGTH} karakter kode yang dikirim ke {change ? "surel Anda" : (
          <>
            <span className="d-none d-md-inline">{maskEmail(email)}</span>
            <span className="d-md-none">surel Anda</span>
          </>
        )}
      </AuthFormHeader>

      <Controller
        control={control}
        name="code"
        render={({ field }) => (
          <OtpInput
            value={field.value}
            onChange={(value) => {
              field.onChange(value);
              onCodeEdited();
            }}
            alphanumeric={!demo}
            length={OTP_LENGTH}
            autoFocus
            invalid={isCodeInvalid}
            valid={isVerified}
            muted={isCodeMuted}
            disabled={isCodeLocked}
            describedBy={feedback ? FEEDBACK_ID : undefined}
          />
        )}
      />

      {change && errorMessage ? (
        <div id={FEEDBACK_ID}>
          <Alert variant="danger" icon={<TriangleAlert size={16} />} className="mt-3">
            {errorMessage}
          </Alert>
        </div>
      ) : feedback && (
        <p
          id={FEEDBACK_ID}
          className={`otp-feedback otp-feedback--${feedback.tone}${errorMessage ? " d-none d-md-flex" : ""}`}
          role={feedback.tone === "error" ? "alert" : "status"}
        >
          {feedback.tone === "error" ? (
            <Info size={16} aria-hidden="true" />
          ) : (
            <CircleCheck size={16} aria-hidden="true" />
          )}
          <span>{feedback.message}</span>
        </p>
      )}

      <div className="auth-form__meta">
        <span className="d-inline-flex align-items-center gap-1">
          <Clock size={14} aria-hidden="true" />
          Kode berlaku selama {formatCountdown(validFor)}
        </span>
        <span className={isExhausted ? "text-danger" : undefined}>
          Sisa percobaan: {attemptsLeft} kali
        </span>

        {secondsLeft > 0 ? (
          <span
            role="timer"
            className={`auth-form__resend auth-form__countdown ${isVerified ? "is-disabled" : ""}`}
          >
            Kirim ulang kode dalam {formatCountdown(secondsLeft)}
          </span>
        ) : (
          <span className="auth-form__resend d-none d-md-inline">
            <Button variant="custom"
              ref={resendRef}
              type="button"
              className="btn btn-link auth-form__link"
              onClick={resend}
              disabled={resendDisabled}
            >
              {isResending ? "Mengirim..." : "Kirim ulang"}
            </Button>
          </span>
        )}
      </div>

      {!change && errorMessage && (
        <Alert variant="danger" icon={<TriangleAlert size={16} />} className="d-md-none mb-3">
          {errorMessage}
        </Alert>
      )}

      {showResend && (
        <Button
          ref={resendMobileRef}
          type="button"
          variant="outline"
          className="auth-form__btn d-md-none mb-3"
          onClick={resend}
          disabled={resendDisabled || secondsLeft > 0}
        >
          {isResending ? "Mengirim..." : "Kirim Ulang Verifikasi"}
        </Button>
      )}

      <Button
        type="submit"
        className={`auth-form__btn ${isExhausted ? "is-cooldown" : ""}`}
        isLoading={isSubmitting || isVerified}
        disabled={!attemptsLeft || !validFor || isResending || quotaBlocked}
      >
        {isSubmitting || isVerified ? "Memproses..." : (
          <>
            Verifikasi
            {!change && <ArrowRight size={16} className="d-none d-md-inline" aria-hidden="true" />}
          </>
        )}
      </Button>

      {!change && (
        <Button
          type="button"
          variant="outline"
          className="auth-form__btn d-none d-md-flex"
          onClick={onBack}
        >
          <ArrowLeft size={16} />
          Kembali
        </Button>
      )}
    </form>
  );
}
