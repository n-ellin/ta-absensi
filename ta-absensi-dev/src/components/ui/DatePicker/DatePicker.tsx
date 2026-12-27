import { useId, useLayoutEffect, useRef, useState } from "react";
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import "./DatePicker.css";

/** Local calendar dates use YYYY-MM-DD. An empty string clears a date. */
export type DateRange = { start: string; end: string };
export type DatePickerProps = {
  id?: string;
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  triggerRef?: (node: HTMLButtonElement | null) => void;
  onBlur?: () => void;
  error?: string;
  className?: string;
} & (
  | { mode?: "single"; value: string; onChange: (date: string) => void }
  | { mode: "range"; value: DateRange; onChange: (dates: DateRange) => void }
);

const months = "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(" ");
const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
const parse = (s: string) => new Date(s + "T12:00:00");
const mondayOffset = (d: Date) => (d.getDay() + 6) % 7;

function format(s: string) {
  if (!s) return "";
  const d = parse(s);
  return [d.getDate(), months[d.getMonth()].slice(0, 3), d.getFullYear()].join(" ");
}

function shortcuts(today: Date) {
  const y = today.getFullYear();
  const m = today.getMonth();
  const monday = today.getDate() - mondayOffset(today);
  return [
    { label: "Hari Ini", start: iso(today), end: iso(today) },
    { label: "Minggu Ini", start: iso(new Date(y, m, monday)), end: iso(new Date(y, m, monday + 6)) },
    { label: "Bulan Ini", start: iso(new Date(y, m, 1)), end: iso(new Date(y, m + 1, 0)) },
  ];
}

