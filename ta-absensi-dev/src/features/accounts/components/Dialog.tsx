import { Button } from "@/components/ui/Button";
import type { ReactNode } from "react";
import { Modal } from "@/components/ui/Modal/Modal";

type Props = {
  title: string;
  icon: ReactNode;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
  drawer?: boolean;
  wide?: boolean;
};
export function Dialog({ title, icon, onClose, children, drawer, wide }: Props) {
  return (
    <Modal open variant={drawer ? "drawer" : "start"} size={wide ? "md" : "sm"} title={title} icon={icon} onClose={onClose}>
      {children(onClose)}
    </Modal>
  );
}

export function Initials({ name }: { name: string }) {
  return (
    <span className="ac-avatar">
      {name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")}
    </span>
  );
}

export function Actions({
  close,
  confirm,
  label,
  danger,
  disabled,
  saving,
}: {
  close: () => void;
  confirm?: () => void;
  label?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  saving?: boolean;
}) {
  return (
    <footer className="md-form-actions">
      <Button variant="custom" type="button" className="md-btn md-btn--outline" onClick={close} disabled={saving}>
        {confirm ? "Batal" : "Tutup"}
      </Button>
      {confirm && (
        <Button variant="custom"
          type="button"
          className={"md-btn " + (danger ? "ac-danger" : "md-btn--primary")}
          onClick={confirm}
          disabled={disabled}
          isLoading={saving}
        >
          {saving ? "Menyimpan..." : label}
        </Button>
      )}
    </footer>
  );
}
