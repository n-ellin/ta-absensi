import axios from "axios";
import api from "@/core/api/api";
import type {
  ApiErrorBody,
  PendingOtp,
  RequestOtpOptions,
} from "../interface";

export const OTP_COOLDOWN_SECONDS = 60;
// Sesuai backend (OTP_MAX_ATTEMPTS, default 5) dan PRD Epic 1 F1.6.
export const OTP_MAX_ATTEMPTS = 5;

/**
 * Simulasi sudah dihapus; service terhubung ke backend asli.
 * Konstanta tetap diekspor agar impor halaman tidak berubah; nilai `false`
 * membuat catatan simulasi di halaman tidak tampil.
 */
export const IS_OTP_SIMULATED = false;

export const SIMULATED_VALID_CODE = "123456";
export const SIMULATED_EXPIRED_CODE = "000000";

export class OtpRateLimitError extends Error {
  readonly retryAfterSeconds: number;

  constructor(
    retryAfterSeconds: number = OTP_COOLDOWN_SECONDS,
    message?: string,
  ) {
    super(message ?? "Terlalu sering meminta kode verifikasi");
    this.name = "OtpRateLimitError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class OtpInvalidError extends Error {
  /** Sisa percobaan dari `attempts_remaining` backend; kosong bila tidak dikirim. */
  readonly attemptsLeft?: number;

  constructor(message?: string, attemptsLeft?: number) {
    super(message ?? "Kode OTP tidak valid");
    this.name = "OtpInvalidError";
    this.attemptsLeft = attemptsLeft;
  }
}

export class OtpExpiredError extends Error {
  readonly attemptsLeft?: number;

  constructor(message?: string, attemptsLeft?: number) {
    super(message ?? "Kode OTP telah kedaluwarsa");
    this.name = "OtpExpiredError";
    this.attemptsLeft = attemptsLeft;
  }
}

/** Batas percobaan habis (backend mengirim OTP_TOO_MANY_ATTEMPTS). */
export class OtpExhaustedError extends Error {
  constructor(message?: string) {
    super(message ?? "Batas percobaan untuk kode ini telah habis");
    this.name = "OtpExhaustedError";
  }
}

/** Petakan kode galat verifikasi backend ke pengecualian OTP, bawa sisa percobaan. */
function toOtpError(error: unknown): unknown {
  if (!axios.isAxiosError(error)) return error;
  const body = error.response?.data as ApiErrorBody | undefined;
  const attempts =
    typeof body?.data?.attempts_remaining === "number"
      ? body.data.attempts_remaining
      : undefined;
  if (body?.code === "OTP_INVALID")
    return new OtpInvalidError(body.message, attempts);
  if (body?.code === "OTP_EXPIRED")
    return new OtpExpiredError(body.message, attempts);
  if (body?.code === "OTP_TOO_MANY_ATTEMPTS")
    return new OtpExhaustedError(body.message);
  return error;
}

/** Detik tunggu dari header `Retry-After`, lalu pesan "tunggu N detik", lalu default. */
export function getRetryAfterSeconds(error: unknown): number {
  if (!axios.isAxiosError(error)) return OTP_COOLDOWN_SECONDS;

  const headers = error.response?.headers as
    | Record<string, unknown>
    | undefined;
  const fromHeader = Number(headers?.["retry-after"]);
  if (Number.isFinite(fromHeader) && fromHeader > 0) return fromHeader;

  const message = (error.response?.data as ApiErrorBody | undefined)?.message;
  const match = message ? /tunggu\s+(\d+)\s*detik/i.exec(message) : null;
  if (match) return Number(match[1]);

  return OTP_COOLDOWN_SECONDS;
}

function getErrorMessage(error: unknown): string | undefined {
  return axios.isAxiosError(error)
    ? (error.response?.data as ApiErrorBody | undefined)?.message
    : undefined;
}

// Hanya 429 yang berarti "tunggu sebentar lalu coba lagi" yang dipetakan ke
// OtpRateLimitError. OTP_RESEND_LIMIT (kuota per jam) dan 429 lain diteruskan
// sebagai axios error agar getServerMessage menampilkan pesan backend.
function isCooldownRateLimit(error: unknown): boolean {
  if (!axios.isAxiosError(error) || error.response?.status !== 429) {
    return false;
  }
  const code = (error.response.data as ApiErrorBody | undefined)?.code;
  return code === "OTP_RESEND_TOO_SOON" || code === "RATE_LIMITED";
}

export async function requestPasswordResetOtp(
  email: string,
  options: RequestOtpOptions = {},
): Promise<{ attemptsRemaining?: number }> {
  let attemptsRemaining: number | undefined;
  try {
    const res = await api.post<{ data?: { attempts_remaining?: number } }>(
      options.change
        ? `/auth/change-password/${options.isResend ? "resend" : "request"}`
        : `/auth/forgot-password${options.isResend ? "/resend" : ""}`,
      options.change ? {} : { email },
    );
    const sent = res.data.data?.attempts_remaining;
    if (typeof sent === "number") attemptsRemaining = sent;
  } catch (error) {
    if (isCooldownRateLimit(error)) {
      throw new OtpRateLimitError(
        getRetryAfterSeconds(error),
        getErrorMessage(error),
      );
    }
    throw error;
  }

  // Kode lama sudah di-invalidate backend saat kirim ulang berhasil.
  clearPendingOtp();
  return { attemptsRemaining };
}

// Backend memvalidasi OTP bersamaan dengan penyimpanan kata sandi baru
// (endpoint gabungan verify+reset), jadi verifikasi HTTP baru terjadi saat
// `resetPassword` dipanggil. Langkah verifikasi menyimpan kode di sini.
let pendingOtp: PendingOtp | null = null;

/** Kode OTP tersimpan untuk surel terkait; null bila belum ada atau surel berbeda. */
export function getResetToken(email: string, change: boolean): string | null {
  return pendingOtp?.email === email && pendingOtp.change === change ? pendingOtp.token : null;
}

/** Buang kode OTP tersimpan (setelah reset sukses atau kirim ulang berhasil). */
export function clearPendingOtp(): void {
  pendingOtp = null;
}

export async function verifyPasswordResetOtp(
  email: string,
  code: string,
  change: boolean,
): Promise<void> {
  try {
    const { data } = await api.post<{ data: { reset_token: string } }>(
      change ? "/auth/change-password/verify-otp" : "/auth/forgot-password/verify-otp",
      change ? { code } : { email, code },
    );
    pendingOtp = { email, change, token: data.data.reset_token };
  } catch (error) {
    throw toOtpError(error);
  }
}