export function DatePicker(props: DatePickerProps) {
  const uid = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const range = props.mode === "range";
  const saved = props.mode === "range" ? props.value : { start: props.value, end: "" };
  const [draft, setDraft] = useState(saved);
  const [month, setMonth] = useState(() => new Date());
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const { start, end } = draft;
  const y = month.getFullYear();
  const m = month.getMonth();
  const yearStart = Math.floor(y / 12) * 12;
  const offset = mondayOffset(new Date(y, m, 1));
  const count = Math.ceil((offset + new Date(y, m + 1, 0).getDate()) / 7) * 7;
  const [today, setToday] = useState(() => new Date());
  const title = range ? "Pilih rentang tanggal" : "Pilih tanggal";
  const display = [format(saved.start), format(saved.end)].filter(Boolean).join(" – ");
  const invalid = range && !!end && end < start;

  // The browser top layer keeps the calendar above tables and scrollable dialogs.
  useLayoutEffect(() => {
    const el = panel.current;
    const button = trigger.current;
    if (!open || !el || !button) return;
    if (props.disabled) {
      el.hidePopover();
      return;
    }
    function position() {
      if (!button || !el) return;
      const rect = button.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 16;
      const flip = below < el.scrollHeight && above > below;
      el.style.maxHeight = Math.max(0, flip ? above : below) + "px";
      el.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - el.offsetWidth - 8)) + "px";
      el.style.top = (flip ? rect.top - el.offsetHeight - 8 : rect.bottom + 8) + "px";
    }
    position();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open, y, m, props.disabled]);

  function close() {
    panel.current?.hidePopover();
    trigger.current?.focus();
  }

  function select(day: string) {
    if (!range || !start || end) setDraft({ start: day, end: "" });
    else if (day < start) setDraft({ start: day, end: start });
    else setDraft({ start, end: day });
    setMonth(parse(day));
  }

  function apply() {
    if (props.mode === "range") props.onChange(draft);
    else props.onChange(start);
    close();
  }

  return (
    <div className={["dp", range && "dp-range", props.className].filter(Boolean).join(" ")}>
      {props.name && (
        <>
          <input type="hidden" disabled={props.disabled} name={range ? props.name + ".start" : props.name} value={saved.start} />
          {range && <input type="hidden" disabled={props.disabled} name={props.name + ".end"} value={saved.end} />}
        </>
      )}
      <button
        type="button"
        id={props.id}
        ref={(node) => {
          trigger.current = node;
          props.triggerRef?.(node);
        }}
        onBlur={props.onBlur}
        className="dp-trigger"
        disabled={props.disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={display ? title + ", " + display : title}
        aria-invalid={!!props.error}
        aria-describedby={props.error ? uid + "-error" : undefined}
        popoverTarget={uid}
        onClick={() => {
          const now = new Date();
          setToday(now);
          setDraft(saved);
          setMonth(saved.start ? parse(saved.start) : now);
          setView("days");
        }}
      >
        <Calendar size={16} />
        <span className={display ? undefined : "dp-muted"}>{display || props.placeholder || title + "..."}</span>
        <ChevronDown size={14} />
      </button>
      {props.error && <div id={uid + "-error"} className="dp-error">{props.error}</div>}
      <div
        id={uid}
        ref={panel}
        role="dialog"
        aria-label={title}
        className="dp-panel"
        popover="auto"
        onToggle={(event) => setOpen(event.currentTarget.matches(":popover-open"))}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            close();
          }
        }}
      >
        {range && (
          <>
            <div className="dp-presets">
              {shortcuts(today).map((item) => (
                <button type="button" key={item.label}
                  aria-pressed={item.start === start && item.end === end}
                  onClick={() => {
                    setDraft({ start: item.start, end: item.end });
                    setMonth(today);
                  }}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="dp-summary" aria-live="polite">
              <span>Mulai: <b>{format(start) || "—"}</b></span>
              <span>→</span>
              <span>Akhir: <b>{format(end) || "—"}</b></span>
            </div>
          </>
        )}
        <div className="dp-nav">
          <button
            type="button"
            aria-label={view === "days" ? "Bulan sebelumnya" : view === "months" ? "Tahun sebelumnya" : "12 tahun sebelumnya"}
            onClick={() =>
              setMonth(new Date(view === "days" ? y : view === "months" ? y - 1 : y - 12, view === "days" ? m - 1 : m, 1))
            }
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            className="dp-nav-title"
            aria-live="polite"
            disabled={view === "years"}
            onClick={() => setView(view === "days" ? "months" : "years")}
          >
            {view === "days" ? `${months[m]} ${y}` : view === "months" ? y : `${yearStart} – ${yearStart + 11}`}
          </button>
          <button
            type="button"
            aria-label={view === "days" ? "Bulan berikutnya" : view === "months" ? "Tahun berikutnya" : "12 tahun berikutnya"}
            onClick={() =>
              setMonth(new Date(view === "days" ? y : view === "months" ? y + 1 : y + 12, view === "days" ? m + 1 : m, 1))
            }
          >
            <ChevronRight size={14} />
          </button>
        </div>
        {view === "days" && (
          <div className="dp-grid">
            {weekdays.map((label) => <span key={label}>{label}</span>)}
            {Array.from({ length: count }, (_, index) => {
              const date = new Date(y, m, index + 1 - offset);
              const day = iso(date);
              const edge = day === start || day === end;
              const inside = range && !!start && day >= start && day <= end;
              return (
                <button type="button" key={day} aria-label={format(day)}
                  aria-current={day === iso(today) ? "date" : undefined}
                  aria-pressed={edge || inside}
                  className={[
                    date.getMonth() !== m && "dp-muted",
                    inside && "dp-inside",
                    inside && day === start && "dp-start",
                    inside && day === end && "dp-end",
                    edge && "dp-edge",
                  ].filter(Boolean).join(" ")}
                  onClick={() => select(day)}>
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        )}
        {view === "months" && (
          <div className="dp-grid-picker">
            {months.map((label, index) => (
              <button
                type="button"
                key={label}
                aria-pressed={index === m}
                className={index === m ? "dp-edge" : undefined}
                onClick={() => {
                  setMonth(new Date(y, index, 1));
                  setView("days");
                }}
              >
                {label.slice(0, 3)}
              </button>
            ))}
          </div>
        )}
        {view === "years" && (
          <div className="dp-grid-picker">
            {Array.from({ length: 12 }, (_, i) => yearStart + i).map((year) => (
              <button
                type="button"
                key={year}
                aria-pressed={year === y}
                className={year === y ? "dp-edge" : undefined}
                onClick={() => {
                  setMonth(new Date(year, m, 1));
                  setView("months");
                }}
              >
                {year}
              </button>
            ))}
          </div>
        )}
        <div className="dp-actions">
          {range ? (
            <>
              <button type="button" onClick={() => setDraft({ start: "", end: "" })}>Reset</button>
              <button type="button" className="dp-cancel" onClick={close}>Batal</button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => select(iso(today))}>Hari Ini</button>
              {props.clearable && (
                <button type="button" className="dp-cancel" onClick={() => setDraft({ start: "", end: "" })}>
                  Reset
                </button>
              )}
            </>
          )}
          <button type="button" className="dp-apply" disabled={invalid || (range ? !!start !== !!end : !start && !props.clearable)} onClick={apply}>
            Terapkan
          </button>
        </div>
      </div>
    </div>
  );
}
