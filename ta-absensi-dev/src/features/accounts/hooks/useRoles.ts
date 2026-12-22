import { create } from "zustand";
import type { Role } from "@/core/dummy/session";
import { useAuthStore } from "@/core/store/authStore";
import { accountService } from "../services/accountService";
import { staffRoles } from "../types";

type RoleStore = {
  options: { role: Role; label?: string; description?: string }[];
  loadedForToken: string | null;
  load: () => Promise<void>;
};

/** Peran yang bisa diberikan, dari GET /roles. Daftar bawaan dipakai di mode demo atau saat gagal dimuat. */
export const useRoles = create<RoleStore>((set, get) => ({
  options: staffRoles.map((role) => ({ role })),
  loadedForToken: null,
  load: async () => {
    const { token } = useAuthStore.getState();
    if (!token || token.startsWith("dummy-token-") || get().loadedForToken === token) return;
    try {
      set({ options: await accountService.listAssignableRoles(), loadedForToken: token });
    } catch {
      // Daftar bawaan tetap tampil; server tetap menolak peran yang tidak sah.
    }
  },
}));

export const isAssignable = (role: Role) =>
  useRoles.getState().options.some((o) => o.role === role);
