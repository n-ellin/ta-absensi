// Klasifikasi error login berdasarkan "code" envelope BE / status HTTP.

export type LoginErrorType =
  | "account_not_found"
  | "invalid_credentials"
  | "locked"
  | "disabled"
  | "rate_limited"
  | "unknown";
