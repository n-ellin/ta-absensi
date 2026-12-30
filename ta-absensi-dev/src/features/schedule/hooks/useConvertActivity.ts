import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { convertActivitySchema, type ConvertActivityValues } from "../schemas/convertActivitySchema";
import { useModalAction } from "./useModalAction";

export function useConvertActivity(onConfirm: (name: string) => Promise<void>, onClose: () => void) {
  const { saving, error, run } = useModalAction(onClose, "Gagal mengubah jadwal menjadi kegiatan. Coba lagi.");
  const { register, handleSubmit, formState } = useForm<ConvertActivityValues>({
    resolver: zodResolver(convertActivitySchema),
    defaultValues: { name: "" },
  });

  return {
    saving,
    error,
    nameField: register("name"),
    nameError: formState.errors.name?.message,
    submit: handleSubmit(({ name }) => run(() => onConfirm(name))),
  };
}
