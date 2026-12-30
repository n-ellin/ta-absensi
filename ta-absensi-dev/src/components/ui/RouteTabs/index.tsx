import { NavLink } from "react-router-dom";
import { tabStyle } from "../Tabs";

/** Tab yang masing-masing membuka alamat sendiri. */
export function RouteTabs({ label, tabs }: { label: string; tabs: { to: string; label: string }[] }) {
  return (
    <nav className="d-flex flex-wrap gap-2" aria-label={label}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className="btn"
          style={({ isActive }) => tabStyle(isActive)}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}
