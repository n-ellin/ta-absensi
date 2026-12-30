import { Button } from "@/components/ui/Button";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { navigation } from "../content";
import brand from "../brand.png";
import { useAuthStore } from "@/core/store/authStore";

const SCROLL_THRESHOLD = 24;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const hasActiveToken = useAuthStore(
    (s) => s.isAuthenticated && !!s.token && (!s.expiresAt || s.expiresAt > Date.now()),
  );
  const loginTarget = hasActiveToken ? "/dashboard" : "/login";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const media = window.matchMedia("(min-width: 992px)");
    const onChange = () => media.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    media.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("keydown", onKey);
      media.removeEventListener("change", onChange);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="lp-nav-host" data-scrolled={scrolled}>
      <div className="lp-nav-stack">
        <div className="lp-nav">
          <a className="lp-brand" href="#awal" onClick={close}>
            <img src={brand} width="34" height="34" alt="" />
            <span>
              E-Absensi
              <small>Absensi & Jurnal Mengajar</small>
            </span>
          </a>

          <nav className="lp-nav-links" aria-label="Navigasi utama">
            {navigation.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div className="lp-nav-actions">
            <Link to={loginTarget} className="lp-btn lp-btn--dark">
              Masuk
            </Link>
            <Button variant="custom"
              type="button"
              className="lp-nav-toggle"
              aria-expanded={open}
              aria-controls="lp-sheet"
              aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => setOpen((prev) => !prev)}
            >
              {open ? (
                <X size={20} aria-hidden="true" />
              ) : (
                <Menu size={20} aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.button
              key="backdrop"
              type="button"
              className="lp-backdrop"
              aria-label="Tutup menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
            />
          )}
          {open && (
            <motion.nav
              key="sheet"
              id="lp-sheet"
              className="lp-sheet"
              aria-label="Navigasi mobile"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              {navigation.map((item) => (
                <a key={item.href} href={item.href} onClick={close}>
                  {item.label}
                </a>
              ))}
              <Link to={loginTarget} className="lp-btn lp-btn--dark" onClick={close}>
                Masuk ke Aplikasi
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
