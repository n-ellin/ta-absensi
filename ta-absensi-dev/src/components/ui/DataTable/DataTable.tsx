import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  render: (row: T, index: number) => ReactNode;
  width?: string;
  align?: "start" | "center" | "end";
  /** Garis pemisah vertikal di sisi kiri kolom (mis. kolom Aksi). */
  separator?: boolean;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  showIndex?: boolean;
  selectable?: boolean;
  selectedKeys?: ReadonlySet<string>;
  allSelected?: boolean;
  onToggleAll?: () => void;
  onToggleRow?: (key: string) => void;
  emptyMessage?: ReactNode;
  footer?: ReactNode;
  rowClassName?: (row: T, index: number) => string;
  className?: string;
  /** Kelas latar baris header (default: abu terang seperti Daftar Jadwal). */
  headerBg?: string;
}

const ALIGN_CLASS = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
} as const;

// Bootstrap reboot (unlayered) memaksa `td/th/tr { border-width: 0 }` sehingga
// kelas Tailwind `border-*` kalah cascade pada elemen tabel. Inline style
// menang atas aturan tanpa !important, jadi garis sel pakai inline.
const LINE = "#E8E3E8";
const BORDER_BOTTOM: CSSProperties = { borderBottom: `1px solid ${LINE}` };
const BORDER_TOP: CSSProperties = { borderTop: `1px solid ${LINE}` };
const BORDER_LEFT: CSSProperties = { borderLeft: `1px solid ${LINE}` };

export function DataTable<T>({
  columns,
  data,
  rowKey,
  showIndex = false,
  selectable = false,
  selectedKeys,
  allSelected = false,
  onToggleAll,
  onToggleRow,
  emptyMessage = "Tidak ada data untuk ditampilkan.",
  footer,
  rowClassName,
  className = "",
  headerBg = "bg-[#F7F3F3]",
}: DataTableProps<T>) {
  const selectAllRef = useRef<HTMLInputElement>(null);
  const hasLeading = showIndex || selectable;
  const colCount = columns.length + (hasLeading ? 1 : 0);

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        selectable && !allSelected && (selectedKeys?.size ?? 0) > 0;
    }
  }, [selectable, allSelected, selectedKeys]);

  return (
    <div
      className={`overflow-hidden rounded-[16px] border-1 border-[#E8E3E8] bg-white ${className}`}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className={headerBg}>
              {hasLeading && (
                <th
                  scope="col"
                  className="px-[12px] py-[12px] text-center align-middle text-xs font-medium leading-[18px] text-[#807583]"
                  style={{ width: "68px", ...BORDER_BOTTOM }}
                >
                  <div className="flex flex-col items-center gap-0">
                    {showIndex && <span>NO</span>}
                    {selectable && (
                      <>
                        <span className="font-normal whitespace-pre-line">
                          {"Pilih \nsemua"}
                        </span>
                        <input
                          ref={selectAllRef}
                          type="checkbox"
                          className="form-check-input m-0"
                          style={{ width: "18px", height: "18px", margin: 0 }}
                          checked={allSelected}
                          aria-label="Pilih semua baris"
                          onChange={onToggleAll}
                        />
                      </>
                    )}
                  </div>
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-[12px] py-[12px] align-middle text-xs font-medium leading-[18px] text-[#807583] ${
                    ALIGN_CLASS[column.align ?? "center"]
                  }`}
                  style={{
                    ...(column.width ? { width: column.width } : {}),
                    ...BORDER_BOTTOM,
                    ...(column.separator ? BORDER_LEFT : {}),
                  }}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={colCount}
                  className="px-4 py-10 text-center text-sm text-secondary"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, index) => {
                const key = rowKey(row, index);
                return (
                  <tr
                    key={key}
                    className={`h-[65px] transition-colors hover:bg-[#FCFAFA] ${
                      rowClassName?.(row, index) ?? ""
                    }`}
                    style={index > 0 ? BORDER_TOP : undefined}
                  >
                    {hasLeading && (
                      <td className="px-[12px] text-center align-middle">
                        <div className="flex items-center justify-center gap-[5px]">
                          {showIndex && (
                            <span className="text-sm font-semibold">
                              {index + 1}
                            </span>
                          )}
                          {selectable && (
                            <input
                              type="checkbox"
                              className="form-check-input m-0"
                              style={{ width: "18px", height: "18px", margin: 0 }}
                              checked={selectedKeys?.has(key) ?? false}
                              aria-label={`Pilih baris ${index + 1}`}
                              onChange={() => onToggleRow?.(key)}
                            />
                          )}
                        </div>
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={`px-6 py-2 align-middle text-sm text-[var(--color-text-primary)] ${
                          ALIGN_CLASS[column.align ?? "center"]
                        }`}
                        style={column.separator ? BORDER_LEFT : undefined}
                      >
                        {column.render(row, index)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {footer && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E3E8] px-6 py-[16px]">
          {footer}
        </div>
      )}
    </div>
  );
}
