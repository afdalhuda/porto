import { useState } from "react";
import { PROJECTS } from "../data/portfolio";
import FormattedText from "./FormattedText";
import ProjectModal from "./ProjectModal";

export default function Projects({ t }) {
  const [selectedProject, setSelectedProject] = useState(null);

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
            const title = project.titleKey ? t(project.titleKey) : project.title;

            if (project.comingSoon) {
              return (
                <article
                  key={project.id}
                  className="project-card glass-card project-card--soon"
                  data-reveal=""
                  data-reveal-delay={String(project.delay)}
                >
                  <div className="project-card__media">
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
                  </div>
                  <div className="project-card__body">
                    <h3 className="project-card__title">{title}</h3>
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
            }

            return (
              <button
                key={project.id}
                type="button"
                className="project-card-trigger"
                onClick={() => setSelectedProject(project)}
              >
                <article
                  className="project-card glass-card"
                  data-reveal=""
                  data-reveal-delay={String(project.delay)}
                >
                  <div className="project-card__media">
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={project.imageAlt || title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="wasm-preview wasm-preview--card" aria-hidden="true">
                        <span className="wasm-preview__badge">Rust → Wasm</span>
                        <span className="wasm-preview__title">Verlet Physics</span>
                      </div>
                    )}
                  </div>

                  <div className="project-card__body">
                    <div className="project-card__head">
                      <h3 className="project-card__title">{title}</h3>
                      <span className="project-card__cta">
                        {t("projects.viewDetails")}
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M7 17 17 7M9 7h8v8"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    </div>
                    <p className="project-card__desc">{t(project.descKey)}</p>
                    <ul className="project-card__tags">
                      {(project.stack || []).map((tech) => (
                        <li key={tech} className="chip chip--sm">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </button>
            );
          })}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        t={t}
      />
    </section>
  );
}
