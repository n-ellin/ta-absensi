import type { Role } from "@/core/dummy/session";
import { sampleNotifications } from "./fixtures";

// Slicing Epic 12. Only demo sessions use the Figma sample feed.
export async function listNotifications(userId: number, roles: Role[], demo: boolean) {
  if (!demo) return [];
  const readIds = new Set<string>(
    JSON.parse(localStorage.getItem("notifications:read:" + userId) ?? "[]"),
  );
  return sampleNotifications(roles).map(item => ({
    ...item,
    read: item.read || readIds.has(item.id),
  }));
}

export function markRead(userId: number, ids: string[]) {
  const key = "notifications:read:" + userId;
  const previous: string[] = JSON.parse(localStorage.getItem(key) ?? "[]");
  localStorage.setItem(key, JSON.stringify([...new Set([...previous, ...ids])]));
}
