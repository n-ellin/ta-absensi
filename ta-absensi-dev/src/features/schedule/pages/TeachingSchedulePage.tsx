import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TeachingDayList } from "../components/grid/TeachingDayList";
import { TeachingGrid } from "../components/grid/TeachingGrid";
import type { TeachingWeek } from "../interface/schedule";
import {
  addDaysIso,
  fetchTeachingWeek,
  mondayOfIso,
  TEACHING_ANCHOR_WEEK,
} from "../services/teachingService";
import { formatFullDate } from "../utils/date";

// Inline style diperlukan karena bootstrap (unlayered) menimpa
// font-size/radius/padding/warna kelas Tailwind pada elemen <button>.
const OUTLINE_BTN = "btn h-10 gap-2 d-inline-flex align-items-center bg-white";
const OUTLINE_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
  color: "#282333",
  borderColor: "#282333",
  "--bs-btn-hover-bg": "#F9F5F5",
} as CSSProperties;

const MOBILE_NAV_BTN =
  "d-flex h-[46px] w-[46px] shrink-0 align-items-center justify-content-center rounded-[12px] border border-[#D1C7D1] bg-white text-[#282333] hover:bg-[#F9F5F5]";

const MOBILE_FULL_BTN = "btn h-[46px] w-100 d-inline-flex align-items-center justify-content-center";
const MOBILE_FULL_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  borderRadius: "12px",
  color: "#282333",
  backgroundColor: "#fff",
  borderColor: "#D1C7D1",
  "--bs-btn-hover-bg": "#F9F5F5",
} as CSSProperties;

const viewBtn = (active: boolean) => ({
  className: "btn h-10 gap-2 d-inline-flex align-items-center",
  style: {
    fontSize: "13px",
    fontWeight: 500,
    padding: "0 12px",
    borderRadius: "10px",
    color: active ? "#fff" : "#282333",
    backgroundColor: active ? "#282333" : "#fff",
    borderColor: active ? "#282333" : "#D1C7D1",
    "--bs-btn-hover-bg": active ? "#3A3447" : "#F9F5F5",
  } as CSSProperties,
});

type TeachingView = "harian" | "mingguan";

export default function TeachingSchedulePage() {
  const navigate = useNavigate();
  const [cursorDate, setCursorDate] = useState(TEACHING_ANCHOR_WEEK);
  const [view, setView] = useState<TeachingView>("mingguan");
  const [week, setWeek] = useState<TeachingWeek | null>(null);
  const [loading, setLoading] = useState(true);

  const weekStart = useMemo(() => mondayOfIso(cursorDate), [cursorDate]);

  useEffect(() => {
    let cancelled = false;
    void fetchTeachingWeek(weekStart).then((data) => {
      if (cancelled) return;
      setWeek(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [weekStart]);

  /** Geser hari (mobile, ±1) atau minggu (desktop, ±7). */
  const shiftDays = (days: number) => {
    const next = addDaysIso(cursorDate, days);
    if (mondayOfIso(next) !== weekStart) setLoading(true);
    setCursorDate(next);
  };

  /** "Hari Ini" (mobile) & "Minggu Ini" (desktop) — minggu acuan mock. */
  const goAnchor = () => {
    if (mondayOfIso(TEACHING_ANCHOR_WEEK) !== weekStart) setLoading(true);
    setCursorDate(TEACHING_ANCHOR_WEEK);
  };

  const changeView = (next: TeachingView) => {
    if (next === view) return;
    setView(next);
  };

  const openJurnal = () => navigate("/jurnal-mengajar");

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-6">
      <h1
        className="h4 fw-semibold mb-0 d-none d-md-block"
        style={{ lineHeight: "32px", letterSpacing: "-0.6px" }}
      >
        Jadwal Mengajar
      </h1>

      {/* Kontrol desktop: navigasi minggu + toggle tampilan */}
      <div className="d-none d-md-flex flex-wrap align-items-center gap-2">
        <button
          type="button"
          className={OUTLINE_BTN}
          style={OUTLINE_BTN_STYLE}
          onClick={() => shiftDays(-7)}
          disabled={loading}
        >
          ‹ Minggu Sebelumnya
        </button>
        <button
          type="button"
          className={OUTLINE_BTN}
          style={OUTLINE_BTN_STYLE}
          onClick={goAnchor}
          disabled={loading}
        >
          Minggu Ini
        </button>
        <button
          type="button"
          className={OUTLINE_BTN}
          style={OUTLINE_BTN_STYLE}
          onClick={() => shiftDays(7)}
          disabled={loading}
        >
          Minggu Berikutnya ›
        </button>

        <div className="d-flex gap-2 ms-2">
          <button
            type="button"
            className={viewBtn(view === "harian").className}
            style={viewBtn(view === "harian").style}
            aria-pressed={view === "harian"}
            onClick={() => changeView("harian")}
          >
            Harian
          </button>
          <button
            type="button"
            className={viewBtn(view === "mingguan").className}
            style={viewBtn(view === "mingguan").style}
            aria-pressed={view === "mingguan"}
            onClick={() => changeView("mingguan")}
          >
            Mingguan
          </button>
        </div>
      </div>

      {/* Kontrol mobile (Figma E4-Mobile Guru `3223:159672`): navigasi tanggal + Hari Ini */}
      <div className="d-flex d-md-none flex-column gap-2">
        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className={MOBILE_NAV_BTN}
            aria-label="Hari sebelumnya"
            onClick={() => shiftDays(-1)}
            disabled={loading}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <span className="flex-grow-1 text-center text-sm font-semibold text-[#282333]">
            {formatFullDate(cursorDate)}
          </span>
          <button
            type="button"
            className={MOBILE_NAV_BTN}
            aria-label="Hari berikutnya"
            onClick={() => shiftDays(1)}
            disabled={loading}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
        <button
          type="button"
          className={MOBILE_FULL_BTN}
          style={MOBILE_FULL_BTN_STYLE}
          onClick={goAnchor}
          disabled={loading}
        >
          Hari Ini
        </button>
      </div>

      {/* Grid mingguan/harian — layar ≥ md */}
      <div className="d-none d-md-block">
        <TeachingGrid
          week={week}
          view={view}
          loading={loading}
          onIsiJurnal={openJurnal}
        />
      </div>

      {/* Daftar per hari — layar < md */}
      <div className="d-md-none">
        <TeachingDayList
          week={week}
          loading={loading}
          selectedDate={cursorDate}
          onIsiJurnal={openJurnal}
        />
      </div>
    </div>
  );
}
