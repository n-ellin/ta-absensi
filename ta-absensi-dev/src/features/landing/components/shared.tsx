import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getShot } from "../screens";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description?: string;
}) {
  return (
    <Reveal className="lp-heading">
      <p className="lp-kicker">{kicker}</p>
      <h2>{title}</h2>
      {description && <p className="lp-heading-desc">{description}</p>}
    </Reveal>
  );
}

type ScreenProps = {
  name: string;
  alt: string;
  fallbackSrc?: string;
  fallback?: ReactNode;
  eager?: boolean;
};

/** Screenshot UI asli. Kalau file belum ada: fallbackSrc, lalu fallback, lalu placeholder. */
export function Screen({
  name,
  alt,
  fallbackSrc,
  fallback,
  eager,
}: ScreenProps) {
  const src = getShot(name) ?? fallbackSrc;
  if (src) {
    return (
      <img
        className="lp-screen"
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
    );
  }
  if (fallback) return <>{fallback}</>;
  return (
    <div className="lp-screen lp-ph" role="img" aria-label={alt}>
      <i />
      <i />
      <i />
      <i />
      {import.meta.env.DEV && <span className="lp-ph-name">{name}.png</span>}
    </div>
  );
}

export function Frame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`lp-frame ${className}`}>
      <div className="lp-frame-bar" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {children}
    </div>
  );
}

/** Index yang berputar tiap `ms` milidetik. Berhenti kalau user minta reduced motion. */
export function useTicker(length: number, ms: number) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setIndex((prev) => (prev + 1) % length), ms);
    return () => clearInterval(id);
  }, [length, ms, reduce]);

  return index;
}
