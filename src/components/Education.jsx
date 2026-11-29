import { EDUCATION } from "../data/portfolio";
import FormattedText from "./FormattedText";

export default function Education({ t }) {
  return (
    <section className="section" id="education">
      <div className="container container--narrow">
        <div className="section-header" data-reveal="">
          <span className="section-header__label">{t("edu.label")}</span>
          <h2 className="section-header__title">
            <FormattedText text={t("edu.title")} />
          </h2>
        </div>

        <ol className="timeline">
          {EDUCATION.map((item) => (
            <li
              key={item.id}
              className="timeline__item"
              data-reveal=""
              data-reveal-delay={String(item.delay)}
            >
              <div className="timeline__node" aria-hidden="true" />
              <div className="timeline__card glass-card">
                <span className="timeline__period">{t(item.periodKey)}</span>
                <h3 className="timeline__title">{t(item.titleKey)}</h3>
                <p className="timeline__desc">{t(item.descKey)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
