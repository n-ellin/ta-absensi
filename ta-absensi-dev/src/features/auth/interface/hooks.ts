// Kontrak tipe yang dihasilkan/dipakai oleh hook pada fitur auth.
import type { AlertVariant } from "@/components/ui/Alert";

export type LoginAlert = {
  variant: AlertVariant;
  message: string;
};

export type BootstrapStatus = "checking" | "ready";

export type CredentialHandler = (idToken: string) => void;
export type ErrorHandler = (message: string) => void;
