import { Filter, X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button";
import "./FilterSheet.css";

export interface FilterSheetProps {
  title: string;
  description?: string;
  /** Dipanggil sebelum lembar terbuka, untuk menyamakan isian dengan filter yang aktif. */
  onOpen?: () => void;
  onReset: () => void;
  onApply: () => void;
  applyDisabled?: boolean;
  children: ReactNode;
}

/** Tombol "Filter" dan lembar dari bawah layar (HP). Filter baru berlaku saat "Terapkan". */
export function FilterSheet({ title, description, onOpen, onReset, onApply, applyDisabled = false, children }: FilterSheetProps) {
  const titleId = useId();
  // <dialog> bawaan peramban mengurus Escape, kurungan fokus, dan fokus kembali ke tombol.
  const sheet = useRef<HTMLDialogElement>(null);
  const close = () => sheet.current?.close();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-haspopup="dialog"
        onClick={() => {
          onOpen?.();
          sheet.current?.showModal();
        }}
      >
        <Filter size={18} aria-hidden="true" /> Filter
      </Button>
      {createPortal(
        <dialog
          ref={sheet}
          className="ui-filter-sheet"
          aria-labelledby={titleId}
          onClick={(event) => event.target === event.currentTarget && close()}
        >
          <div className="ui-filter-sheet__panel">
            <div className="ui-filter-sheet__handle" />
            <div className="ui-filter-sheet__head">
              <div>
                <h2 id={titleId}>{title}</h2>
                {description && <p>{description}</p>}
              </div>
              <Button variant="custom" type="button" className="ui-filter-sheet__close" aria-label="Tutup filter" onClick={close}>
                <X size={18} />
              </Button>
            </div>
            {children}
            <div className="ui-filter-sheet__actions">
              <Button type="button" variant="outline" onClick={() => { onReset(); close(); }}>Atur Ulang</Button>
              <Button type="button" disabled={applyDisabled} onClick={() => { onApply(); close(); }}>Terapkan</Button>
            </div>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
