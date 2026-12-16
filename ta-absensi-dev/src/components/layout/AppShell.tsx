import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/core/dummy/navigation";
import { ROLE_LABEL, useSessionRoles } from "@/core/dummy/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { Toaster } from "@/components/ui/Toast";

// Sidebar tetap di layar >= lg; di HP/tablet jadi drawer (web responsif).
const AppShell = () => {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const roles = useSessionRoles();
  const { handleLogout, isLoggingOut } = useLogout();
  const items = NAV_ITEMS.filter((i) => i.roles.some((r) => roles.includes(r)));

  return (
    <div className="d-flex min-vh-100">
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark opacity-50 d-lg-none"
          style={{ zIndex: 1030 }}
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`bg-white border-end d-flex flex-column p-3 position-fixed position-lg-sticky top-0 vh-100 ${open ? "" : "d-none d-lg-flex"}`}
        style={{ width: 260, zIndex: 1040, flexShrink: 0 }}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <span className="fw-bold">E-Absensi SMK</span>
          <button
            type="button"
            className="btn btn-sm d-lg-none"
            aria-label="Tutup menu"
            onClick={() => setOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <nav className="flex-grow-1 overflow-auto d-grid gap-1 align-content-start">
          {items.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none small ${
                  isActive ? "bg-dark text-white" : "text-body"
                }`
              }
            >
              <Icon size={16} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="pt-3 border-top">
          <div className="mb-2">
            <div className="fw-semibold small text-truncate">
              {user?.name ?? "Pengguna"}
            </div>
            <div className="text-secondary text-truncate" style={{ fontSize: 12 }}>
              {user?.email}
            </div>
            {roles.length > 0 && (
              <div className="d-flex flex-wrap gap-1 mt-1">
                {roles.map((r) => (
                  <span
                    key={r}
                    className="badge rounded-pill text-bg-light border text-secondary fw-normal"
                  >
                    {ROLE_LABEL[r]}
                  </span>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <span
                className="spinner-border spinner-border-sm"
                aria-hidden="true"
              />
            ) : (
              <LogOut size={14} />
            )}
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex-grow-1 min-w-0">
        <header className="d-lg-none bg-white border-bottom px-3 py-2 d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-sm"
            aria-label="Buka menu"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} />
          </button>
          <span className="fw-bold">E-Absensi SMK</span>
        </header>
        <main className="p-3 p-lg-4">
          <Outlet />
        </main>
      </div>
      <Toaster />
    </div>
  );
};

export default AppShell;
