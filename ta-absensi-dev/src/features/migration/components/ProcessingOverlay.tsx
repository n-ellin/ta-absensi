import { createPortal } from "react-dom";
import type { Blocker } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";

const focusOnMount = (node: HTMLDivElement | null) => node?.focus();

export function ProcessingOverlay({ blocker }: { blocker: Blocker }) {
  return createPortal(
    <>
      <div className="mg-backdrop">
        <div
          className="mg-processing"
          role="alertdialog"
          aria-live="assertive"
          aria-modal="true"
          aria-label="Migrasi sedang diproses"
          tabIndex={-1}
          ref={focusOnMount}
        >
          <span className="spinner-border mg-processing__spinner" aria-hidden="true" />
          <p>Sedang memproses migrasi, mohon tidak menutup halaman ini...</p>
        </div>
      </div>
      <Modal
        open={blocker.state === "blocked"}
        variant="dialog"
        title="Migrasi sedang diproses"
        onClose={() => blocker.reset?.()}
        footer={
          <>
            <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={() => blocker.proceed?.()}>
              Tinggalkan halaman
            </Button>
            <Button variant="custom" type="button" className="mg-btn mg-btn--primary" onClick={() => blocker.reset?.()}>
              Tetap menunggu
            </Button>
          </>
        }
      >
        <p className="mg-note__text mb-0">
          Meninggalkan halaman tidak membatalkan proses di server, mohon tunggu hingga selesai.
        </p>
      </Modal>
    </>,
    document.body,
  );
}
