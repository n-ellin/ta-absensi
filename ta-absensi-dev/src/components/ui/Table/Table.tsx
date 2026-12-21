import type { TableHTMLAttributes, ReactNode } from "react";
import "./Table.css";

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  align?: "left" | "center" | "right";
  width?: string | number;
  render: (row: T, index: number) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string | number;
  emptyText?: string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function Table<T>(props: TableProps<T> | TableHTMLAttributes<HTMLTableElement>) {
  if (!("columns" in props)) {
    const { className = "", ...attributes } = props;
    return <table className={`ui-table ${className}`.trim()} {...attributes} />;
  }

  const {
    columns,
    data,
    rowKey,
    emptyText = "Tidak ada data",
    loading = false,
    onRowClick,
    className = "",
  } = props;
  return (
    <div className={`ui-table-wrap${className ? ` ${className}` : ""}`}>
      <table className="ui-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  textAlign: col.align ?? "left",
                  width: col.width,
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="ui-table__empty">
                Memuat data...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="ui-table__empty">
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                className={onRowClick ? "is-clickable" : undefined}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={{ textAlign: col.align ?? "left" }}
                  >
                    {col.render(row, idx)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
