import { PROFILE, SOCIAL_LINKS } from "../data/portfolio";
import FormattedText from "./FormattedText";

function SocialIcon({ id }) {
  switch (id) {
    case "github":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85V21c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.98 3.5A2.5 2.5 0 1 1 5 8.5a2.5 2.5 0 0 1-.02-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75V21h-3.97V9.5Z" />
        </svg>
      );
  }
}

export default function Contact({ onCopy, onOpenCv, t }) {
  return (
    <section className="section" id="contact">
      <div className="container container--narrow">
        <div className="section-header" data-reveal="">
          <span className="section-header__label">{t("contact.label")}</span>
          <h2 className="section-header__title">
            <FormattedText text={t("contact.title")} />
          </h2>
          <p className="section-header__desc">{t("contact.desc")}</p>
        </div>

        <div className="contact__card glass-card" data-reveal="" data-reveal-delay="1">
          <div className="contact__buttons">
            <a
              href={PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary contact__email"
            >
              {t("contact.wa")}
            </a>

            <button
              type="button"
              className="btn btn--ghost contact__email"
              onClick={() => onCopy(PROFILE.whatsappNumber, "toast.waCopied")}
            >
              {t("contact.copyWa")}
            </button>

            {PROFILE.email ? (
              <button
                type="button"
                className="btn btn--ghost contact__email"
                onClick={() => onCopy(PROFILE.email, "toast.emailCopied")}
              >
                {t("contact.copyEmail")}
              </button>
            ) : null}

            <button
              type="button"
              className="btn btn--primary1 contact__email"
              onClick={onOpenCv}
            >
              {t("contact.previewCv")}
            </button>

            <a
              href={PROFILE.cvUrl}
              download="CV-M-Afdal-Huda.pdf"
              className="btn btn--primary1 contact__email"
            >
              {t("download.cv")}
            </a>
          </div>

          <div className="contact__socials">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                aria-label={item.label}
              >
                <SocialIcon id={item.id} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
