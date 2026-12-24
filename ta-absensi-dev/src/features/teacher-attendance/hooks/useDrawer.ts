import { useCallback, useEffect, useState } from "react";
import { usePresence } from "@/hooks/usePresence";

/** Panel samping: tutup dengan animasi, Esc ikut menutup. */
export function useDrawer(onClose: () => void) {
  const [visible, setVisible] = useState(true);
  const { state } = usePresence(visible);

  const dismiss = useCallback((then = onClose) => {
    setVisible(false);
    window.setTimeout(then, 180);
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [dismiss]);

  return { cls: state === "entering" ? "is-entering" : "is-leaving", dismiss };
}
