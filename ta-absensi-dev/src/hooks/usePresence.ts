import { useEffect, useState } from "react";

export function usePresence(open: boolean, delay = 180) {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<"entering" | "leaving">(
    open ? "entering" : "leaving",
  );

  useEffect(() => {
    if (open) {
      setMounted(true);
      setState("entering");
      return;
    }
    if (!mounted) return;
    setState("leaving");
    const timer = setTimeout(() => setMounted(false), delay);
    return () => clearTimeout(timer);
  }, [open, mounted, delay]);

  return { mounted, state };
}
