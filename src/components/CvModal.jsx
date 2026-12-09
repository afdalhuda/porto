import { useEffect } from "react";
import { PROFILE } from "../data/portfolio";

export default function CvModal({ isOpen, onClose, t }) {
  useEffect(() => {
    if (!isOpen) return undefined;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cvModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal--wide glass-card">
        <div className="modal__header">
          <div>
            <span className="modal__eyebrow">PDF</span>
            <h3 className="modal__title" id="cvModalTitle">
              {t("cv.title")}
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

        <div className="cv-frame">
          <iframe
            src={PROFILE.cvUrl}
            title={t("cv.title")}
            className="cv-frame__embed"
          />
        </div>

        <div className="modal__actions">
          <a
            href={PROFILE.cvUrl}
            download="CV-M-Afdal-Huda.pdf"
            className="btn btn--primary"
          >
            {t("download.cv")}
          </a>
          <a
            href={PROFILE.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost"
          >
            {t("cv.openTab")}
          </a>
        </div>
      </div>
    </div>
  );
}
