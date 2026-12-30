import { CalendarCheck, Clock, RotateCw, TriangleAlert } from "lucide-react";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { staffLinks } from "../data";
import type { Load, StaffRole, Summary } from "../types";
import { Badge, More, Shortcuts, SymbolBox } from "./Widgets";

// `state` membuat halaman tujuan terbuka pada data hari ini, sama dengan angka di kartu.
const metrics = [
  {
    id: "alpha_students_today",
    title: "Siswa Alpha Hari Ini",
    icon: TriangleAlert,
    tone: "red",
    status: "Perlu tinjauan",
    label: "Lihat absensi siswa",
    to: "/absensi-siswa",
    state: { status: "alpha" },
  },
  {
    id: "unconfirmed_teachers_today",
    title: "Guru Belum Konfirmasi Kehadiran",
    icon: Clock,
    tone: "amber",
    status: "Menunggu",
    label: "Lihat kehadiran guru",
    to: "/kehadiran-guru",
    state: { today: true },
  },
  {
    id: "school_activities_today",
    title: "Kegiatan Sekolah Hari Ini",
    icon: CalendarCheck,
    tone: "green",
    status: "Terjadwal",
    label: "Lihat kegiatan",
    to: "/kegiatan-sekolah",
    state: { today: true },
  },
] as const;

function Metric({ metric, load, index }: { metric: (typeof metrics)[number]; load: Load<Summary>; index: number }) {
  const value = load.data?.staff_summary?.[metric.id];
  const failed = load.error || (load.data && value === undefined);
  return (
    <section className="db-card db-metric" style={{ "--stagger-index": index } as CSSProperties}>
      <header>
        <h3>{metric.title}</h3>
        <SymbolBox icon={metric.icon} tone={metric.tone} />
      </header>
      {failed ? (
        <div role="alert">
          <div className="db-value db-value--failed">
            <strong>–</strong>
            <TriangleAlert size={20} aria-label="Gagal memuat" />
          </div>
          <Button variant="custom" type="button" className="db-retry" onClick={load.retry}>
            <RotateCw size={14} aria-hidden="true" /> Muat ulang
          </Button>
        </div>
      ) : value === undefined ? (
        <div className="db-metric-skeleton" role="status">
          <span className="visually-hidden">Memuat {metric.title}</span>
          <i />
          <i />
        </div>
      ) : (
        <>
          <div className="db-value">
            <strong>{value}</strong>
            <Badge tone={value ? metric.tone : "green"}>{value ? metric.status : "Aman"}</Badge>
          </div>
          <More to={metric.to} state={metric.state}>{metric.label}</More>
        </>
      )}
    </section>
  );
}

export function StaffDashboard({ role, summary }: { role: StaffRole; summary: Load<Summary> }) {
  return (
    <>
      <div className="db-metrics">
        {metrics
          .filter((m) => role !== "waka_kesiswaan" || m.id !== "unconfirmed_teachers_today")
          .map((m, index) => <Metric key={m.id} metric={m} load={summary} index={index} />)}
      </div>
      <Shortcuts title="Menu akses cepat" items={staffLinks[role]} />
    </>
  );
}
