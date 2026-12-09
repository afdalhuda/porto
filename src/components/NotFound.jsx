import FormattedText from "./FormattedText";

export default function NotFound({ onGoHome, t }) {
  return (
    <section className="not-found">
      <div className="hero__ambient" aria-hidden="true">
        <span className="hero__blob hero__blob--1" />
        <span className="hero__blob hero__blob--2" />
      </div>

      <div className="not-found__card glass-card">
        <span className="section-header__label">{t("notFound.label")}</span>
        <h1 className="not-found__code">404</h1>
        <h2 className="not-found__title">
          <FormattedText text={t("notFound.title")} />
        </h2>
        <p className="not-found__desc">{t("notFound.desc")}</p>
        <a
          href="/"
          className="btn btn--primary"
          onClick={(e) => {
            if (onGoHome) {
              e.preventDefault();
              onGoHome();
            }
          }}
        >
          {t("notFound.home")}
        </a>
      </div>
    </section>
  );
}
