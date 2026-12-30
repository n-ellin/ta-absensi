import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal/Modal";
import { SEMESTER_TEXT } from "../data/migration";
import { usePromotionForm } from "../hooks/usePromotionForm";
import type { PromotionValues } from "../schemas/promotionSchema";
import type { Preview } from "../services/migrationService";
import { CooldownNotice } from "./CooldownNotice";

export function SemesterDialog({
  preview,
  onCancel,
  onSubmit,
}: {
  preview: Preview;
  onCancel: () => void;
  onSubmit: (values: PromotionValues) => void;
}) {
  const form = usePromotionForm(preview, null);
  const { parsed } = form;
  return (
    <Modal
      open
      variant="dialog"
      size={preview.cooldown_warning ? "lg" : "md"}
      title="Pindahkan ke Semester 2"
      onClose={onCancel}
      footer={
        <>
          <Button variant="custom" type="button" className="mg-btn mg-btn--outline" onClick={onCancel}>
            Batal
          </Button>
          <Button
            variant="custom"
            type="button"
            className="mg-btn mg-btn--danger"
            disabled={!parsed}
            onClick={() => parsed && onSubmit(parsed)}
          >
            Jalankan
          </Button>
        </>
      }
    >
      <CooldownNotice preview={preview} form={form} />
      <p className="mg-note__text mb-0">{SEMESTER_TEXT}</p>
    </Modal>
  );
}
