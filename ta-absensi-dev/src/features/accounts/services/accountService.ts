import api from "@/core/api/api";
import type { Role } from "@/core/dummy/session";
import type { Account } from "../types";

type ApiEnvelope<T> = {
  success: boolean;
  code: string;
  message: string;
  data: T;
};

type UserApiItem = {
  id: number | string;
  name: string;
  email: string;
  roles?: (string | { label?: string; name?: string; code?: string })[];
  label?: string | string[];
  is_active?: boolean;
  active?: boolean;
  is_archived?: boolean;
  archived?: boolean;
  inactive_reason?: string;
  deactivation_reason?: string;
  deactivated_at?: string;
  archived_at?: string | null;
  created_at?: string;
  updated_at?: string;
  nisn?: string;
  has_history?: boolean;
  scheduled_count?: number;
};

type UserListData = {
  items: UserApiItem[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};

function extractRoles(u: UserApiItem): Role[] {
  if (Array.isArray(u.roles) && u.roles.length > 0) {
    return u.roles
      .map((r) => (typeof r === "string" ? r : r.name ?? r.code ?? r.label ?? ""))
      .filter(Boolean) as Role[];
  }
  if (Array.isArray(u.label)) return u.label.filter(Boolean) as Role[];
  if (typeof u.label === "string" && u.label) return [u.label as Role];
  return [];
}

const longDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString("id-ID", { dateStyle: "long" }) : undefined;

function mapUser(u: UserApiItem): Account {
  return {
    id: String(u.id),
    name: u.name,
    email: u.email,
    roles: extractRoles(u),
    active: u.is_active ?? u.active ?? true,
    archived: u.is_archived ?? u.archived ?? false,
    reason: u.deactivation_reason ?? u.inactive_reason,
    since: longDate(u.deactivated_at),
    archivedAt: longDate(u.archived_at),
    nisn: u.nisn,
    history: u.has_history,
    scheduled: u.scheduled_count,
    updatedAt: u.updated_at,
  };
}

export const accountService = {
  async list(params?: {
    page?: number;
    limit?: number;
    q?: string;
    role?: string[];
    status?: string;
    include_archived?: boolean;
  }): Promise<{ items: Account[]; meta?: UserListData["meta"] }> {
    const res = await api.get<ApiEnvelope<UserListData | UserApiItem[]>>(
      "/users",
      {
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 10,
          q: params?.q || undefined,
          role: params?.role?.length ? params.role : undefined,
          status: params?.status || undefined,
          include_archived: params?.include_archived ? true : undefined,
        },
      },
    );
    const data = res.data.data;
    const items = Array.isArray(data) ? data : (data?.items ?? []);
    const meta = Array.isArray(data) ? undefined : data?.meta;
    return { items: items.map(mapUser), meta };
  },

  /** Peran yang boleh diberikan Admin; siswa dan wali kelas diatur di tempat lain. */
  async listAssignableRoles(): Promise<{ role: Role; label: string; description?: string }[]> {
    const res = await api.get<
      ApiEnvelope<{ roles: { name: Role; label: string; assignable: boolean; description?: string }[] }>
    >("/roles");
    return res.data.data.roles
      .filter((r) => r.assignable)
      .map((r) => ({ role: r.name, label: r.label, description: r.description }));
  },

  async getById(id: string): Promise<Account> {
    const res = await api.get<ApiEnvelope<UserApiItem>>(`/users/${id}`);
    return mapUser(res.data.data);
  },

  async create(payload: {
    name: string;
    email: string;
    roles: Role[];
  }): Promise<Account> {
    const res = await api.post<ApiEnvelope<UserApiItem>>("/users", payload);
    return mapUser(res.data.data);
  },

  async update(
    id: string,
    payload: { name?: string; email?: string; updated_at?: string },
  ): Promise<Account> {
    // Versi wajib ikut terkirim; kalau kosong, ambil dulu dari server
    // supaya penolakan data berubah (STALE_DATA) tetap bekerja.
    const updated_at =
      payload.updated_at ?? (await accountService.getById(id)).updatedAt;
    const res = await api.patch<ApiEnvelope<UserApiItem>>(`/users/${id}`, {
      ...payload,
      updated_at,
    });
    return mapUser(res.data.data);
  },

  async updateStatus(
    id: string,
    payload: {
      is_active: boolean;
      inactive_reason?: string;
      deactivation_reason?: string;
    },
  ): Promise<Account> {
    const res = await api.patch<ApiEnvelope<UserApiItem>>(
      `/users/${id}/status`,
      payload,
    );
    return mapUser(res.data.data);
  },

  async updateRoles(id: string, roles: Role[]): Promise<Account> {
    const res = await api.put<ApiEnvelope<UserApiItem>>(`/users/${id}/roles`, {
      roles,
    });
    return mapUser(res.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
