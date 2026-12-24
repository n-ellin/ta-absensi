import { AlertTriangle } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Checkbox } from "@/components/ui/Checkbox";
import type { usePromotionForm } from "../hooks/usePromotionForm";
import type { Preview } from "../services/migrationService";
import { cooldownText } from "../utils";

export function CooldownNotice({ preview, form }: { preview: Preview; form: ReturnType<typeof usePromotionForm> }) {
  if (!preview.cooldown_warning) return null;
  return (
    <div className="mg-cooldown">
      <Alert variant="warning" icon={<AlertTriangle size={20} />}>
        <strong className="mg-note__title">{cooldownText(preview)}</strong>
        <span className="mg-note__text">
          Pastikan Anda tidak menjalankan transisi Semester 1 ke 2 lalu langsung Kenaikan Kelas secara tidak sengaja.
        </span>
      </Alert>
      <Checkbox
        wrapperClassName="mb-0"
        label="Saya memahami risikonya dan tetap ingin melanjutkan migrasi"
        checked={form.values.acked}
        onChange={(e) => form.setAcked(e.target.checked)}
        error={form.errorOf("acked")}
      />
    </div>
  );
}
