import { PROJECTS } from "../data/portfolio";
import FormattedText from "./FormattedText";

export default function Projects({ t }) {
  return (
    <section className="section" id="projects">
      <div className="container">
        <div className="section-header" data-reveal="">
          <span className="section-header__label">{t("projects.label")}</span>
          <h2 className="section-header__title">
            <FormattedText text={t("projects.title")} />
          </h2>
        </div>

        <div className="projects__grid">
          {PROJECTS.map((project) => {
            const card = (
              <article
                key={project.id}
                className={`project-card glass-card${
                  project.comingSoon ? " project-card--soon" : ""
                }`}
                data-reveal=""
                data-reveal-delay={String(project.delay)}
              >
                <div className="project-card__media">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.imageAlt || project.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="project-card__media-placeholder" aria-hidden="true">
                      <svg
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </div>
                  )}
                </div>

                <div className="project-card__body">
                  <h3 className="project-card__title">
                    {project.titleKey ? t(project.titleKey) : project.title}
                  </h3>
                  <p className="project-card__desc">{t(project.descKey)}</p>
                  <ul className="project-card__tags">
                    {project.tagKeys.map((tagKey) => (
                      <li key={tagKey} className="chip chip--sm">
                        {t(tagKey)}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );

            if (project.href) {
              return (
                <a
                  key={project.id}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-card-link"
                >
                  {card}
                </a>
              );
            }

            return card;
          })}
        </div>
      </div>
    </section>
  );
}
