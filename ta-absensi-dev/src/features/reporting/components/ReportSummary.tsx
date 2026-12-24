import type { ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Counts, ReportTab } from "../reportData";
import { formatCount, share, STATUSES, type Card } from "../utils/report";

function cards(tab: ReportTab, c: Counts): [string, string][] {
  switch (tab) {
    case "student_attendance":
      return [...STATUSES.map(([key, label]): [string, string] => [label, share(c[key], c.total_records)]), ["Jumlah Alpha", formatCount(c.alpha_count)]];
    case "teacher_attendance":
      return [
        ["Hadir", formatCount(c.hadir_count)],
        ["Guru Pengganti", formatCount(c.guru_pengganti_count)],
        ["Tidak Hadir", formatCount(c.tidak_hadir_count)],
        ["Konfirmasi Mandiri", formatCount(c.self_confirmed_count)],
      ];
    case "teaching_journal":
      return [["Jadwal pelajaran terisi", formatCount(c.total_filled)], ["Wajib diisi", formatCount(c.total_required_schedules)]];
    case "school_activity_attendance":
      return [["Jumlah kegiatan", formatCount(c.total_activities)], ["Kehadiran siswa", share(c.hadir_count, c.total_records)]];
  }
}

export function ReportMetrics({ tab, counts }: { tab: ReportTab; counts: Counts }) {
  return (
    <div className="metrics">
      {cards(tab, counts).map(([label, value]) => (
        <div key={label}><strong className="metric">{value}</strong><span>{label}</span></div>
      ))}
    </div>
  );
}

export function DetailCard({ card, open, onToggle, children }: { card: Card; open: boolean; onToggle: () => void; children?: ReactNode }) {
  const Icon = open ? ChevronUp : ChevronDown;
  return (
    <section className="panel report-card" aria-label={card.title}>
      <h2>{card.title}</h2>
      {card.empty ? <p>{card.empty}</p> : (
        <>
          <strong className="report-card__value">{card.value}</strong>
          <span className="report-card__label">{card.label}</span>
          <p>{card.note}</p>
          <Button type="button" variant="outline" aria-expanded={open} onClick={onToggle}><Icon size={18} aria-hidden="true" /> {open ? "Tutup detail" : "Lihat detail"}</Button>
          {children}
        </>
      )}
    </section>
  );
}
