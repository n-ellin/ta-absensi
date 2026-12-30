import { useCallback, useEffect, useState } from "react";
import { useSessionRoles } from "@/core/session";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useLogout } from "@/features/auth/hooks/useLogout";
import type { AuthStudentSummary } from "@/features/auth/interface/auth";
import { AuthServices } from "@/features/auth/services/authService";
import { currentClassId, useMaster, useMasterSync } from "@/features/master-data/data/store";
import { POSITIONS } from "@/features/master-data/services/masterDataService";

export interface ProfileRow { label: string; value: string }

const LOADING = "Memuat…";
const FAILED = "Gagal dimuat";

export function useProfilePage() {
  useMasterSync();
  const { user, token } = useAuth();
  const roles = useSessionRoles();
  const { handleLogout, handleLogoutAll, isLoggingOut } = useLogout();
  const [confirm, setConfirm] = useState<"this" | "all" | null>(null);

  const demo = !token || token.startsWith("dummy-token-");
  const isStudent = roles.includes("siswa") || roles.includes("siswa_inti");
  const [student, setStudent] = useState<AuthStudentSummary | null>(null);
  const [studentState, setStudentState] = useState<"loading" | "ready" | "failed">("loading");

  const kelas = useMaster((s) => s.kelas);
  const taughtIds = useMaster((s) => s.taughtIds);
  const failed = useMaster((s) => s.failed);
  const masterReady = useMaster((s) => !s.loading && s.loadedForToken !== null);
  const ownClassId = useMaster(currentClassId);
  const fetchAll = useMaster((s) => s.fetchAll);

  const loadStudent = useCallback(async () => {
    setStudentState("loading");
    try {
      const { data } = await AuthServices.me();
      setStudent(data?.student ?? null);
      setStudentState("ready");
    } catch {
      setStudentState("failed");
    }
  }, []);

  useEffect(() => {
    if (isStudent && !demo) void loadStudent();
  }, [isStudent, demo, loadStudent]);

  const className = (id: string, empty: string) => {
    if (!masterReady) return LOADING;
    if (failed.includes("kelas")) return FAILED;
    return kelas.find((k) => k.id === id)?.nama ?? empty;
  };

  const account: ProfileRow[] = [
    { label: "Email", value: user?.email ?? "-" },
    ...(user?.username ? [{ label: "Username", value: user.username }] : []),
    { label: "Status akun", value: user?.is_active === false ? "Nonaktif" : "Aktif" },
  ];

  const school: ProfileRow[] = [];
  if (isStudent) {
    const pending = demo || studentState === "ready" ? null : studentState === "loading" ? LOADING : FAILED;
    const classId = demo ? ownClassId : String(student?.class_id ?? "");
    school.push(
      { label: "NISN", value: pending ?? student?.nisn ?? user?.nisn ?? "-" },
      { label: "Kelas", value: pending ?? (classId ? className(classId, "-") : "Belum tergabung di kelas") },
    );
    if (student?.siswa_inti_position)
      school.push({ label: "Jabatan kelas", value: POSITIONS[student.siswa_inti_position] ?? student.siswa_inti_position });
  }
  if (roles.includes("wali_kelas"))
    school.push({ label: "Kelas perwalian", value: className(ownClassId, "Belum ditugaskan") });
  if (roles.includes("guru_mapel")) {
    const names = kelas.filter((k) => taughtIds.includes(k.id)).map((k) => k.nama).join(", ");
    school.push({
      label: "Mengajar minggu ini",
      value: !masterReady ? LOADING : failed.includes("taughtIds") || failed.includes("kelas") ? FAILED : names || "Tidak ada jadwal",
    });
  }

  return {
    user, roles, account, school, confirm, setConfirm, isLoggingOut,
    schoolFailed: school.some((row) => row.value === FAILED),
    retry: () => {
      if (isStudent && !demo) void loadStudent();
      void fetchAll(token);
    },
    logout: async () => {
      await (confirm === "all" ? handleLogoutAll() : handleLogout());
      setConfirm(null);
    },
  };
}
