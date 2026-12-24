import { Pagination } from "@/components/ui/Pagination";
import { StateBox } from "@/components/ui/StateBox";
import { Table } from "@/components/ui/Table";
import type { Report } from "../hooks/useReport";
import { TABLES, type Cell } from "../reportData";
import { formatCount } from "../utils/report";
import { SubstituteBadge } from "./JournalBadges";

function cellContent(cell: Cell, badge: boolean) {
  if (badge && cell === "Guru Pengganti") return <SubstituteBadge />;
  return typeof cell === "number" ? formatCount(cell) : cell;
}

/** Tabel rincian. `empty` memaksa keadaan kosong saat ringkasannya memang nol. */
export function ReportTable({ report, empty = false }: { report: Report; empty?: boolean }) {
  const { kind, blocked, table, paging } = report;
  if (!kind) return null;
  if (blocked) return <div className="panel"><StateBox kind="empty" text={blocked} /></div>;
  if (table.error) return <StateBox kind="error" text={table.error} onRetry={table.retry} />;
  if (!table.data) return <div className="panel"><StateBox kind="loading" /></div>;
  const rows = empty ? [] : table.rows;
  return (
    <div className="panel journal-panel report-table">
      <Table
        data={rows}
        rowKey={(_, index) => index}
        emptyText={TABLES[kind].empty}
        columns={TABLES[kind].heads.map((header, column) => ({
          key: header,
          header,
          render: (row: Cell[]) => cellContent(row[column], kind === "my_journals"),
        }))}
      />
      {rows.length > 0 && <Pagination {...paging} />}
    </div>
  );
}
