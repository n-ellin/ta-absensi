import { Button } from "@/components/ui/Button";
import type { CSSProperties } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, CircleAlert } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { RouteTabs } from "@/components/ui/RouteTabs";
import { Tabs } from "@/components/ui/Tabs";
import { StateCard } from "@/features/student-attendance/components/StateCard";
import { TeachingDayList } from "../components/grid/TeachingDayList";
import { TeachingGrid } from "../components/grid/TeachingGrid";
import { useTeachingSchedule } from "../hooks/useTeachingSchedule";
import { formatFullDate } from "../utils/date";

const OUTLINE_BTN = "btn h-10 gap-2 d-inline-flex align-items-center bg-white";
const OUTLINE_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  padding: "0 14px",
  borderRadius: "10px",
  color: "var(--color-brand-primary)",
  borderColor: "var(--color-border)",
  "--bs-btn-hover-bg": "var(--color-bg-soft)",
} as CSSProperties;

const MOBILE_NAV_BTN =
  "d-flex h-[46px] w-[46px] shrink-0 align-items-center justify-content-center rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] text-[var(--color-brand-primary)] hover:bg-[var(--color-bg-soft)]";

const MOBILE_FULL_BTN =
  "btn h-[46px] w-100 d-inline-flex align-items-center justify-content-center";
const MOBILE_FULL_BTN_STYLE: CSSProperties = {
  fontSize: "13px",
  fontWeight: 500,
  borderRadius: "12px",
  color: "var(--color-brand-primary)",
  backgroundColor: "var(--color-bg-card)",
  borderColor: "var(--color-border-light)",
  "--bs-btn-hover-bg": "var(--color-bg-soft)",
} as CSSProperties;

const VIEW_TABS: { value: "harian" | "mingguan"; label: string }[] = [
  { value: "harian", label: "Harian" },
  { value: "mingguan", label: "Mingguan" },
];

const DUAL_TABS = [
  { to: "/jadwal-mengajar", label: "Jadwal Mengajar" },
  { to: "/jadwal-kelas", label: "Jadwal Kelas Perwalian" },
];

export default function TeachingSchedulePage({ kelas = false }: { kelas?: boolean }) {
  const { cursorDate, view, setView, week, loading, error, load, shiftDays, goAnchor, holiday, openAbsen, openJurnal, notice, closeNotice, dual, forbidden, empty } = useTeachingSchedule(kelas);

  return (
    <div className="container-fluid px-0 d-flex flex-column gap-3 gap-md-4">
      <h1 className="page-header__title d-none d-md-block">
        {kelas ? "Jadwal Kelas" : "Jadwal Mengajar"}
      </h1>

      {dual && <RouteTabs label="Jenis jadwal" tabs={DUAL_TABS} />}

      <div className="d-none d-md-flex flex-wrap align-items-center gap-2">
        <Button variant="custom"
          type="button"
          className={OUTLINE_BTN}
          style={OUTLINE_BTN_STYLE}
          onClick={() => shiftDays(-7)}
          disabled={loading}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          Minggu Sebelumnya
        </Button>
        <Button variant="custom"
          type="button"
          className={OUTLINE_BTN}
          style={OUTLINE_BTN_STYLE}
          onClick={goAnchor}
          disabled={loading}
        >
          Minggu Ini
        </Button>
        <Button variant="custom"
          type="button"
          className={OUTLINE_BTN}
          style={OUTLINE_BTN_STYLE}
          onClick={() => shiftDays(7)}
          disabled={loading}
        >
          Minggu Berikutnya
          <ChevronRight size={15} aria-hidden="true" />
        </Button>
        <Tabs label="Mode tampilan jadwal" tabs={VIEW_TABS} value={view} onChange={setView} />
      </div>

      <div className="d-flex d-md-none flex-column gap-3">
        <div className="d-flex align-items-center gap-2">
          <Button variant="custom"
            type="button"
            className={MOBILE_NAV_BTN}
            aria-label="Hari sebelumnya"
            onClick={() => shiftDays(-1)}
            disabled={loading}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </Button>
          <span className="flex-grow-1 text-center text-sm fw-semibold text-[var(--color-brand-primary)]">
            {formatFullDate(cursorDate)}
          </span>
          <Button variant="custom"
            type="button"
            className={MOBILE_NAV_BTN}
            aria-label="Hari berikutnya"
            onClick={() => shiftDays(1)}
            disabled={loading}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </Button>
        </div>
        <Button variant="custom"
          type="button"
          className={MOBILE_FULL_BTN}
          style={MOBILE_FULL_BTN_STYLE}
          onClick={goAnchor}
          disabled={loading}
        >
          Hari Ini
        </Button>
      </div>

      {notice && (
        <Alert variant={notice.variant} icon={<CalendarDays size={18} aria-hidden="true" />} action={{ label: "Tutup", onClick: closeNotice }}>
          {notice.text}
        </Alert>
      )}

      {forbidden && (
        <StateCard icon={<CircleAlert size={28} className="text-danger" />} title="Anda tidak memiliki akses melihat jadwal tersebut" text="Jadwal yang bisa dibuka dibatasi sesuai akun Anda.">
          <Button variant="custom" type="button" className="btn btn-dark" onClick={() => { goAnchor(); void load(); }}>Kembali ke Jadwal</Button>
        </StateCard>
      )}

      {error && !forbidden && (
        <Alert
          variant="danger"
          action={{ label: "Coba Lagi", onClick: () => void load() }}
        >
          {error}
        </Alert>
      )}

      {empty && <StateCard icon={<CircleAlert size={28} />} title={empty.title} text={empty.text} />}

      {!error && !empty && (
        <>
          {holiday && !loading && (
            <Alert
              variant="holiday"
              className="d-md-none"
              icon={<CalendarDays size={18} aria-hidden="true" />}
            >
              Hari Libur: {holiday}
            </Alert>
          )}

          <div className="d-none d-md-block">
            <TeachingGrid
              week={week}
              view={view}
              selectedDate={cursorDate}
              loading={loading}
              kelas={kelas}
              onAbsen={openAbsen}
              onIsiJurnal={openJurnal}
            />
          </div>

          <div className="d-md-none">
            <TeachingDayList
              week={week}
              loading={loading}
              selectedDate={cursorDate}
              kelas={kelas}
              onAbsen={openAbsen}
              onIsiJurnal={openJurnal}
            />
          </div>
        </>
      )}
    </div>
  );
}
