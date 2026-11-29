import { useCallback, useEffect, useState } from "react";
import { TRANSLATIONS } from "../data/translations";

const LANG_KEY = "afdal-lang";

function getBrowserLang() {
  const list =
    navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en"];

  for (let i = 0; i < list.length; i++) {
    const code = String(list[i]).toLowerCase().split("-")[0];
    if (code === "id" || code === "in") return "id";
    if (code === "en") return "en";
  }
  return "en";
}

function getSavedLang() {
  try {
    const value = localStorage.getItem(LANG_KEY);
    if (value === "id" || value === "en") return value;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function useLanguage() {
  const [lang, setLang] = useState(() => getSavedLang() || getBrowserLang());

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
  }, [lang]);

  useEffect(() => {
    const onLanguageChange = () => {
      if (!getSavedLang()) {
        setLang(getBrowserLang());
      }
    };
    window.addEventListener("languagechange", onLanguageChange);
    return () => window.removeEventListener("languagechange", onLanguageChange);
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === "en" ? "id" : "en";
      try {
        if (next === getBrowserLang()) localStorage.removeItem(LANG_KEY);
        else localStorage.setItem(LANG_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const t = useCallback(
    (key) => {
      const entry = TRANSLATIONS[key];
      if (!entry) return key;
      return entry[lang] || entry.en || key;
    },
    [lang]
  );

  return { lang, toggleLang, t };
}
