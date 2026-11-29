import { ABOUT_CHIPS } from "../data/portfolio";
import FormattedText from "./FormattedText";

export default function About({ t }) {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="section-header" data-reveal="">
          <span className="section-header__label">{t("about.label")}</span>
          <h2 className="section-header__title">
            <FormattedText text={t("about.title")} />
          </h2>
        </div>

        <div className="about__card glass-card" data-reveal="" data-reveal-delay="1">
          <p className="about__lead">
            <FormattedText text={t("about.lead")} />
          </p>
          <p className="about__text">
            <FormattedText text={t("about.text")} />
          </p>

          <ul className="about__chips">
            {ABOUT_CHIPS.map((key) => (
              <li key={key} className="chip">
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
