import { useEffect } from "react";
import { Checkbox } from "@/components/ui/Checkbox";
import { LockKeyhole } from "lucide-react";
import type { Role } from "@/core/dummy/session";
import { labels, toggle } from "../roles";
import { isAssignable, useRoles } from "../hooks/useRoles";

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
          {detail && !isAssignable(role) && <LockKeyhole size={12} />}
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
}: {
  value: Role[];
  onChange: (roles: Role[]) => void;
  self?: boolean;
}) {
  const { options, load } = useRoles();
  useEffect(() => void load(), [load]);
  return (
    <div className="ac-options">
      {options.map(({ role: r, label, description }) => (
        <label key={r} className="ui-dropdown__option">
          <Checkbox
            checked={value.includes(r)}
            disabled={self && r === "admin"}
            onChange={() => onChange(toggle(value, r))}
          />
          <span>
            {labels[r] ?? label ?? r}
            {description && <small className="d-block text-secondary">{description}</small>}
          </span>
        </label>
      ))}
    </div>
  );
}
