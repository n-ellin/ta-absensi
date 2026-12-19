import { CalendarDays } from "lucide-react";
import { ROLE_LABEL } from "@/core/dummy/session";
import type { useDashboard } from "../hooks/useDashboard";
import { Badge } from "./Widgets";

const roleLabels = { ...ROLE_LABEL, guru_mapel: "Guru Mapel" };
export function DashboardHeader({
  dashboard,
}: {
  dashboard: ReturnType<typeof useDashboard>;
}) {
  const { roles, card, year, greeting, name } = dashboard;
  return (
    <>
      {card.holiday && (
        <div className="db-holiday db-blue">
          <CalendarDays size={18} aria-hidden="true" />
          Hari libur: Libur Semester Ganjil
        </div>
      )}
      <header className="db-welcome">
        <div className="db-welcome-main">
          <h1>
            Selamat {greeting}, {name}
          </h1>
          <div className="db-meta">
            <span>{card.date}</span>
            {roles.map((r) => (
              <Badge key={r}>{roleLabels[r]}</Badge>
            ))}
            {card.className && <Badge>{card.className}</Badge>}
          </div>
        </div>
        {year && (
          <div className="db-year">
            TA {year.nama} · {year.semester}
          </div>
        )}
      </header>
    </>
  );
}
