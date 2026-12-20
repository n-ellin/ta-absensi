import { type ReactNode } from "react";
import { Card, DataTable, Pagination, usePaged, type Column } from "@/features/master-data/components/common";

export function Person({ name, detail }: { name: string; detail?: string }) {
  return <span className="hr-person">
    <span aria-hidden="true">{name.split(" ").slice(0, 2).map(part => part[0]).join("")}</span>
    <span>{name}{detail && <small>{detail}</small>}</span>
  </span>;
}

export function Progress({ count }: { count: number }) {
  return <span className="hr-progress">{count}/4
    <span><i style={{ transform: "scaleX(" + count / 4 + ")", background: count === 4 ? "#508366" : "#bc813c" }} /></span>
  </span>;
}

export function Table<T extends { id: string }>({ rows, columns, unit, query, empty, header }: {
  rows: T[]; columns: Column<T>[]; unit: string; query: string; empty: string; header?: ReactNode;
}) {
  const pg = usePaged(rows, query);
  return <Card>
    {header}
    <div key={pg.page} className="hr-enter">
      <DataTable rows={pg.slice} columns={columns} offset={pg.offset} empty={empty} />
    </div>
    {rows.length > 0 && <Pagination {...pg} shown={pg.slice.length} total={rows.length} unit={unit} onPage={pg.setPage} />}
  </Card>;
}
