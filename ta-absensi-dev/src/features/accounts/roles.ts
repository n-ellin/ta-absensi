import { ROLE_LABEL, type Role } from "@/core/dummy/session";

export const labels = { ...ROLE_LABEL, admin: "Admin / Staf Kurikulum" };
export function toggle(roles: Role[], role: Role) {
  return roles.includes(role)
    ? roles.filter((r) => r !== role)
    : [...roles, role];
}
