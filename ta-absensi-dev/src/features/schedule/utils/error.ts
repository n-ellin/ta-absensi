import { isAxiosError } from "axios";

interface ErrorBody {
  code?: string;
  message?: string;
  errors?: Array<{ message?: string }>;
}

export function getErrorMessage(err: unknown, fallback: string): string {
  // Pesan bawaan axios ("Network Error") tidak berguna bagi pengguna.
  if (!isAxiosError<ErrorBody>(err)) return err instanceof Error ? err.message : fallback;
  const body = err.response?.data;
  return body?.errors?.[0]?.message || body?.message || fallback;
}

export function getErrorCode(err: unknown): string | undefined {
  return isAxiosError<ErrorBody>(err) ? err.response?.data?.code : undefined;
}
