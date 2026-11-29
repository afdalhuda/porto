import { SKILLS } from "../data/portfolio";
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

export default function Skills({ t }) {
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
      </div>
    </section>
  );
}
