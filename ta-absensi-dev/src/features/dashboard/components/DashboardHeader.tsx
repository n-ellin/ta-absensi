import { CalendarX } from "lucide-react";
import { roleLabels } from "../data";
import type { Dashboard } from "../hooks/useDashboard";
import { Badge } from "./Widgets";

export function DashboardHeader({ dashboard }: { dashboard: Dashboard }) {
  const { roles, holiday, date, greeting, name, klass } = dashboard;
  return (
    <>
      {holiday && (
        <div className="db-holiday db-blue">
          <CalendarX size={18} aria-hidden="true" />
          Hari Libur: {holiday}
        </div>
      )}
      <header className="db-welcome">
        <div>
          <h1>
            Selamat {greeting}, {name}
          </h1>
          <div className="db-meta">
            <span>{date}</span>
            {roles.map((r) => (
              <Badge key={r} className={"db-role-" + r}>{roleLabels[r]}</Badge>
            ))}
            {klass.data?.name && roles.some((r) => r === "wali_kelas" || r.startsWith("siswa")) && <Badge className="db-class">{klass.data.name}</Badge>}
          </div>
        </div>
        {klass.data?.year && <div className="db-year db-desktop">{klass.data.year}</div>}
      </header>
    </>
  );
}
