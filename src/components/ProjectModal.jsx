import { useEffect } from "react";
import { createPortal } from "react-dom";

export default function ProjectModal({ project, onClose, t }) {
  useEffect(() => {
    if (!project) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const title = project.titleKey ? t(project.titleKey) : project.title;

  return createPortal(
    (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="projectModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal glass-card">
        <div className="modal__header">
          <div>
            <span className="modal__eyebrow">{t("projects.label")}</span>
            <h3 className="modal__title" id="projectModalTitle">
              {title}
            </h3>
          </div>
          <button
            type="button"
            className="modal__close"
            onClick={onClose}
            aria-label={t("projects.close")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="modal__media">
          {project.image ? (
            <img src={project.image} alt={project.imageAlt || title} />
          ) : (
            <div className="wasm-preview" aria-hidden="true">
              <div className="wasm-preview__badge">Rust → wasm32</div>
              <div className="wasm-preview__title">Verlet Rope + Canvas + GPU</div>
              <div className="wasm-preview__meta">13 KB .wasm · 120 Hz step · 0 alloc</div>
            </div>
          )}
        </div>

        <p className="modal__desc">
          {project.fullDescKey ? t(project.fullDescKey) : t(project.descKey)}
        </p>

        {project.highlightKeys && project.highlightKeys.length > 0 && (
          <div className="modal__section">
            <h4 className="modal__section-title">{t("projects.highlights")}</h4>
            <ul className="modal__list">
              {project.highlightKeys.map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
          </div>
        )}

        {project.stack && project.stack.length > 0 && (
          <div className="modal__section">
            <h4 className="modal__section-title">{t("projects.stack")}</h4>
            <ul className="project-card__tags">
              {project.stack.map((tech) => (
                <li key={tech} className="chip chip--sm">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="modal__actions">
          {project.href && (
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
            >
              <span>{t("projects.visitSite")}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M7 17 17 7M9 7h8v8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost"
            >
              <span>{t("projects.sourceCode")}</span>
            </a>
          )}
        </div>
      </div>
    </div>
    ),
    document.body
  );
}
