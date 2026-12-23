import { Checkbox } from "@/components/ui/Checkbox";
import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import type { CSSProperties, ReactNode } from "react";

export interface ScheduleTableColumn<T> {
  key: string;
  header: ReactNode;
  width?: string;
  align?: "start" | "center" | "end";
  separator?: boolean;
  render: (row: T, index: number) => ReactNode;
}

export interface ScheduleDataTableProps<T> {
  columns: ScheduleTableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  showIndex?: boolean;
  /** Jumlah baris di halaman-halaman sebelumnya. */
  indexOffset?: number;
  selectable?: boolean;
  selectedKeys?: Set<string>;
  allSelected?: boolean;
  onToggleAll?: () => void;
  onToggleRow?: (key: string) => void;
  headerBg?: string;
  rowClassName?: (row: T) => string;
  emptyMessage?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  footer?: ReactNode;
  className?: string;
}

const BORDER_STYLE: CSSProperties = { borderColor: "var(--color-line)" };

export function ScheduleDataTable<T>({
  columns,
  data,
  rowKey,
  showIndex = false,
  indexOffset = 0,
  selectable = false,
  selectedKeys,
  allSelected = false,
  onToggleAll,
  onToggleRow,
  headerBg = "bg-[#F9F5F5]",
  rowClassName,
  emptyMessage = "Belum ada data.",
  loading = false,
  error = null,
  onRetry,
  footer,
  className = "",
}: ScheduleDataTableProps<T>) {
  if (error) {
    return (
      <div
        className={`rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] p-4 d-flex flex-wrap align-items-center justify-content-between gap-3 ${className}`.trim()}
        role="alert"
      >
        <span className="text-sm fw-medium text-[var(--color-danger-strong)]">{error}</span>
        {onRetry && (
          <Button variant="custom"
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={onRetry}
          >
            Coba Lagi
          </Button>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div
        className={`rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] p-4 ${className}`.trim()}
        aria-busy="true"
        aria-live="polite"
      >
        <p className="text-sm text-[var(--color-text-subtle)] mb-3">Memuat data...</p>
        <div className="d-flex flex-column gap-2.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="rounded-[10px]"
              style={{
                height: "44px",
                backgroundColor: "var(--color-line-alt)",
                opacity: 1 - idx * 0.1,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  const alignClass = (align?: "start" | "center" | "end") =>
    align === "center"
      ? "text-center"
      : align === "end"
        ? "text-end"
        : "text-start";

  const showLeadCol = showIndex || selectable;

  return (
    <div
      className={`overflow-hidden rounded-[12px] border border-[var(--color-border-light)] bg-[var(--color-bg-card)] ${className}`.trim()}
    >
      <div className="overflow-x-auto">
        <Table className="table table-hover mb-0 align-middle" style={{ fontSize: "13px" }}>
          <thead>
            <tr className={headerBg}>
              {showLeadCol && (
                <th
                  scope="col"
                  className="text-center align-middle"
                  style={{
                    width: selectable ? "88px" : "56px",
                    color: "var(--color-text-secondary)",
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "12px 10px",
                    ...BORDER_STYLE,
                  }}
                >
                  <div className="d-flex flex-column align-items-center justify-content-center gap-1">
                    {showIndex && <span>No</span>}
                    {selectable && (
                      <>
                        <span style={{ fontSize: "10px", lineHeight: "12px" }}>
                          Pilih semua
                        </span>
                        <Checkbox
                          className="m-0"
                          checked={allSelected}
                          onChange={onToggleAll}
                          aria-label="Pilih semua jadwal pada halaman ini"
                        />
                      </>
                    )}
                  </div>
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={alignClass(col.align)}
                  style={{
                    width: col.width,
                    color: "var(--color-text-secondary)",
                    fontSize: "12px",
                    fontWeight: 600,
                    padding: "13px 16px",
                    borderLeft: col.separator ? "1px solid var(--color-line)" : undefined,
                    ...BORDER_STYLE,
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (showLeadCol ? 1 : 0)}
                  className="text-center py-5"
                  style={{ color: "#514857", fontSize: "13px" }}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, index) => {
                const key = rowKey(row, index);
                const checked = selectedKeys?.has(key) ?? false;
                return (
                  <tr
                    key={key}
                    className={rowClassName?.(row)}
                    style={{ height: "56px" }}
                  >
                    {showLeadCol && (
                      <td
                        className="text-center align-middle"
                        style={{ padding: "10px", ...BORDER_STYLE }}
                      >
                        <div className="d-inline-flex align-items-center justify-content-center gap-2">
                          {showIndex && (
                            <span className="fw-semibold text-[#1D1B1B]">
                              {indexOffset + index + 1}
                            </span>
                          )}
                          {selectable && (
                            <Checkbox
                              className="m-0"
                              checked={checked}
                              onChange={() => onToggleRow?.(key)}
                              aria-label={`Pilih baris ${indexOffset + index + 1}`}
                            />
                          )}
                        </div>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={alignClass(col.align)}
                        style={{
                          padding: "11px 16px",
                          borderLeft: col.separator ? "1px solid var(--color-line)" : undefined,
                          ...BORDER_STYLE,
                        }}
                      >
                        {col.render(row, index)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </Table>
      </div>
      {footer && (
        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-2 px-4 py-3"
          style={{ borderTop: "1px solid var(--color-line)" }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}
