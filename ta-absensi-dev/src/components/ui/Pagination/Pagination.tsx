import type { CSSProperties } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  rangeLabel?: string;
  className?: string;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

// Pola baris pertama Figma: 1,2,3,4,5,…,14 (page ≤5) dan
// 1,…,T-4..T (page ≥ T-4); selebihnya 1,…,p-1,p,p+1,…,T.
function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: PageItem[] = [1];
  if (page <= 5) {
    for (let i = 2; i <= 5; i += 1) items.push(i);
    items.push("ellipsis-end");
  } else if (page >= totalPages - 4) {
    items.push("ellipsis-start");
    for (let i = totalPages - 4; i < totalPages; i += 1) items.push(i);
  } else {
    items.push("ellipsis-start");
    for (let i = page - 1; i <= page + 1; i += 1) items.push(i);
    items.push("ellipsis-end");
  }
  items.push(totalPages);
  return items;
}

// Inline: bootstrap (unlayered) menimpa font-size & radius kelas Tailwind
// pada <button>.
const BTN_STYLE: CSSProperties = {
  fontSize: "12px",
  borderRadius: "10px",
};

const BASE_BTN =
  "inline-flex h-9 items-center justify-center gap-1 px-[13px] font-medium transition-colors";

export function Pagination({
  page,
  totalPages,
  onPageChange,
  rangeLabel,
  className = "",
}: PaginationProps) {
  const items = getPageItems(page, totalPages);
  const atStart = page <= 1;
  const atEnd = page >= totalPages;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 ${className}`}
    >
      {rangeLabel && (
        <span className="text-xs text-[var(--color-text-muted)]">
          {rangeLabel}
        </span>
      )}
      <nav className="flex flex-wrap items-center gap-1.5" aria-label="Navigasi halaman">
        <button
          type="button"
          className={`${BASE_BTN} ${
            atStart
              ? "border-1 border-[#E8E3E8] bg-[#F9F5F5] text-[#B1A8B2]"
              : "border-1 border-[#D1C7D1] bg-white text-[var(--color-text-primary)] hover:bg-[#F9F5F5]"
          }`}
          style={BTN_STYLE}
          disabled={atStart}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft size={14} aria-hidden="true" /> Sebelumnya
        </button>

        {items.map((item) =>
          typeof item === "number" ? (
            <button
              key={item}
              type="button"
              aria-current={item === page ? "page" : undefined}
              className={`h-9 w-9 font-medium transition-colors ${
                item === page
                  ? "bg-[var(--color-brand-primary)] text-white"
                  : "border-1 border-[#D1C7D1] bg-white text-[var(--color-text-primary)] hover:bg-[#F9F5F5]"
              }`}
              style={BTN_STYLE}
              onClick={() => onPageChange(item)}
            >
              {item}
            </button>
          ) : (
            <span
              key={item}
              className="px-1 text-xs text-[var(--color-text-muted)]"
              aria-hidden="true"
            >
              …
            </span>
          ),
        )}

        <button
          type="button"
          className={`${BASE_BTN} ${
            atEnd
              ? "border-1 border-[#E8E3E8] bg-[#F9F5F5] text-[#B1A8B2]"
              : "border-1 border-[#D1C7D1] bg-white text-[var(--color-text-primary)] hover:bg-[#F9F5F5]"
          }`}
          style={BTN_STYLE}
          disabled={atEnd}
          onClick={() => onPageChange(page + 1)}
        >
          Berikutnya <ChevronRight size={14} aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
