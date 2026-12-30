import { demo, pause, requestLimit } from "@/features/auth/utils/demo";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  verifyOtpSchema,
  type VerifyOtpFormValues,
} from "../schemas/verifyOtpSchema";
import {
  OTP_COOLDOWN_SECONDS,
  OTP_MAX_ATTEMPTS,
  OtpExpiredError,
  OtpExhaustedError,
  OtpInvalidError,
  OtpRateLimitError,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
} from "../services/forgotPasswordService";
import { getErrorCode, getServerMessage } from "@/features/auth/utils/authError";
import type {
  UseVerifyOtpOptions,
  VerifyOtpFeedback,
  VerifyOtpStatus,
} from "../interface";

const MESSAGES = {
  verified: "Kode berhasil diverifikasi",
  invalid: "Kode verifikasi tidak valid.",
  expired: "Kode verifikasi telah kedaluwarsa. Silakan kirim ulang kode.",
  exhausted: "Batas percobaan untuk kode ini telah habis. Silakan minta kode verifikasi baru.",
  rateLimited: "Terlalu sering meminta kode. Tunggu 1 menit sebelum mencoba lagi.",
  verifyFailed: "Gagal memverifikasi kode, coba lagi beberapa saat.",
  resendFailed: "Gagal mengirim ulang kode, coba lagi beberapa saat.",
} as const;

function getFeedback(
  status: VerifyOtpStatus,
  attempts: number,
  validationMessage?: string,
): VerifyOtpFeedback | null {
  if (validationMessage) return { tone: "error", message: validationMessage };

  switch (status.type) {
    case "resent":
      return { tone: "success", message: "Kode baru dikirim. Kode verifikasi sebelumnya otomatis dibatalkan" };
    case "verified":
      return { tone: "success", message: MESSAGES.verified };
    case "invalid":
      return { tone: "error", message: MESSAGES.invalid + " Sisa percobaan: " + attempts + " kali." };
    case "expired":
      return { tone: "error", message: MESSAGES.expired };
    case "exhausted":
      return { tone: "error", message: MESSAGES.exhausted };
    case "rate_limited":
      return { tone: "error", message: MESSAGES.rateLimited };
    case "failed":
      return { tone: "error", message: status.message };
    default:
      return null;
  }
}

