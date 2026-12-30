import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import type { ReactNode } from "react";
import type { CSSProperties } from "react";
import type {
  TeachingCell,
  TeachingDay,
  TeachingWeek,
} from "../../interface/schedule";

export interface TeachingGridProps {
  week: TeachingWeek | null;
  /** "harian" menampilkan satu kolom: selectedDate (Minggu tidak punya kolom, jatuh ke Senin). */
  view: "harian" | "mingguan";
  selectedDate: string;
  loading: boolean;
  /** Jadwal kelas (wali, siswa): tampilkan guru, tanpa tombol jurnal. */
  kelas?: boolean;
  onAbsen: (scheduleId?: string) => void;
  onIsiJurnal: (scheduleId?: string) => void;
}

// Border sel memakai inline style: reboot bootstrap (unlayered)
// memaksa border-width 0 + border-color inherit pada th/td sehingga
// kelas border Tailwind tidak pernah menang.
const CELL_BORDER: CSSProperties = { border: "1px solid #E8E3E8" };

const TH =
  "px-3 py-3.5 text-start align-middle text-xs font-medium text-[#514857]";
const TD_BASE = "px-2.5 py-2.5 align-top";

const JURNAL_BTN_STYLE: CSSProperties = {
  fontSize: "12px",
  fontWeight: 500,
  padding: "0 10px",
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

function cellBg(cell: TeachingCell, day: TeachingDay): string {
  if (cell.kind === "kegiatan") return "bg-[#E9EEF2]";
  if (day.holiday) return "bg-[#F4EDE3]";
  return "bg-white";
}

function renderCellContent(
  cell: TeachingCell,
  kelas: boolean,
  onAbsen: (scheduleId?: string) => void,
  onIsiJurnal: (scheduleId?: string) => void,
): ReactNode {
  if (cell.kind === "pelajaran") {
    return (
      <div className="d-flex flex-column">
        <span className="text-[13px] font-medium text-[#282333]">
          {cell.subject}
        </span>
        <span className="mt-0.5 text-xs text-[#514857]">{kelas ? cell.teacher : cell.className}</span>
        {cell.absen && (
          <Button variant="custom"
            type="button"
            className="btn mt-2 h-8 w-100"
            style={JURNAL_BTN_STYLE}
            onClick={() => onAbsen(cell.scheduleId)}
          >
            Absen Sekarang
          </Button>
        )}
        {cell.jurnal && !kelas && (
          <Button variant="custom"
            type="button"
            className="btn mt-2 h-8 w-100"
            style={cell.jurnalNanti ? { ...JURNAL_BTN_STYLE, ...JURNAL_LATER_STYLE } : JURNAL_BTN_STYLE}
            disabled={cell.jurnalNanti}
            title={cell.jurnalNanti ? "Jurnal baru dapat diisi pada hari pelaksanaan jadwal" : undefined}
            onClick={() => onIsiJurnal(cell.scheduleId)}
          >
            Isi Jurnal
          </Button>
        )}
      </div>
    );
  }
  if (cell.kind === "kegiatan") {
    return (
      <div className="d-flex flex-column">
        <span className="text-[13px] font-medium text-[#282333]">
          {cell.subject}
        </span>
        <span className="mt-0.5 text-xs text-[#5C718A]">Kegiatan</span>
      </div>
    );
  }
  if (cell.kind === "libur") {
    return <span className="text-[13px] font-medium text-[#282333]">Hari Libur</span>;
  }
  return <span className="text-[13px] text-[#282333]">–</span>;
}

export function TeachingGrid({
  week,
  view,
  selectedDate,
  loading,
  kelas = false,
  onAbsen,
  onIsiJurnal,
}: TeachingGridProps) {
  if (loading || !week) {
    return (
      <div className="rounded-[16px] border border-[#D1C7D1] bg-white px-4 py-10 text-center text-sm text-secondary">
        Memuat data…
      </div>
    );
  }

  const isMingguan = view === "mingguan";
  const firstDay = isMingguan
    ? 0
    : Math.max(0, week.days.findIndex((day) => day.date === selectedDate));
  const days = isMingguan ? week.days : week.days.slice(firstDay, firstDay + 1);

  return (
    <div className="overflow-hidden rounded-[16px] border border-[#D1C7D1] bg-white">
      <div className="overflow-x-auto">
        <Table className="w-full border-collapse">
          <colgroup>
            <col style={{ width: "110px" }} />
            {days.map((day) => (
              <col key={day.date} />
            ))}
          </colgroup>
          <thead>
            <tr className="bg-[#F9F5F5]">
              <th scope="col" className={TH} style={CELL_BORDER}>
                Jam
              </th>
              {days.map((day) => (
                <th key={day.date} scope="col" className={TH} style={CELL_BORDER}>
                  {isMingguan ? day.shortLabel : day.longLabel}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {week.slots.map((slot, slotIndex) => (
              <tr key={slot.timeLabel}>
                <td
                  className={`${TD_BASE} h-[107px] text-[13px] font-semibold text-[#282333]`}
                  style={CELL_BORDER}
                >
                  {slot.timeLabel}
                </td>
                {days.map((day, dayIndex) => {
                  const cell = week.cells[slotIndex]?.[firstDay + dayIndex] ?? {
                    kind: "kosong",
                  };
                  return (
                    <td
                      key={day.date}
                      className={`${TD_BASE} h-[107px] ${cellBg(cell, day)}`}
                      style={CELL_BORDER}
                    >
                      {renderCellContent(cell, kelas, onAbsen, onIsiJurnal)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </div>
  );
}
