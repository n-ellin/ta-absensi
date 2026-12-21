import { Checkbox } from "@/components/ui/Checkbox";
import { LockKeyhole } from "lucide-react";
import type { Role } from "@/core/dummy/session";
import { labels, toggle } from "../roles";
import { staffRoles } from "../types";

export function RoleTags({
  roles,
  detail = false,
}: {
  roles: Role[];
  detail?: boolean;
}) {
  return (
    <div className="ac-tags">
      {roles.map((role) => (
        <span className={"md-tag-pill ac-" + role} key={role}>
          {detail && !staffRoles.includes(role) && <LockKeyhole size={12} />}
          {labels[role] ?? role}
        </span>
      ))}
    </div>
  );
}
export function RoleOptions({
  value,
  onChange,
  self = false,
  options = staffRoles,
}: {
  value: Role[];
  onChange: (roles: Role[]) => void;
  self?: boolean;
  options?: Role[];
}) {
  return (
    <div className="ac-options">
      {options.map((r) => (
        <label key={r} className="ui-dropdown__option">
          <Checkbox
            checked={value.includes(r)}
            disabled={self && r === "admin"}
            onChange={() => onChange(toggle(value, r))}
          />
          {labels[r]}
        </label>
      ))}
    </div>
  );
}
