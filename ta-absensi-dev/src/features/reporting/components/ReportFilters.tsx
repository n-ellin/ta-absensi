import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { PERIODS, type Report } from "../hooks/useReport";
import { ReportFilter } from "../ReportFilter";

const FILTERS = {
  teacher_id: { list: "teachers", label: "Guru" },
  class_id: { list: "classes", label: "Kelas" },
  student_id: { list: "students", label: "Siswa" },
  subject_id: { list: "subjects", label: "Mapel" },
} as const;
const DATES = [
  { key: "start", label: "Tanggal mulai" },
  { key: "end", label: "Tanggal selesai" },
] as const;

export function ReportFilters({ report }: { report: Report }) {
  const { scope, fields, filters, period, preset, periodError } = report;
  return (
    <div className="filters report-filters">
      {scope !== "all" && (
        <div className="report-presets" role="group" aria-label="Pilihan periode">
          {PERIODS.map((label, index) => (
            <Button key={label} type="button" variant={preset === index ? "primary" : "outline"} className="rounded-pill" aria-pressed={preset === index} onClick={() => report.setPreset(index)}>
              {label}
            </Button>
          ))}
        </div>
      )}
      <div className="report-fields">
        {DATES.map(({ key, label }) => (
          <div key={key} className="ui-field">
            <label className="ui-field__label" htmlFor={`rekap-${key}`}>{label}</label>
            <DatePicker id={`rekap-${key}`} value={period[key]} placeholder="Pilih tanggal" error={periodError} onChange={(date) => report.setPeriod({ [key]: date })} />
          </div>
        ))}
        {scope === "all" && fields.map((key) => (
          <ReportFilter
            key={key}
            field
            {...FILTERS[key]}
            value={filters[key]}
            change={(value) => report.setFilter(key, value)}
            classId={key === "student_id" ? filters.class_id : undefined}
          />
        ))}
      </div>
      {periodError && <p className="report-period-error" role="alert"><AlertTriangle size={14} aria-hidden="true" /> {periodError}</p>}
    </div>
  );
}
