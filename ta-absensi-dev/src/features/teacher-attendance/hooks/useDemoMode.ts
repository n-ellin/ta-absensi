import { useAuthStore } from "@/core/store/authStore";

/** Sesi contoh tanpa backend; state halaman dipilih lewat ?state=... */
export function useDemoMode() {
  const token = useAuthStore((s) => s.token);
  return !token || token.startsWith("dummy-token-");
}
