import { useEffect, useRef, useState } from "react";
import { NAV_LINKS, PROFILE } from "../data/portfolio";

export default function Navbar({
  activeId,
  lang,
  onToggleLang,
  onToggleTheme,
  onOpenPalette,
  onBrandClick,
  t,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 40);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  return (
    <header
      ref={navRef}
      className={`navbar${scrolled ? " is-scrolled" : ""}`}
      id="navbar"
    >
      <nav className="navbar__inner" aria-label="Navigasi utama">
        <a
          href="#hero"
          className="navbar__brand"
          onClick={(e) => {
            if (onBrandClick) {
              e.preventDefault();
              onBrandClick();
            }
          }}
        >
          <span className="navbar__dot" aria-hidden="true" />
          {PROFILE.brand}
          <span className="navbar__brand-accent" />
        </a>

        <ul
          className={`navbar__links${menuOpen ? " is-open" : ""}`}
          id="navLinks"
        >
          {NAV_LINKS.map((item) => (
            <li key={item.id}>
              <a
                href={`/${item.href}`}
                className={`navbar__link${activeId === item.id ? " is-active" : ""}`}
                onClick={(e) => {
                  setMenuOpen(false);
                  if (onBrandClick) {
                    e.preventDefault();
                    onBrandClick(item.href);
                  }
                }}
              >
                {t(item.labelKey)}
              </a>
            </li>
          ))}
        </ul>

        <div className="navbar__actions">
          <button
            type="button"
            className="nav-chip nav-chip--cmd"
            id="cmdToggle"
            aria-label={t("nav.search")}
            title="Ctrl+K / Cmd+K"
            onClick={onOpenPalette}
          >
            <svg
              className="nav-chip__icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="nav-chip__kbd">⌘K</span>
          </button>

          <button
            type="button"
            className="nav-chip"
            id="langToggle"
            aria-label="Switch language / Ganti bahasa"
            onClick={onToggleLang}
          >
            {lang === "en" ? "ID" : "EN"}
          </button>

          <button
            type="button"
            className="nav-chip"
            id="themeToggle"
            aria-label="Toggle light/dark mode"
            onClick={onToggleTheme}
          >
            <svg
              className="nav-chip__icon nav-chip__icon--sun"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
            <svg
              className="nav-chip__icon nav-chip__icon--moon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
            </svg>
          </button>

          <button
            type="button"
            className="navbar__toggle"
            id="navToggle"
            aria-expanded={menuOpen}
            aria-controls="navLinks"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
    </header>
  );
}
