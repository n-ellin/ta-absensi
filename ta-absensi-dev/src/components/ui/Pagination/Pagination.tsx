import { ChevronLeft, ChevronRight } from "lucide-react";
import "./Pagination.css";

export interface PaginationProps {
  page: number;
  pages: number;
  onPage: (page: number) => void;
  total?: number;
  offset?: number;
  shown?: number;
  unit?: string;
  separate?: boolean;
  className?: string;
}

function buildPageList(current: number, total: number): (number | "dots")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: (number | "dots")[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) items.push("dots");
  for (let p = left; p <= right; p += 1) items.push(p);
  if (right < total - 1) items.push("dots");

  items.push(total);
  return items;
}

export function Pagination({
  page,
  pages,
  onPage,
  total,
  offset = 0,
  shown,
  unit = "data",
  separate = false,
  className = "",
}: PaginationProps) {
  if (total !== undefined && total <= 0) return null;
  if (pages <= 0) return null;

  const list = buildPageList(page, pages);
  const hasInfo = total !== undefined && shown !== undefined;

  return (
    <div
      className={`ui-pagination${separate ? " ui-pagination--separate" : ""}${!hasInfo ? " ui-pagination--compact" : ""}${className ? ` ${className}` : ""}`}
    >
      {hasInfo && (
        <span className="ui-pagination__info">
          Menampilkan {offset + 1} sampai {offset + shown} dari {total} {unit}
        </span>
      )}

      {/* Web version */}
      <div className="ui-pagination__controls--web">
        <button
          type="button"
          className="ui-page-btn"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft size={14} /> Sebelumnya
        </button>

        {list.map((item, idx) =>
          item === "dots" ? (
            <span key={`d-${idx}`} className="ui-page-dots">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={`ui-page-btn ui-page-btn--number${item === page ? " is-active" : ""}`}
              onClick={() => onPage(item)}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          className="ui-page-btn"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
        >
          Berikutnya <ChevronRight size={14} />
        </button>
      </div>

      {/* Mobile version (simpler) */}
      <div className="ui-pagination__controls--mobile">
        <button
          type="button"
          className="ui-page-btn ui-page-btn--icon"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft size={18} />
        </button>

        <span className="ui-pagination__mobile-status">
          Halaman {page} dari {pages}
        </span>

        <button
          type="button"
          className="ui-page-btn ui-page-btn--icon"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
