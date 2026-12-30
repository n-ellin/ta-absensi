import { isMobile } from "react-device-detect";

// Satu titik deteksi HP vs laptop. Untuk pengujian di laptop: tambahkan ?device=mobile
// (atau ?device=desktop) pada URL. Ganti isi hook ini bila strategi deteksi berubah.
export function useIsMobileDevice(): boolean {
  const forced = new URLSearchParams(window.location.search).get("device");
  if (forced === "mobile") return true;
  if (forced === "desktop") return false;
  return isMobile;
}
