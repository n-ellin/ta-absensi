import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { headings, steps } from "../content";
import { Reveal, SectionHeading } from "./shared";

export function Flow() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 65%"],
  });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });

  return (
    <section id="alur" className="lp-wrap lp-section lp-flow">
      <div className="lp-flow-head">
        <SectionHeading {...headings.flow} />
      </div>

      <div className="lp-flow-track" ref={trackRef}>
        <div className="lp-flow-line" aria-hidden="true">
          <motion.span className="lp-flow-fill" style={{ scaleY }} />
        </div>
        <ol>
          {steps.map((step, i) => (
            <li key={step.number} className="lp-flow-step">
              <Reveal delay={i * 0.05}>
                <span className="lp-flow-dot" aria-hidden="true">
                  {step.number}
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
