import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { headings, roles } from "../content";
import { Frame, Reveal, Screen, SectionHeading } from "./shared";

export function Roles() {
  const [activeId, setActiveId] = useState<(typeof roles)[number]["id"]>(
    roles[0].id,
  );
  const role = roles.find((r) => r.id === activeId) ?? roles[0];

  return (
    <section id="peran" className="lp-wrap lp-section">
      <SectionHeading {...headings.roles} />

      <Reveal>
        <div className="lp-tabs" role="tablist" aria-label="Peran pengguna">
          {roles.map((r) => (
            <Button variant="custom"
              key={r.id}
              type="button"
              role="tab"
              id={`tab-${r.id}`}
              aria-selected={r.id === activeId}
              aria-controls="lp-role-panel"
              data-active={r.id === activeId}
              onClick={() => setActiveId(r.id)}
            >
              {r.id === activeId && (
                <motion.span layoutId="lp-tab-pill" className="lp-tab-pill" />
              )}
              <span>{r.name}</span>
            </Button>
          ))}
        </div>

        <div
          className="lp-role-panel"
          id="lp-role-panel"
          role="tabpanel"
          aria-labelledby={`tab-${role.id}`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={role.id}
              className="lp-role-inner"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.25 }}
            >
              <div className="lp-role-copy">
                <span className="lp-tag">{role.platform}</span>
                <h3>{role.name}</h3>
                <p>{role.summary}</p>
                <ul>
                  {role.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <Frame>
                <Screen
                  name={`dashboard-${role.id}`}
                  alt={`Dashboard ${role.name}`}
                />
              </Frame>
            </motion.div>
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
