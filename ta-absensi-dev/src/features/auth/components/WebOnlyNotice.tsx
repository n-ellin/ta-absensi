import { Monitor } from "lucide-react";
import logo from "@/assets/e-absensi-logo.svg";
import { Button } from "@/components/ui/Button";
import { useLogout } from "../hooks/useLogout";
import "./WebOnlyNotice.css";

export function WebOnlyNotice() {
  const { handleLogout, isLoggingOut } = useLogout();
  const app = window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true) ||
    /; wv\)/.test(navigator.userAgent);

  return (
    <main className={app ? "web-only web-only--app" : "web-only"}>
      {app ? (
        <div className="web-only__icon"><Monitor size={36} aria-hidden /></div>
      ) : (
        <div className="web-only__brand">
          <img src={logo} width="55" height="59" alt="" />
          E- Absensi
        </div>
      )}
      <section aria-labelledby="access-title">
        <h1 id="access-title">Akun Anda hanya dapat diakses melalui Web/Desktop</h1>
        <p>
          {app
            ? "Buka E-Absensi di komputer atau laptop untuk melanjutkan."
            : "Gunakan Web atau aplikasi Desktop untuk membuka dashboard akun Anda."}
        </p>
        <Button onClick={handleLogout} disabled={isLoggingOut}>
          {app ? "Kembali ke Halaman Masuk" : "Kembali ke Login"}
        </Button>
        <Button variant="outline" onClick={handleLogout} isLoading={isLoggingOut}>
          {app ? "Keluar" : "Logout"}
        </Button>
      </section>
    </main>
  );
}
