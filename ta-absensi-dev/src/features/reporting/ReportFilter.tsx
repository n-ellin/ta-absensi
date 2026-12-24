import { Dropdown } from "@/components/ui/Dropdown";
import { Button } from "@/components/ui/Button";
import { useCallback } from "react";
import api from "@/core/api/api";
import { useData, useDemo } from "./shared";

const lists = {
  teachers: ["Rina Marlina", "Agus Setiawan"],
  classes: ["XI RPL 1", "XI RPL 2"],
  students: ["Andi Pratama", "Siti Aminah"],
  subjects: ["Pemrograman Web", "Basis Data"],
};
export function ReportFilter({
  list,
  label,
  value,
  change,
  classId,
  field = false,
}: {
  list: keyof typeof lists;
  label: string;
  value: string;
  change: (value: string) => void;
  classId?: string;
  /** Isian selebar wadah dengan label di atasnya, untuk lembar filter HP. */
  field?: boolean;
}) {
  const demo = useDemo();
  const load = useCallback(
    async (signal: AbortSignal) => {
      if (demo)
        return lists[list]
          .map((name, i) => ({ id: i + 1, name }))
          .filter((item) => !classId || String(item.id) === classId);
      const options: { id: number; name: string }[] = [];
      for (let page = 1; ; page++) {
        const response = await api.get("/" + list, {
          signal,
          params: { page, limit: 100, class_id: classId || undefined },
        });
        const result = response.data.data;
        for (const row of result.items)
          options.push({ id: row.id, name: row.user?.name || row.name });
        if (page >= result.meta.total_pages || !result.items.length)
          return options;
      }
    },
    [demo, list, classId],
  );
  const { data, error, retry } = useData(load);
  return (
    <div>
      <Dropdown
        {...(field ? { label } : { variant: "filter" as const, filterLabel: label })}
        value={value}
        onChange={change}
        options={[
          { value: "", label: field ? `Semua ${label.toLowerCase()}` : "Semua" },
          ...(data ?? []).map((row) => ({
            value: String(row.id),
            label: row.name,
          })),
        ]}
      />
      {error && (
        <Button variant="outline" onClick={retry}>
          Muat ulang {label.toLowerCase()}
        </Button>
      )}
    </div>
  );
}
