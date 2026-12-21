import { Table } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { BadgeCheck, ChevronDown, CircleAlert, Download, TriangleAlert } from "lucide-react";
import { downloadErrorList } from "../services/scheduleImportService";
import type { ScheduleRow, ValidationResult } from "../types";

type Column = { key: keyof ScheduleRow; label: string };
const col = (key: keyof ScheduleRow, label: string): Column => ({ key, label });
const BASE = [col("line", "Baris"), col("date", "Tanggal")];
const TIME = col("time", "Jam");
const CLASS = col("className", "Kelas");

interface GroupProps {
  tone: "success" | "warning" | "danger";
  title: string;
  hint: string;
  rows: ScheduleRow[];
  columns: Column[];
  preview: number;
  onDownload?: () => void;
}

function RowGroup({ tone, title, hint, rows, columns, preview, onDownload }: GroupProps) {
  const [open, setOpen] = useState(false);
  const Icon = tone === "success" ? BadgeCheck : tone === "warning" ? TriangleAlert : CircleAlert;
  const rest = rows.length - preview;

  return (
    <section className={`imp-group imp-tone-${tone}`}>
      <header className="imp-group__head">
        <Icon size={20} aria-hidden="true" />
        <div className="me-auto">
          <h2 className="imp-subtitle mb-0">{title}</h2>
          <small>{hint}</small>
        </div>
        <span><strong className="fs-4">{rows.length}</strong> jadwal</span>
        {onDownload && rows.length > 0 && (
          <Button variant="custom" type="button" className="btn btn-sm imp-group__btn" onClick={onDownload}>
            <Download size={14} /> Unduh daftar error
          </Button>
        )}
      </header>

      <Table className="imp-table">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col">{c.label}</th>)}</tr>
        </thead>
        <tbody>
          {(open ? rows : rows.slice(0, preview)).map((r) => (
            <tr key={r.line}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label}>
                  {c.key === "className" ? <span className="imp-chip">{r.className}</span>
                    : c.key === "line" ? `Baris ${r.line}` : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>

      {rest > 0 && (
        <div className="p-2 px-3">
          <Button variant="custom" type="button" className="btn btn-sm imp-group__btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? "Sembunyikan" : `Tampilkan ${rest} lainnya`}
            <ChevronDown size={14} className={open ? "imp-flip" : ""} />
          </Button>
        </div>
      )}
    </section>
  );
}

export function ValidationSummary({ result, issuesOnly }: { result: ValidationResult; issuesOnly?: boolean }) {
  return (
    <>
      {!issuesOnly && (
        <RowGroup
          tone="success" title="Baris valid" hint="Siap diimport ke sistem" rows={result.valid} preview={2}
          columns={[...BASE, TIME, CLASS, col("subject", "Mata Pelajaran"), col("teacher", "Guru")]}
        />
      )}
      <RowGroup
        tone="warning" title="Baris dilewati" hint="Tidak akan diimport karena duplikat" rows={result.skipped}
        preview={1} columns={[...BASE, TIME, CLASS, col("reason", "Alasan")]}
      />
      <RowGroup
        tone="danger" title="Baris error" hint="Perlu diperbaiki di file Excel" rows={result.errors} preview={3}
        columns={[...BASE, CLASS, col("reason", "Alasan error")]}
        onDownload={() => downloadErrorList(result.errors)}
      />
    </>
  );
}
