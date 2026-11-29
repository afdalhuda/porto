import { useMemo } from "react";
import About from "./components/About";
import Contact from "./components/Contact";
import Education from "./components/Education";
import Footer from "./components/Footer";
import Hero from "./components/Hero";
import Navbar from "./components/Navbar";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Spotlight from "./components/Spotlight";
import { NAV_LINKS } from "./data/portfolio";
import { useLanguage } from "./hooks/useLanguage";
import { useScrollReveal } from "./hooks/useScrollReveal";
import { useScrollspy } from "./hooks/useScrollspy";
import { useTheme } from "./hooks/useTheme";

export default function App() {
  const { toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const sectionIds = useMemo(() => NAV_LINKS.map((item) => item.id), []);
  const activeId = useScrollspy(sectionIds);

  useScrollReveal();

  return (
    <>
      <Spotlight />
      <Navbar
        activeId={activeId}
        lang={lang}
        onToggleLang={toggleLang}
        onToggleTheme={toggleTheme}
        t={t}
      />
      <main>
        <Hero t={t} />
        <About t={t} />
        <Skills t={t} />
        <Projects t={t} />
        <Education t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}
