import { useRef, type ReactNode } from "react";
import "./Tooltip.css";

/** Sebab sebuah aksi nonaktif. Muncul saat ditunjuk, difokus, atau diketuk; tanpa `text` isinya tampil apa adanya. */
export function Tooltip({ text, children, className = "" }: { text?: string; children: ReactNode; className?: string }) {
  const tip = useRef<HTMLSpanElement>(null);
  if (!text) return <>{children}</>;

  // Geser secukupnya supaya tidak keluar dari tepi layar HP.
  const keepInside = () => {
    const el = tip.current;
    if (!el) return;
    el.style.setProperty("--shift", "0px");
    const { left, right } = el.getBoundingClientRect();
    const shift = left < 8 ? 8 - left : Math.min(0, document.documentElement.clientWidth - 8 - right);
    el.style.setProperty("--shift", `${shift}px`);
  };

  return (
    <span className={`ui-tooltip ${className}`.trim()} tabIndex={0} onPointerEnter={keepInside} onFocus={keepInside}>
      {children}
      <span ref={tip} role="tooltip" className="ui-tooltip__tip">{text}</span>
    </span>
  );
}
