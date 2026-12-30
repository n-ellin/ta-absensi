import { DatePicker } from "@/components/ui/DatePicker";
import { FilterChips, FilterSheet } from "@/components/ui/FilterSheet";
import type { useJournals } from "../hooks/useJournals";
import { ReportFilter } from "../ReportFilter";
import { STATUS_OPTIONS } from "../utils/journal";

/** Filter riwayat jurnal guru di HP. */
export function JournalFilterSheet({ sheet }: { sheet: ReturnType<typeof useJournals>["sheet"] }) {
  const { range, filters } = sheet.draft;
  return (
    <FilterSheet
      title="Filter riwayat"
      description="Pilih rentang, kelas, mata pelajaran, dan status"
      onOpen={sheet.open}
      onReset={sheet.reset}
      onApply={sheet.apply}
      applyDisabled={!sheet.valid}
    >
      <div className="ui-field">
        <label className="ui-field__label" htmlFor="jurnal-rentang">Rentang tanggal</label>
        <DatePicker id="jurnal-rentang" mode="range" value={range} onChange={sheet.setRange} error={sheet.valid ? undefined : "Rentang tanggal tidak valid"} />
      </div>
      <ReportFilter field list="classes" label="Kelas" value={filters.class} change={(value) => sheet.setFilter("class", value)} />
      <ReportFilter field list="subjects" label="Mata pelajaran" value={filters.subject} change={(value) => sheet.setFilter("subject", value)} />
      <FilterChips label="Status" value={filters.status} options={STATUS_OPTIONS} onChange={(value) => sheet.setFilter("status", value)} />
    </FilterSheet>
  );
}
