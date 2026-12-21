import { Button } from "@/components/ui/Button";
import { CalendarCheck, Clock, RotateCw, TriangleAlert } from "lucide-react";
import { staffLinks } from "../data";
import type { DashboardState, StaffRole, CardKey, Tone } from "../types";
import { Badge, SymbolBox, Shortcuts, More, Skeleton } from "./Widgets";

const metrics = [
  {
    id: "students",
    title: "Siswa Alpa Hari Ini",
    icon: TriangleAlert,
    value: 7,
    tone: "red",
    status: "Perlu tinjauan",
    label: "Lihat absensi siswa",
  },
  {
    id: "teachers",
    title: "Guru Belum Konfirmasi Kehadiran",
    icon: Clock,
    value: 3,
    tone: "amber",
    status: "Menunggu",
    label: "Lihat kehadiran guru",
    to: "/kehadiran-guru",
  },
  {
    id: "activities",
    title: "Kegiatan Sekolah Hari Ini",
    icon: CalendarCheck,
    value: 2,
    tone: "green",
    status: "Terjadwal",
    label: "Lihat kegiatan",
  },
] satisfies {
  id: CardKey;
  title: string;
  icon: typeof Clock;
  value: number;
  tone: Tone;
  status: string;
  label: string;
  to?: string;
}[];

export function StaffDashboard({
  role,
  state,
}: {
  role: StaffRole;
  state: DashboardState;
}) {
  const cards = metrics.filter(
    (m) => role !== "waka_kesiswaan" || m.id !== "teachers",
  );
  return (
    <>
      <div className="db-metrics">
        {cards.map((m) => {
          const value =
            state.empty || state.mode === "zero"
              ? 0
              : state.holiday
                ? Number(m.id === "activities")
                : m.value;
          const failed = state.failed(m.id);
          return (
            <section className="db-card db-metric" key={m.id}>
              {state.loading ? (
                <Skeleton label={m.title} />
              ) : (
                <>
                  <header>
                    {m.title}
                    <SymbolBox icon={m.icon} tone={m.tone} />
                  </header>
                  <div className="db-value">
                    <strong>{failed ? "–" : value}</strong>
                    {failed ? (
                      <Badge tone="red">Gagal memuat</Badge>
                    ) : (
                      <Badge tone={value ? m.tone : "green"}>
                        {value ? m.status : "Aman"}
                      </Badge>
                    )}
                  </div>
                  {failed ? (
                    <Button variant="custom"
                      className="db-more"
                      onClick={() => state.retry(m.id)}
                    >
                      <RotateCw size={14} /> Muat ulang
                    </Button>
                  ) : (
                    <More to={m.to} description={`Membuka ringkasan dan data ${m.title.toLowerCase()}.`}>
                      {m.label}
                    </More>
                  )}
                </>
              )}
            </section>
          );
        })}
      </div>
      <Shortcuts items={staffLinks[role]} staff />
    </>
  );
}
