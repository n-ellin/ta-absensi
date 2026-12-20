import type { ReactNode } from "react";
import eAbsensiLogo from "@/assets/e-absensi-logo.svg";
import "./AuthLayout.css";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="auth-split">
      {/* Panel kiri: branding (hanya tampil di desktop >= 992px) */}
      <aside className="auth-split__aside">
        <div className="auth-split__aside-inner">
          <div className="auth-split__aside-brand">
            <img
              src={eAbsensiLogo}
              alt="Logo E-Absensi"
              className="auth-split__aside-logo"
            />
            <p className="auth-split__aside-title">E- Absensi</p>
          </div>

          <div className="auth-split__aside-copy">
            <h2 className="auth-split__aside-headline">
              Presensi Lebih Mudah untuk Sekolah yang Lebih Baik
            </h2>
            <p className="auth-split__aside-sub">
              Disiplin hari ini, untuk masa depan yang lebih baik.
            </p>
          </div>
        </div>
      </aside>

      {/* Panel kanan: brand ringkas (mobile/tablet) + kartu form */}
      <main className="auth-split__main">
        <div className="auth-split__mobile-brand">
          <img
            src={eAbsensiLogo}
            alt="Logo E-Absensi"
            className="auth-split__mobile-logo"
          />
          <span className="auth-split__mobile-title">E- Absensi</span>
        </div>

        <div className="auth-split__card">{children}</div>
      </main>
    </div>
  );
}
