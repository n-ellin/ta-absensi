import { DatePicker } from "@/components/ui/DatePicker";
import { Dropdown } from "@/components/ui/Dropdown";
import { ReportFilter } from "../ReportFilter";
import type { useJournals } from "../hooks/useJournals";

const LISTS = [
  { key: "teacher", list: "teachers", label: "Guru" },
  { key: "class", list: "classes", label: "Kelas" },
  { key: "subject", list: "subjects", label: "Mapel" },
] as const;

const STATUS_OPTIONS = [
  { value: "", label: "Semua" },
  { value: "true", label: "Terisi" },
  { value: "false", label: "Belum terisi" },
];

export function JournalToolbar({ journals }: { journals: ReturnType<typeof useJournals> }) {
  const { teacher, range, filters, valid, setRange, setFilter } = journals;
  return (
    <div className="filters journal-filters">
      <label className="visually-hidden" htmlFor="jurnal-periode">Periode</label>
      <DatePicker id="jurnal-periode" mode="range" value={range} onChange={setRange} error={valid ? undefined : "Rentang tanggal tidak valid"} />
      {LISTS.filter(({ key }) => !teacher || key !== "teacher").map(({ key, list, label }) => (
        <ReportFilter key={key} list={list} label={label} value={filters[key]} change={(value) => setFilter(key, value)} />
      ))}
      <Dropdown variant="filter" filterLabel="Status" value={filters.status} options={STATUS_OPTIONS} onChange={(value) => setFilter("status", value)} />
    </div>
  );
}
