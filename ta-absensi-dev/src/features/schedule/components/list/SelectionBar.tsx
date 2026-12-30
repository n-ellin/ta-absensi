import { Button } from "@/components/ui/Button";
export interface SelectionBarProps {
  count: number;
  dateCount: number;
  firstDateLabel?: string;
  canConvert: boolean;
  onClear: () => void;
  onConvert: () => void;
}

export function SelectionBar({
  count,
  dateCount,
  firstDateLabel,
  canConvert,
  onClear,
  onConvert,
}: SelectionBarProps) {
  const mixedDates = dateCount > 1;
  const message = mixedDates
    ? `${count} slot dipilih (${dateCount} tanggal berbeda) — Pilih slot jadwal pada tanggal yang sama untuk dijadikan satu kegiatan`
    : `${count} slot dipilih${firstDateLabel ? ` pada ${firstDateLabel}` : ""}`;

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#D9AB51] bg-[#FEF7E8] px-4 py-2.5"
      role="status"
    >
      <span className="text-xs font-medium text-[#946114]">{message}</span>
      <div className="flex items-center gap-2">
        <Button variant="custom"
          type="button"
          style={{ fontSize: "12px" }}
          className="h-8 rounded-lg border border-[#D1C7D1] bg-white px-3 text-xs font-medium text-[#282333] hover:bg-[#F9F5F5]"
          onClick={onClear}
        >
          Batal Pilih
        </Button>
        <Button variant="custom"
          type="button"
          style={{ fontSize: "12px" }}
          className={`h-8 rounded-lg border-0 px-3 text-xs font-medium ${
            canConvert && !mixedDates
              ? "bg-[#282333] text-white hover:bg-[#514857]"
              : "cursor-not-allowed bg-[#EAE7EB] text-[#807583]"
          }`}
          disabled={!canConvert || mixedDates}
          onClick={onConvert}
        >
          Ubah jadi Kegiatan
        </Button>
      </div>
    </div>
  );
}
