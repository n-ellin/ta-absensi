import { useRef, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { hero, heroBadges } from "../content";
import dashboard from "../dashboard.png";
import { Frame, Screen } from "./shared";
import { useAuthStore } from "@/core/store/authStore";

const words = hero.title.split(" ");

export function Hero() {
  const reduce = useReducedMotion();
  const hasActiveToken = useAuthStore(
    (s) => s.isAuthenticated && !!s.token && (!s.expiresAt || s.expiresAt > Date.now()),
  );
  const loginTarget = hasActiveToken ? "/dashboard" : "/login";
  const stageRef = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 18 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-6, 6]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), spring);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width - 0.5);
    py.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <section className="lp-hero">
      <div className="lp-hero-copy">
        <h1 aria-label={hero.title}>
          {words.map((word, i) => (
            <span className="lp-word" key={`${word}-${i}`} aria-hidden="true">
              <motion.span
                initial={{ y: "110%" }}
                animate={{ y: 0 }}
                transition={{
                  duration: 0.7,
                  delay: 0.05 * i,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {word}&nbsp;
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p
          className="lp-hero-desc"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          {hero.description}
        </motion.p>
        <motion.div
          className="lp-hero-cta"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.65 }}
        >
          <Link to={loginTarget} className="lp-btn lp-btn--light lp-btn--lg">
            {hero.primaryCta}
          </Link>
          <a href="#alur" className="lp-btn lp-btn--outline lp-btn--lg">
            {hero.secondaryCta}
          </a>
        </motion.div>
      </div>

      <motion.div
        ref={stageRef}
        className="lp-stage"
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}>
          <Frame>
            <Screen
              name="hero"
              alt="Pratinjau dashboard E-Absensi"
              fallbackSrc={dashboard}
              eager
            />
          </Frame>
        </motion.div>

        {heroBadges.map((label, i) => (
          <motion.span
            key={label}
            className={`lp-badge lp-badge--${i + 1}`}
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.6,
            }}
          >
            <i aria-hidden="true" />
            {label}
          </motion.span>
        ))}
      </motion.div>
    </section>
  );
}
