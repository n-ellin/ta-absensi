import { type ReactNode } from "react";
import { RefreshCw, Search, TriangleAlert, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, DataTable, Pagination, usePaged, type Column } from "@/features/master-data/components/common";

export function Person({ name, detail, label }: { name: string; detail?: string; label?: string }) {
  return <span className="hr-person">
    <span aria-hidden="true">{name.split(" ").slice(0, 2).map(part => part[0]).join("")}</span>
    <span>{label && <small>{label}</small>}{name}{detail && <small>{detail}</small>}</span>
  </span>;
}

export function Progress({ count }: { count: number }) {
  return <span className="hr-progress">{count}/4
    <span><i style={{ transform: "scaleX(" + count / 4 + ")", background: count === 4 ? "#508366" : "#bc813c" }} /></span>
  </span>;
}

export function Completeness({ count }: { count: number }) {
  return <span className={"hr-pill " + (count === 4 ? "hr-ok" : "hr-warn")}>{count === 4 ? "Lengkap" : "Belum lengkap"}</span>;
}

/** Kartu pesan pengganti tabel: kosong, belum mencari, atau gagal dimuat. */
export function Notice({ kind = "empty", icon, title, hint, action, onAction }: {
  kind?: "empty" | "error"; icon?: LucideIcon; title: string; hint: string; action?: string; onAction?: () => void;
}) {
  const error = kind === "error";
  const Icon = icon ?? (error ? TriangleAlert : Search);
  return <Card>
    <div className="hr-notice" role={error ? "alert" : "status"}>
      <span className={"md-icon-box" + (error ? " hr-warn" : "")}><Icon size={24} aria-hidden="true" /></span>
      <b>{title}</b>
      <p>{hint}</p>
      {action && <Button variant="custom" className={"md-btn " + (error ? "md-btn--primary" : "md-btn--outline")} onClick={onAction}>
        <RefreshCw size={16} aria-hidden="true" /> {action}
      </Button>}
    </div>
  </Card>;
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
