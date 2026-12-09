import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import About from "./components/About";
import Contact from "./components/Contact";
import CommandPalette from "./components/CommandPalette";
import CvModal from "./components/CvModal";
import Education from "./components/Education";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import NotFound from "./components/NotFound";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Spotlight from "./components/Spotlight";
import Toast from "./components/Toast";
import { NAV_LINKS } from "./data/portfolio";
import { useLanguage } from "./hooks/useLanguage";
import { useScrollReveal } from "./hooks/useScrollReveal";
import { useScrollspy } from "./hooks/useScrollspy";
import { useTheme } from "./hooks/useTheme";

export default function App() {
  const { toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef(null);
  const sectionIds = useMemo(() => NAV_LINKS.map((item) => item.id), []);
  const activeId = useScrollspy(sectionIds);

  useScrollReveal();

  const goTo = useCallback((href = "#hero") => {
    const target = href || "#hero";
    if (window.location.pathname !== "/") {
      window.history.pushState({}, "", `/${target}`);
    }
    document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const showToast = useCallback((messageKey) => {
    setToastMessage(t(messageKey));
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(""), 3200);
  }, [t]);

  const copyText = useCallback(async (value, successKey) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const input = document.createElement("textarea");
        input.value = value;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      showToast(successKey);
    } catch {
      showToast("toast.copyFail");
    }
  }, [showToast]);

  const isHomePath = window.location.pathname === "/" || window.location.pathname === "/index.html";

  if (!isHomePath) {
    return (
      <>
        <Spotlight />
        <NotFound
          t={t}
          onGoHome={() => {
            window.history.pushState({}, "", "/");
            window.location.reload();
          }}
        />
      </>
    );
  }

  return (
    <>
      <Spotlight />
      <Navbar
        activeId={activeId}
        lang={lang}
        onToggleLang={toggleLang}
        onToggleTheme={toggleTheme}
        onOpenPalette={() => setPaletteOpen(true)}
        onBrandClick={goTo}
        t={t}
      />
      <main>
        <Hero t={t} />
        <About t={t} />
        <Skills t={t} />
        <Projects t={t} />
        <Education t={t} />
        <Contact onCopy={copyText} onOpenCv={() => setCvOpen(true)} t={t} />
      </main>
      <Footer t={t} />
      <CommandPalette
        isOpen={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={goTo}
        onToggleTheme={toggleTheme}
        onToggleLang={toggleLang}
        onOpenCv={() => setCvOpen(true)}
        onCopy={copyText}
        t={t}
      />
      <CvModal isOpen={cvOpen} onClose={() => setCvOpen(false)} t={t} />
      <Toast message={toastMessage} />
    </>
  );
}
