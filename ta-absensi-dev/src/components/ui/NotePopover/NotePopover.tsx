import { useId, useLayoutEffect, useRef, type RefObject } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import "./NotePopover.css";

export interface NotePopoverProps {
  /** Tombol pembuka: acuan posisi dan tujuan fokus saat ditutup. */
  anchorRef: RefObject<HTMLElement | null>;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
  saving?: boolean;
}

/** Isian singkat yang melayang di atas tombol pembukanya. Render hanya saat terbuka. */
export function NotePopover({ anchorRef, label, hint, value, onChange, onSave, onClose, saving = false }: NotePopoverProps) {
  const uid = useId();
  const panel = useRef<HTMLFormElement>(null);

  // Top layer peramban: panel tidak terpotong tabel yang bisa digeser.
  useLayoutEffect(() => {
    const el = panel.current;
    const anchor = anchorRef.current;
    if (!el || !anchor) return;
    function position() {
      if (!el || !anchor) return;
      const rect = anchor.getBoundingClientRect();
      const clamp = (value: number, max: number) => Math.max(8, Math.min(value, max - 8));
      // Jarak dari desain: panel menutupi barisnya, lewat 36px di kanan tombol.
      el.style.left = clamp(rect.right + 36 - el.offsetWidth, window.innerWidth - el.offsetWidth) + "px";
      el.style.top = clamp(rect.top + rect.height / 2 - 43, window.innerHeight - el.offsetHeight) + "px";
    }
    el.showPopover();
    position();
    el.querySelector("input")?.focus();
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
      if (el.contains(document.activeElement)) anchor.focus();
      if (el.matches(":popover-open")) el.hidePopover();
    };
  }, [anchorRef]);

  return (
    <form
      ref={panel}
      popover="auto"
      role="dialog"
      aria-label={label}
      className="ui-note-popover"
      onSubmit={(event) => {
        event.preventDefault();
        if (!saving) onSave();
      }}
      onToggle={(event) => {
        const el = event.currentTarget;
        if (el.matches(":popover-open")) return;
        // Selama menyimpan tetap terbuka supaya tulisan tidak hilang kalau gagal.
        if (saving) el.showPopover();
        else onClose();
      }}
    >
      <div className="ui-note-popover__head">
        <label htmlFor={`${uid}-input`} className="ui-field__label">{label}</label>
        {hint && <span id={`${uid}-hint`}>{hint}</span>}
      </div>
      <Input
        id={`${uid}-input`}
        containerClassName="mb-0"
        aria-describedby={hint ? `${uid}-hint` : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <div className="ui-note-popover__foot">
        <span>Enter simpan · Esc batal</span>
        <Button variant="custom" type="button" className="btn btn-sm" disabled={saving} onClick={onClose}>Batal</Button>
        <Button variant="custom" type="submit" className="btn btn-sm btn-dark" disabled={saving}>{saving ? "Menyimpan…" : "Simpan"}</Button>
      </div>
    </form>
  );
}
