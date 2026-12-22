import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useSessionRoles, type Role } from "@/core/dummy/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { currentClassId, useMaster, useMasterSync } from "@/features/master-data/data/store";
import type { CardKey, DashboardState, StaffRole } from "../types";

const order: Role[] = [
  "admin",
  "waka_kurikulum",
  "waka_kesiswaan",
  "wali_kelas",
  "guru_mapel",
  "siswa_inti",
  "siswa",
];
export const isStaff = (r: Role): r is StaffRole =>
  r === "admin" || r === "waka_kurikulum" || r === "waka_kesiswaan";
const zone = "Asia/Jakarta";

export function useDashboard() {
  const { user } = useAuth();
  const session = useSessionRoles();
  const roles = order.filter(
    (r) =>
      session.includes(r) && !(r === "siswa" && session.includes("siswa_inti")),
  );
  const year = useMaster((s) => s.tahun.find((t) => t.aktif));
  useMasterSync();
  const classId = useMaster(currentClassId);
  const group = useMaster((s) => s.kelas.find((k) => k.id === classId && k.aktif));
  const [params, setParams] = useSearchParams();
  const mode = params.get("state") ?? "";
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const hour = Number(
    now.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: zone,
    }),
  );
  const greeting =
    hour < 4 || hour >= 18
      ? "malam"
      : hour < 11
        ? "pagi"
        : hour < 15
          ? "siang"
          : "sore";
  const date = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: zone,
  });
  const needsClass = roles.some(
    (r) => r === "wali_kelas" || r.startsWith("siswa"),
  );
  const className =
    needsClass && mode !== "no-class" && mode !== "unassigned"
      ? group?.nama
      : undefined;
  const defaultError: CardKey = roles.includes("wali_kelas")
    ? "review"
    : roles.includes("guru_mapel")
      ? "teaching"
      : roles.includes("waka_kesiswaan") && !roles.includes("admin")
        ? "activities"
        : roles.some(isStaff)
          ? "teachers"
          : "schedule";
  const card: DashboardState = {
    mode,
    className,
    date,
    loading: mode === "loading",
    holiday: mode === "holiday",
    empty: mode === "empty",
    failed: (key) =>
      mode === "error" && (params.get("card") ?? defaultError) === key,
    retry: () => {
      const next = new URLSearchParams(params);
      next.delete("state");
      next.delete("card");
      setParams(next, { replace: true });
    },
  };
  return {
    roles,
    card,
    year,
    greeting,
    name: user?.name.trim().split(/\s+/)[0] || "Pengguna",
  };
}