export function useVerifyOtp(
  email: string,
  { onVerified, change = false }: UseVerifyOtpOptions = {},
) {
  const [status, setStatus] = useState<VerifyOtpStatus>({ type: "idle" });
  const [attemptsLeft, setAttemptsLeft] = useState(OTP_MAX_ATTEMPTS);
  const [secondsLeft, setSecondsLeft] = useState(OTP_COOLDOWN_SECONDS);
  const [validFor, setValidFor] = useState(300);
  const [resends, setResends] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const form = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { code: "" },
    // Error "belum lengkap" muncul saat submit dan hilang begitu digit diubah
    // (sama seperti error dari server), bukan menyala-mati saat mengetik.
    reValidateMode: "onSubmit",
  });

  const quotaBlocked = secondsLeft > 60;
  const stopped = validFor <= 0 || attemptsLeft <= 0 || ["verified", "expired", "exhausted"].includes(status.type);
  useEffect(() => {
    if (stopped) return;
    const timer = window.setTimeout(() => {
      setValidFor(Math.max(0, validFor - 1));
      if (validFor <= 1 && !quotaBlocked) {
        setStatus({ type: "expired" });
        setSecondsLeft(0);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [validFor, stopped, quotaBlocked]);

  // Hitung mundur sebelum "Kirim ulang" aktif.
  useEffect(() => {
    if (secondsLeft <= 0) return undefined;

    const timer = window.setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const onSubmit = form.handleSubmit(async ({ code }) => {
    setStatus({ type: "idle" });

    try {
      if (demo) {
        await pause();
        if (code === "000000" || validFor <= 0) throw new OtpExpiredError();
        if (code !== String(123456 + resends)) throw new OtpInvalidError();
      } else await verifyPasswordResetOtp(email, code, change);
      setStatus({ type: "verified" });
      onVerified?.();
    } catch (error) {
      if (error instanceof OtpExpiredError) {
        // Kedaluwarsa tidak mengurangi percobaan; kirim ulang langsung tersedia.
        if (typeof error.attemptsLeft === "number")
          setAttemptsLeft(error.attemptsLeft);
        setStatus({ type: "expired" });
        setValidFor(0);
        setSecondsLeft(0);
        return;
      }

      if (error instanceof OtpInvalidError) {
        // Sisa percobaan diambil dari server; fallback hitung mundur lokal.
        const remaining = error.attemptsLeft ?? attemptsLeft - 1;
        setAttemptsLeft(remaining);

        if (remaining <= 0) {
          form.setValue("code", "");
          setStatus({ type: "exhausted" });
          setSecondsLeft(0);
        } else {
          setStatus({ type: "invalid" });
        }
        return;
      }

      if (error instanceof OtpExhaustedError) {
        form.setValue("code", "");
        setAttemptsLeft(0);
        setSecondsLeft(0);
        setStatus({ type: "exhausted" });
        return;
      }

      setStatus({
        type: "failed",
        message: getServerMessage(error, MESSAGES.verifyFailed),
      });
    }
  });

  // Mengubah digit menghapus pesan error (validasi maupun dari server).
  const onCodeEdited = () => {
    form.clearErrors("code");
    setStatus((current) =>
      current.type === "verified" || current.type === "exhausted"
        ? current
        : { type: "idle" },
    );
  };

  const resend = async () => {
    setIsResending(true);
    let attempts: number | undefined;
    try {
      if (demo) {
        await pause();
        if (resends >= 3 || email.startsWith("resend@")) {
          setStatus({ type: "failed", message: requestLimit });
          setSecondsLeft(3600);
          return;
        }
        setResends(count => count + 1);
      } else
        attempts = (
          await requestPasswordResetOtp(email, { isResend: true, change })
        ).attemptsRemaining;
      setValidFor(300);
      form.reset({ code: "" });
      setAttemptsLeft(attempts ?? OTP_MAX_ATTEMPTS);
      setStatus({ type: "resent" });
      setSecondsLeft(OTP_COOLDOWN_SECONDS);
    } catch (error) {
      if (error instanceof OtpRateLimitError) {
        setStatus({ type: "rate_limited" });
        setSecondsLeft(error.retryAfterSeconds);
      } else {
        setStatus({
          type: "failed",
          message: getServerMessage(error, MESSAGES.resendFailed),
        });
        // Kuota per jam habis; server tidak mengirim sisa waktunya.
        if (getErrorCode(error) === "OTP_RESEND_LIMIT") setSecondsLeft(3600);
      }
    } finally {
      setIsResending(false);
    }
  };

  const validationMessage = form.formState.errors.code?.message;
  const isSubmitting = form.formState.isSubmitting;
  const isVerified = status.type === "verified";
  const isExhausted = status.type === "exhausted";
  const isExpired = status.type === "expired";

  return {
    form,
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
    // Kuota kirim ulang habis (01-22, 01-28).
    quotaBlocked,
    // Sesudah kirim ulang, tombolnya tetap terlihat tapi nonaktif (01-22).
    showResend: secondsLeft <= 0 || quotaBlocked || status.type === "resent",
    feedback: getFeedback(status, attemptsLeft, validationMessage),
    // Kotak merah: belum lengkap, kode salah, atau kedaluwarsa.
    isCodeInvalid:
      Boolean(validationMessage) ||
      status.type === "invalid" ||
      status.type === "expired",
    // Digit abu-abu: error dari server atau sukses (sesuai Figma).
    isCodeMuted:
      status.type === "invalid" ||
      status.type === "expired" ||
      status.type === "verified",
    // Kotak tidak bisa diisi saat memproses, sukses, atau percobaan habis.
    isCodeLocked: isSubmitting || isResending || isVerified || isExhausted || isExpired || !validFor || !attemptsLeft,
  };
}
