import { DatePicker } from "@/components/ui/DatePicker";
import { useEffect, useId, useState } from "react";
import api from "@/core/api/api";
import { useAuthStore } from "@/core/store/authStore";
import "./reporting.css";

export const useDemo = () =>
  useAuthStore((s) => s.token?.startsWith("dummy-token-") === true);
export function dateString(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function useData<T>(
  load: (signal: AbortSignal) => Promise<T>,
  enabled = true,
) {
  const [result, setResult] = useState<{
    load: typeof load;
    data?: T;
    error?: string;
  }>();
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setResult(undefined);
    load(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResult({ load, data });
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setResult({
            load,
            error: e.response?.data?.message || "Data gagal dimuat.",
          });
      });
    return () => controller.abort();
  }, [load, enabled, attempt]);
  return {
    ...(enabled && result?.load === load ? result : {}),
    retry: () => retry((n) => n + 1),
  };
}
export function Dates({
  start,
  end,
  change,
}: {
  start: string;
  end: string;
  change: (a: string, b: string) => void;
}) {
  const id = useId();
  return (
    <div className="report-period">
      <label htmlFor={id}>Periode</label>
      <DatePicker
        id={id}
        mode="range"
        value={{ start, end }}
        onChange={(range) => change(range.start, range.end)}
        placeholder="Pilih rentang tanggal"
        clearable
      />
    </div>
  );
}
export function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const DOWNLOADED = "File berhasil diunduh.";
export async function exportFile(
  path: string,
  params: object,
  method: "get" | "post" = "get",
  name = "Rekap.xlsx",
) {
  const response = await api.request<Blob>({
    url: path,
    method,
    responseType: "blob",
    ...(method === "get" ? { params } : { data: params }),
  });
  if (response.data.type.includes("json"))
    return JSON.parse(await response.data.text()).message as string;
  saveFile(response.data, name);
  return DOWNLOADED;
}
export function csv(rows: (string | number)[][], name: string) {
  const content = rows
    .map((row) =>
      row
        .map(
          (value) =>
            '"' +
            String(value)
              .replace(/^[=+@\-\t\r]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  saveFile(
    new Blob(["\ufeff", content], { type: "text/csv;charset=utf-8" }),
    name + ".csv",
  );
}
