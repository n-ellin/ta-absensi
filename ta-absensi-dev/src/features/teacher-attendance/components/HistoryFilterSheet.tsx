import { DatePicker } from "@/components/ui/DatePicker";
import { FilterChips, FilterSheet } from "@/components/ui/FilterSheet";
import { HISTORY_STATUSES } from "../data/options";
import type { useHistoryPage } from "../hooks/useHistoryPage";

export function HistoryFilterSheet({ sheet }: { sheet: ReturnType<typeof useHistoryPage>["sheet"] }) {
  return (
    <FilterSheet title="Filter riwayat" description="Pilih rentang tanggal dan status" onOpen={sheet.open} onReset={sheet.reset} onApply={sheet.apply}>
      <div className="ui-field">
        <label className="ui-field__label" htmlFor="riwayat-rentang">Rentang tanggal</label>
        <DatePicker id="riwayat-rentang" mode="range" value={sheet.draft.period} onChange={sheet.setPeriod} />
      </div>
      <FilterChips label="Status" value={sheet.draft.status} options={HISTORY_STATUSES} onChange={sheet.setStatus} />
    </FilterSheet>
  );
}
