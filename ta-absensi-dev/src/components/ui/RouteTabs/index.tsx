import { NavLink } from "react-router-dom";

/** Tab yang masing-masing membuka alamat sendiri. */
export function RouteTabs({ label, tabs }: { label: string; tabs: { to: string; label: string }[] }) {
  return (
    <nav className="d-flex flex-wrap gap-2" aria-label={label}>
      {tabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={({ isActive }) => `btn btn-sm ${isActive ? "btn-dark" : "btn-outline-secondary bg-white"}`}>
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
