import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/core/dummy/navigation";
import {
  ALL_ROLES,
  ROLE_LABEL,
  useDummySession,
} from "@/core/dummy/session";
import { Toaster } from "@/components/ui/Toast";

// Sidebar tetap di layar >= lg; di HP/tablet jadi drawer (web responsif).
const AppShell = () => {
  const [open, setOpen] = useState(false);
  const { roles, setRoles } = useDummySession();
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
              end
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
          <label className="form-label small text-secondary mb-1">
            Peran (dummy)
          </label>
          <select
            className="form-select form-select-sm mb-2"
            value={roles.length > 1 ? "multi" : roles[0]}
            onChange={(e) =>
              setRoles(
                e.target.value === "multi"
                  ? ["guru_mapel", "wali_kelas"]
                  : [e.target.value as (typeof ALL_ROLES)[number]],
              )
            }
          >
            {ALL_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
            <option value="multi">Guru Mapel + Wali Kelas</option>
          </select>
          <span className="d-flex align-items-center gap-2 small text-secondary">
            <LogOut size={14} /> Keluar
          </span>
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
