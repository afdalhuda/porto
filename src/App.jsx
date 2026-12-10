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
import WelcomeScreen from "./components/WelcomeScreen";
import { NAV_LINKS } from "./data/portfolio";
import { useLanguage } from "./hooks/useLanguage";
import { useScrollReveal } from "./hooks/useScrollReveal";
import { useScrollspy } from "./hooks/useScrollspy";
import { useTheme } from "./hooks/useTheme";

const TOUCH_ENTRY_START_DISTANCE_PX = 3;
const TOUCH_ENTRY_COMMIT_DISTANCE_PX = 24;

export default function App() {
  const { toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  const [welcomeDone, setWelcomeDone] = useState(false);
  const [welcomeEntryOffset, setWelcomeEntryOffset] = useState(null);
  const [welcomeEntryDragging, setWelcomeEntryDragging] = useState(false);
  const [welcomeEntrySettling, setWelcomeEntrySettling] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimerRef = useRef(null);
  const entrySettleTimerRef = useRef(null);
  const welcomeDoneRef = useRef(welcomeDone);
  const entryGestureRef = useRef({
    kind: null,
    id: null,
    startY: 0,
    active: false,
    suppressContextMenu: false,
  });
  const welcomeEntryOffsetRef = useRef(null);
  const sectionIds = useMemo(() => NAV_LINKS.map((item) => item.id), []);
  const activeId = useScrollspy(sectionIds);

  welcomeDoneRef.current = welcomeDone;

  useScrollReveal();

  useEffect(() => {
    document.documentElement.classList.toggle("is-welcome-reentry-ready", welcomeDone);

    return () => {
      document.documentElement.classList.remove("is-welcome-reentry-ready");
    };
  }, [welcomeDone]);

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

  const completeWelcome = useCallback(() => {
    window.clearTimeout(entrySettleTimerRef.current);
    welcomeEntryOffsetRef.current = null;
    setWelcomeEntryOffset(null);
    setWelcomeEntryDragging(false);
    setWelcomeEntrySettling(false);
    setWelcomeDone(true);
  }, []);

  useEffect(() => {
    const clampOffset = (offset) => {
      const height = window.innerHeight || document.documentElement.clientHeight;
      return Math.min(0, Math.max(-height, offset));
    };

    const isLanyardTouch = (target) =>
      target instanceof Element && Boolean(target.closest(".lanyard__card, .lanyard__strap"));

    const isWelcomeEntryZone = (target) =>
      target instanceof Element && Boolean(target.closest(".hero__title"));

    const setEntryOffset = (offset) => {
      const next = clampOffset(offset);
      welcomeEntryOffsetRef.current = next;
      setWelcomeEntryOffset(next);
    };

    const finishEntry = (shouldCommit) => {
      const gesture = entryGestureRef.current;
      if (!gesture.active) return;
      gesture.active = false;

      if (!shouldCommit) {
        setWelcomeEntryDragging(false);
        setWelcomeEntrySettling(true);
        setEntryOffset(-window.innerHeight);
        window.clearTimeout(entrySettleTimerRef.current);
        entrySettleTimerRef.current = window.setTimeout(() => {
          welcomeEntryOffsetRef.current = null;
          setWelcomeEntrySettling(false);
          setWelcomeEntryOffset(null);
          setWelcomeDone(true);
        }, 500);
        return;
      }

      setWelcomeEntryDragging(false);
      setWelcomeEntrySettling(true);
      setEntryOffset(0);
      window.clearTimeout(entrySettleTimerRef.current);
      entrySettleTimerRef.current = window.setTimeout(() => {
        welcomeEntryOffsetRef.current = null;
        setWelcomeEntrySettling(false);
        setWelcomeEntryOffset(null);
      }, 500);
    };

    const beginEntry = (offset) => {
      setWelcomeDone(false);
      setWelcomeEntryDragging(true);
      setWelcomeEntrySettling(false);
      setEntryOffset(offset);
    };

    const updateEntry = (offset) => {
      setEntryOffset(offset);
    };

    const onWheel = (event) => {
      if (!welcomeDoneRef.current || window.scrollY > 0 || event.deltaY >= -8) return;

      event.preventDefault();
      const height = window.innerHeight || document.documentElement.clientHeight;
      setWelcomeDone(false);
      setWelcomeEntryDragging(false);
      setWelcomeEntrySettling(true);
      setEntryOffset(-height);

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setEntryOffset(0));
      });

      window.clearTimeout(entrySettleTimerRef.current);
      entrySettleTimerRef.current = window.setTimeout(() => {
        welcomeEntryOffsetRef.current = null;
        setWelcomeEntrySettling(false);
        setWelcomeEntryOffset(null);
      }, 500);
    };

    const onPointerDown = (event) => {
      if (!welcomeDoneRef.current || window.scrollY > 0) return;

      const isTouch = event.pointerType === "touch";
      const isRightMouse = event.pointerType === "mouse" && event.button === 2;
      if (!isTouch && !isRightMouse) return;
      if (isTouch && (isLanyardTouch(event.target) || !isWelcomeEntryZone(event.target))) return;

      event.preventDefault();
      entryGestureRef.current = {
        kind: isTouch ? "touch" : "mouse",
        id: event.pointerId,
        startY: event.clientY,
        active: false,
        suppressContextMenu: false,
      };
    };

    const onPointerMove = (event) => {
      const gesture = entryGestureRef.current;
      if (
        (gesture.kind !== "mouse" && gesture.kind !== "touch") ||
        gesture.id !== event.pointerId ||
        window.scrollY > 0 ||
        (!welcomeDoneRef.current && !gesture.active)
      ) {
        return;
      }

      const delta = event.clientY - gesture.startY;
      const startDistance =
        gesture.kind === "touch" ? TOUCH_ENTRY_START_DISTANCE_PX : 12;
      if (delta <= startDistance) return;

      event.preventDefault();
      if (gesture.kind === "mouse") gesture.suppressContextMenu = true;
      if (!gesture.active) {
        gesture.active = true;
        beginEntry(-window.innerHeight + delta);
      } else {
        updateEntry(-window.innerHeight + delta);
      }
    };

    const onPointerUp = (event) => {
      const gesture = entryGestureRef.current;
      if (
        (gesture.kind !== "mouse" && gesture.kind !== "touch") ||
        gesture.id !== event.pointerId
      ) return;

      if (gesture.active) {
        const height = window.innerHeight || document.documentElement.clientHeight;
        const offset = welcomeEntryOffsetRef.current ?? -height;
        const shouldCommit = gesture.kind === "touch"
          ? offset >= -(height - TOUCH_ENTRY_COMMIT_DISTANCE_PX)
          : offset >= -(height * 0.8);
        finishEntry(shouldCommit);
      }

      const suppressContextMenu = gesture.suppressContextMenu;
      entryGestureRef.current = {
        kind: null,
        id: null,
        startY: 0,
        active: false,
        suppressContextMenu,
      };
      window.setTimeout(() => {
        entryGestureRef.current.suppressContextMenu = false;
      }, 300);
    };

    const onContextMenu = (event) => {
      if (entryGestureRef.current.suppressContextMenu) event.preventDefault();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("contextmenu", onContextMenu);

    return () => {
      window.clearTimeout(entrySettleTimerRef.current);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("contextmenu", onContextMenu);
    };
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
      {!welcomeDone && (
        <WelcomeScreen
          onComplete={completeWelcome}
          entryOffset={welcomeEntryOffset}
          entryDragging={welcomeEntryDragging}
          entrySettling={welcomeEntrySettling}
        />
      )}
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
        <Hero t={t} introReady={welcomeDone} />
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
