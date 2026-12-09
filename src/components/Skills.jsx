import { SKILLS, TECH_STACK } from "../data/portfolio";
import FormattedText from "./FormattedText";

function SkillIcon({ name }) {
  switch (name) {
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13 4l-2 16" />
        </svg>
      );
    case "cpu":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" />
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <rect x="10" y="10" width="4" height="4" rx="1" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.9 5.7 3.9 9S14.5 18.4 12 21c-2.5-2.6-3.9-5.7-3.9-9S9.5 5.6 12 3Z" />
        </svg>
      );
    case "bulb":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3a6 6 0 0 1 3.6 10.8c-.6.5-.6 1.2-.6 2.2h-6c0-1-.1-1.7-.7-2.2A6 6 0 0 1 12 3ZM9.5 19h5M10.5 22h3" />
        </svg>
      );
    case "cog":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z" />
        </svg>
      );
  }
}

function TechIcon({ id }) {
  switch (id) {
    case "react":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
        </svg>
      );
    case "vite":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M21 5 12 20 3 5l9 2 9-2Z" />
          <path d="M13 3 9 12h4l-1 6 5-8h-4l0-7Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "rust":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <circle cx="12" cy="12" r="6.5" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" strokeLinecap="round" />
          <path d="M9.5 15V9h3.4a1.9 1.9 0 0 1 0 3.8H9.5M12.7 12.8 14.8 15" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "wasm":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M4 5h5a3 3 0 0 0 6 0h5v14H4V5Z" />
          <path d="m7.5 11.5 1.3 4 1.2-3 1.2 3 1.3-4M14 15.5l1.5-4 1.5 4M14.5 14.3h2" strokeLinecap="round" />
        </svg>
      );
    case "javascript":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M10.5 11v4a1.5 1.5 0 0 1-3 0M16.5 12.2a1.6 1.6 0 0 0-3 0c0 1.4 3.2 1 3.2 2.6a1.7 1.7 0 0 1-3.3.3" strokeLinecap="round" />
        </svg>
      );
    case "html":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" />
          <path d="M16 8H8.5l.4 3.5h6.7l-.5 4.2L12 16.8l-3.1-1.1-.2-1.7" strokeLinecap="round" />
        </svg>
      );
    case "css":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
          <path d="M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Z" />
          <path d="M8 8h8l-.4 3.5H9.5m6 0-.4 4.2L12 16.8l-3.1-1.1-.2-1.7" strokeLinecap="round" />
        </svg>
      );
    case "git":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="7" cy="6" r="2.2" />
          <circle cx="7" cy="18" r="2.2" />
          <circle cx="17" cy="10" r="2.2" />
          <path d="M7 8.2v7.6M9.2 6h3.3a3.5 3.5 0 0 1 3.5 3.5v-.5" />
        </svg>
      );
    case "linux":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="m7.5 9.5 3 2.5-3 2.5M12.5 14.5h4" />
        </svg>
      );
  }
}

export default function Skills({ t }) {
  const marqueeItems = [...TECH_STACK, ...TECH_STACK];

  return (
    <section className="section" id="skills">
      <div className="container">
        <div className="section-header" data-reveal="">
          <span className="section-header__label">{t("skills.label")}</span>
          <h2 className="section-header__title">
            <FormattedText text={t("skills.title")} />
          </h2>
          <p className="section-header__desc">{t("skills.desc")}</p>
        </div>

        <div className="skills__grid">
          {SKILLS.map((skill) => (
            <article
              key={skill.id}
              className="skill-card glass-card"
              data-reveal=""
              data-reveal-delay={String(skill.delay)}
            >
              <div className="skill-card__icon" aria-hidden="true">
                <SkillIcon name={skill.icon} />
              </div>
              <h3 className="skill-card__title">{t(skill.titleKey)}</h3>
              <p className="skill-card__desc">{t(skill.descKey)}</p>
            </article>
          ))}
        </div>

        <div className="tech-stack" data-reveal="" data-reveal-delay="2">
          <p className="tech-stack__label">{t("skills.stackTitle")}</p>
          <div className="tech-marquee">
            <ul className="tech-marquee__track">
              {marqueeItems.map((tech, index) => (
                <li
                  key={`${tech.id}-${index}`}
                  className="tech-pill"
                  aria-hidden={index >= TECH_STACK.length ? "true" : undefined}
                >
                  <span className="tech-pill__icon" aria-hidden="true">
                    <TechIcon id={tech.id} />
                  </span>
                  <span>{tech.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
