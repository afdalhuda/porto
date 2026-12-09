import { useEffect, useMemo, useRef, useState } from "react";
import { NAV_LINKS, PROFILE, SOCIAL_LINKS } from "../data/portfolio";

export default function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onToggleTheme,
  onToggleLang,
  onOpenCv,
  onCopy,
  t,
}) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const items = useMemo(() => {
    const navItems = NAV_LINKS.map((link) => ({
      id: `nav-${link.id}`,
      group: t("cmd.groupNav"),
      label: t(link.labelKey),
      shortcut: "#",
      run: () => onNavigate(link.href),
    }));

    const actionItems = [
      {
        id: "act-theme",
        group: t("cmd.groupActions"),
        label: t("cmd.toggleTheme"),
        shortcut: "Theme",
        run: onToggleTheme,
      },
      {
        id: "act-lang",
        group: t("cmd.groupActions"),
        label: t("cmd.toggleLang"),
        shortcut: "EN/ID",
        run: onToggleLang,
      },
      {
        id: "act-cv-preview",
        group: t("cmd.groupActions"),
        label: t("cmd.previewCv"),
        shortcut: "PDF",
        run: onOpenCv,
      },
      {
        id: "act-cv-download",
        group: t("cmd.groupActions"),
        label: t("cmd.downloadCv"),
        shortcut: "↓",
        run: () => {
          const a = document.createElement("a");
          a.href = PROFILE.cvUrl;
          a.download = "CV-M-Afdal-Huda.pdf";
          a.click();
        },
      },
      {
        id: "act-copy-wa",
        group: t("cmd.groupActions"),
        label: t("cmd.copyWa"),
        shortcut: "Copy",
        run: () => onCopy(PROFILE.whatsappNumber, "toast.waCopied"),
      },
      {
        id: "act-copy-url",
        group: t("cmd.groupActions"),
        label: t("cmd.copyUrl"),
        shortcut: "Copy",
        run: () => onCopy(PROFILE.portfolioUrl, "toast.urlCopied"),
      },
    ];

    const linkItems = SOCIAL_LINKS.map((s) => ({
      id: `link-${s.id}`,
      group: t("cmd.groupLinks"),
      label: s.label,
      shortcut: "↗",
      run: () => window.open(s.href, "_blank", "noopener,noreferrer"),
    }));

    return [...navItems, ...actionItems, ...linkItems];
  }, [onCopy, onNavigate, onOpenCv, onToggleLang, onToggleTheme, t]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setQuery("");
    setSelectedIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => inputRef.current?.focus());

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) =>
          filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === "Enter" && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].run();
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [filtered, isOpen, onClose, selectedIndex]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop modal-backdrop--top"
      role="dialog"
      aria-modal="true"
      aria-label={t("nav.search")}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-palette glass-card">
        <div className="cmd-palette__search">
          <svg
            className="cmd-palette__icon"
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
          <input
            ref={inputRef}
            type="text"
            className="cmd-palette__input"
            placeholder={t("cmd.placeholder")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="cmd-palette__kbd">ESC</kbd>
        </div>

        <ul className="cmd-palette__list">
          {filtered.length === 0 ? (
            <li className="cmd-palette__empty">{t("cmd.empty")}</li>
          ) : (
            filtered.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`cmd-palette__item${
                    idx === selectedIndex ? " is-selected" : ""
                  }`}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    item.run();
                    onClose();
                  }}
                >
                  <span className="cmd-palette__group">{item.group}</span>
                  <span className="cmd-palette__label">{item.label}</span>
                  <span className="cmd-palette__shortcut">{item.shortcut}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="cmd-palette__footer">{t("cmd.hint")}</div>
      </div>
    </div>
  );
}
