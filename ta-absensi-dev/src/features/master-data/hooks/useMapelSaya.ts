import { useState } from "react";
import { useAuthStore } from "@/core/store/authStore";
import { norm, useSim } from "../components/common";
import { GURU_MAPEL_SAYA } from "@/core/dummyData";
import { useMaster } from "../data/store";

const SCHOOL_WIDE = ["admin", "waka_kurikulum", "waka_kesiswaan"];

/** Mata pelajaran yang diampu guru yang sedang masuk. */
export function useMapelSaya() {
  const token = useAuthStore((s) => s.token);
  const demo = !token || token.startsWith("dummy-token-");
  const user = useAuthStore((s) => s.user);
  const { mapel, guru } = useMaster();
  const [sim] = useSim("mapel");
  const [q, setQ] = useState("");

  // GET /subjects sudah disaring per guru, kecuali untuk guru yang merangkap peran tingkat sekolah.
  const own = demo
    ? GURU_MAPEL_SAYA
    : user?.roles?.some((r) => SCHOOL_WIDE.includes(r))
      ? guru.find((g) => g.userId === String(user.id))?.mapelIds ?? []
      : undefined;
  const rows = mapel.filter(
    (m) =>
      (!own || own.includes(m.id)) &&
      (!q || norm(m.nama).includes(norm(q)) || norm(m.kode).includes(norm(q))),
  );
  return { sim, q, setQ, rows };
}
