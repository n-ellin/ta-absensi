import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";

export interface DateRange {
  startDate?: string;
  endDate?: string;
}

export interface DateRangePickerProps {
  startDate?: string;
  endDate?: string;
  onChange: (range: DateRange) => void;
  placeholder?: string;
  className?: string;
}

const formatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatDate(value?: string): string | null {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return formatter.format(new Date(year, month - 1, day));
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  placeholder = "Pilih rentang tanggal",
  className = "",
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate ?? "");
  const [draftEnd, setDraftEnd] = useState(endDate ?? "");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) =>
      e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const openPicker = () => {
    setDraftStart(startDate ?? "");
    setDraftEnd(endDate ?? "");
    setOpen(true);
  };

  const startLabel = formatDate(startDate);
  const endLabel = formatDate(endDate);
  const display = [startLabel, endLabel].filter(Boolean).join(" – ");

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        className="inline-flex h-10 items-center gap-2 border border-[#D1C7D1] bg-white text-[var(--color-text-primary)]"
        style={{
          fontSize: "13px",
          fontWeight: 500,
          padding: "0 12px",
          borderRadius: "8px",
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openPicker())}
      >
        <CalendarDays size={20} className="text-secondary" aria-hidden="true" />
        <span className="whitespace-nowrap">
          {display || placeholder}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Pilih rentang tanggal"
          className="absolute left-0 top-full z-20 mt-1 w-72 max-w-[calc(100vw-1.5rem)] rounded-[16px] border border-[#E8E3E8] bg-white p-4 shadow-lg"
        >
          <div className="mb-3 grid grid-cols-2 gap-3">
            <label className="form-label small fw-semibold mb-1">
              Dari
              <input
                type="date"
                className="form-control mt-1"
                value={draftStart}
                max={draftEnd || undefined}
                onChange={(e) => setDraftStart(e.target.value)}
              />
            </label>
            <label className="form-label small fw-semibold mb-1">
              Sampai
              <input
                type="date"
                className="form-control mt-1"
                value={draftEnd}
                min={draftStart || undefined}
                onChange={(e) => setDraftEnd(e.target.value)}
              />
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-outline-secondary flex-grow-1 py-2 fw-semibold"
              onClick={() => {
                setDraftStart("");
                setDraftEnd("");
              }}
            >
              Atur Ulang
            </button>
            <button
              type="button"
              className="btn btn-dark flex-grow-1 py-2 fw-semibold"
              onClick={() => {
                onChange({ startDate: draftStart, endDate: draftEnd });
                setOpen(false);
              }}
            >
              Terapkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
