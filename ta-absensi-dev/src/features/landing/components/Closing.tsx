import { Link } from "react-router-dom";
import {
  columns,
  copyright,
  footerCopy,
  headings,
  note,
  platforms,
} from "../content";
import footerLogo from "../footer.png";
import { Reveal, SectionHeading } from "./shared";
import { useAuthStore } from "@/core/store/authStore";

const downloads: readonly (string | undefined)[] = [
  undefined,
  import.meta.env.VITE_DESKTOP_DOWNLOAD_URL,
  import.meta.env.VITE_MOBILE_DOWNLOAD_URL,
];

function PlatformLink({ index, text }: { index: number; text: string }) {
  const hasActiveToken = useAuthStore(
    (s) => s.isAuthenticated && !!s.token && (!s.expiresAt || s.expiresAt > Date.now()),
  );
  if (index === 0) {
    return (
      <Link to={hasActiveToken ? "/dashboard" : "/login"} className="lp-btn lp-btn--light">
        {text}
      </Link>
    );
  }
  const url = downloads[index];
  return url ? (
    <a href={url} download className="lp-btn lp-btn--light">
      {text}
    </a>
  ) : (
    <span className="lp-btn lp-btn--soon" aria-disabled="true">
      {text} (Segera Hadir)
    </span>
  );
}

export function Download() {
  return (
    <section id="unduh" className="lp-wrap lp-section">
      <div className="lp-cta">
        <SectionHeading {...headings.download} />
        <div className="lp-platform-grid">
          {platforms.map((item, index) => (
            <Reveal
              key={item.title}
              delay={index * 0.08}
              className="lp-platform"
            >
              <span className="lp-platform-label">{item.label}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <PlatformLink index={index} text={item.action} />
            </Reveal>
          ))}
        </div>
        <p className="lp-note">{note}</p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-columns">
          <div>
            <a href="#awal" className="lp-brand lp-brand--footer">
              <img src={footerLogo} alt="" width="34" height="34" />
              E-Absensi SMK
            </a>
            <p>{footerCopy}</p>
          </div>
          {columns.map((column) => (
            <div key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    {"to" in link ? (
                      <Link to={link.to}>{link.label}</Link>
                    ) : (
                      <a href={link.href}>{link.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="lp-bottom">
          {copyright.map((text) => (
            <span key={text}>{text}</span>
          ))}
        </div>
      </div>
    </footer>
  );
}
