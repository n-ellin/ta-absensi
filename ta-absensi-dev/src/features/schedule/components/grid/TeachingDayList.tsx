import { Button } from "@/components/ui/Button";
import type { CSSProperties } from "react";
import { ScheduleBadge } from "../shared/ScheduleBadge";
import type { TeachingWeek } from "../../interface/schedule";
import { toDate } from "../../utils/date";

// Inline style: bootstrap (unlayered) menimpa bg/text/radius/padding
// kelas Tailwind pada elemen <Button variant="custom" class="btn">.
const JURNAL_BTN_STYLE: CSSProperties = {
  fontSize: "14px",
  fontWeight: 500,
  padding: "12px 10px",
  borderRadius: "10px",
  border: "0",
  backgroundColor: "#282333",
  color: "#fff",
  "--bs-btn-hover-bg": "#3A3447",
} as CSSProperties;

const JURNAL_LATER_STYLE: CSSProperties = {
  backgroundColor: "var(--color-neutral-border)",
  color: "var(--color-unrecorded-text)",
  "--bs-btn-disabled-opacity": 1,
} as CSSProperties;

export interface TeachingDayListProps {
  week: TeachingWeek | null;
  loading: boolean;
  /** ISO yyyy-mm-dd — tanggal yang ditampilkan (navigasi ‹ › mobile). */
  selectedDate: string;
  /** Jadwal kelas (wali, siswa): tampilkan guru, tanpa tombol jurnal. */
  kelas?: boolean;
  onAbsen: (scheduleId?: string) => void;
  onIsiJurnal: (scheduleId?: string) => void;
}

/** Selisih hari antara dua tanggal ISO (dibulatkan, tahan DST). */
function diffDays(fromIso: string, toIso: string): number {
  return Math.round((toDate(toIso).getTime() - toDate(fromIso).getTime()) / 86400000);
}

/**
 * Daftar jadwal satu hari untuk layar kecil (Figma E4-Mobile Guru —
 * `3223:159672`): baris jam di kiri, isi di kanan, tombol Isi Jurnal penuh.
 */
export function TeachingDayList({
  week,
  loading,
  selectedDate,
  kelas = false,
  onAbsen,
  onIsiJurnal,
}: TeachingDayListProps) {
  if (loading || !week) {
    return (
      <div className="placeholder-glow d-flex flex-column gap-3" role="status" aria-label="Memuat jadwal">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="placeholder rounded-[16px]" style={{ height: "100px", backgroundColor: "#E8E3E8", opacity: 1 }} />
        ))}
      </div>
    );
  }

  const dayIndex = diffDays(week.startDate, selectedDate);
  const rows = week.slots
    .map((slot, index) => ({
      slot,
      cell: dayIndex >= 0 ? week.cells[index]?.[dayIndex] : undefined,
    }))
    .filter((row) => row.cell && row.cell.kind !== "kosong" && row.cell.kind !== "libur");

  if (rows.length === 0) {
    return (
      <div className="rounded-[16px] border border-[#D1C7D1] bg-white px-4 py-10 text-center text-sm text-secondary">
        Tidak ada jadwal pada tanggal ini.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[16px] border border-[#D1C7D1] bg-white">
      {rows.map(({ slot, cell }, index) => {
        const kind = cell?.kind ?? "kosong";
        return (
          <div
            key={slot.timeLabel}
            className={`d-flex gap-3 px-3.5 py-4 ${
              index > 0 ? "border-top border-[#E8E3E8]" : ""
            }`}
          >
            <span
              className="w-[44px] shrink-0 text-[13px] font-semibold text-[#282333]"
              style={{ lineHeight: "20px" }}
            >
              {slot.timeStart}
              <br />
              {slot.timeEnd}
            </span>
            <div className="d-flex flex-column gap-1.5 flex-grow-1 min-w-0">
              {kind === "pelajaran" && (
                <>
                  <span className="text-sm font-medium text-[#282333]">
                    {cell?.subject}
                  </span>
                  <span
                    className={
                      kelas
                        ? "text-[13px] text-[#514857]"
                        : "text-base font-semibold text-[#282333]"
                    }
                  >
                    {kelas ? cell?.teacher : cell?.className}
                  </span>
                  {cell?.jurnalNanti && !kelas && (
                    <span className="text-xs text-[#514857]">Jurnal baru dapat diisi pada hari pelaksanaan jadwal</span>
                  )}
                  {cell?.absen && (
                    <Button variant="custom"
                      type="button"
                      className="btn mt-1 w-100"
                      style={JURNAL_BTN_STYLE}
                      onClick={() => onAbsen(cell.scheduleId)}
                    >
                      Absen Sekarang
                    </Button>
                  )}
                  {cell?.jurnal && !kelas && (
                    <Button variant="custom"
                      type="button"
                      className="btn mt-1 w-100"
                      style={cell.jurnalNanti ? { ...JURNAL_BTN_STYLE, ...JURNAL_LATER_STYLE } : JURNAL_BTN_STYLE}
                      disabled={cell.jurnalNanti}
                      onClick={() => onIsiJurnal(cell.scheduleId)}
                    >
                      Isi Jurnal
                    </Button>
                  )}
                </>
              )}
              {kind === "kegiatan" && (
                <>
                  <span className="text-sm font-medium text-[#282333]">
                    {cell?.subject}
                  </span>
                  <ScheduleBadge variant="info" className="align-self-start">
                    Kegiatan
                  </ScheduleBadge>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
