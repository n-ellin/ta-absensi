import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { headings, problem } from "../content";
import { Reveal, SectionHeading } from "./shared";

type Mode = "before" | "after";
const modes: Mode[] = ["before", "after"];

export function Problem() {
  const [mode, setMode] = useState<Mode>("before");
  const data = problem[mode];

  return (
    <section className="lp-wrap lp-section" id="masalah">
      <SectionHeading {...headings.problem} />

      <Reveal>
        <div
          className="lp-toggle"
          role="tablist"
          aria-label="Bandingkan cara lama dan baru"
        >
          {modes.map((key) => (
            <Button variant="custom"
              key={key}
              type="button"
              role="tab"
              aria-selected={mode === key}
              data-active={mode === key}
              onClick={() => setMode(key)}
            >
              {mode === key && (
                <motion.span
                  layoutId="lp-toggle-pill"
                  className="lp-toggle-pill"
                />
              )}
              <span>{problem[key].label}</span>
            </Button>
          ))}
        </div>

        <div className="lp-problem" data-mode={mode} role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              className="lp-problem-grid"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {data.items.map((item) => (
                <div className="lp-problem-item" key={item.title}>
                  <b aria-hidden="true">{mode === "before" ? "×" : "✓"}</b>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
