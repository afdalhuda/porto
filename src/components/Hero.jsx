import { useRef } from "react";
import { PROFILE } from "../data/portfolio";
import Lanyard from "./Lanyard";

export default function Hero({ t, introReady }) {
  const heroRef = useRef(null);

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <div className="hero__ambient" aria-hidden="true">
        <span className="hero__blob hero__blob--1" />
        <span className="hero__blob hero__blob--2" />
        <span className="hero__blob hero__blob--3" />
        <span className="hero__blob hero__blob--4" />
      </div>
      <div className="hero__glow" aria-hidden="true" />

      <div className="hero__content">
        <h1 className="hero__title" data-reveal="" data-reveal-delay="1">
          <span>{t("hero.greeting")}</span>{" "}
          <span className="hero__name">
            {PROFILE.fullName.replace(/ /g, "\u00A0")}
            <span className="hero__name-dot">.</span>
          </span>
        </h1>

        <p className="hero__subtitle" data-reveal="" data-reveal-delay="2">
          {t("hero.subtitle")}
        </p>

        <div className="hero__actions" data-reveal="" data-reveal-delay="3">
          <a href="#projects" className="btn btn--primary">
            <span>{t("hero.cta1")}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12h14m-6-6 6 6-6 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
          <a href="#contact" className="btn btn--ghost">
            {t("hero.cta2")}
          </a>
        </div>
      </div>

      <Lanyard heroRef={heroRef} t={t} introReady={introReady} />

      <a href="#about" className="hero__scroll" aria-label="Scroll ke bawah">
        <span className="hero__scroll-mouse" aria-hidden="true">
          <span />
        </span>
        <span className="hero__scroll-text">{t("hero.scroll")}</span>
      </a>
    </section>
  );
}
