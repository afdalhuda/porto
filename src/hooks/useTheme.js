import { useCallback, useEffect, useRef, useState } from "react";

const THEME_KEY = "afdal-theme";

function getSystemTheme() {
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function getSavedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    if (value === "light" || value === "dark") return value;
  } catch {
    // ignore storage access issues
  }
  return null;
}

function getInitialTheme() {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);
  const vtCountRef = useRef(0);
  const fadeTimerRef = useRef(null);

  const paint = useCallback((nextTheme) => {
    const root = document.documentElement;
    root.setAttribute("data-theme", nextTheme);
    setTheme(nextTheme);

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const bg = getComputedStyle(root).getPropertyValue("--bg-primary").trim();
      if (bg) themeMeta.setAttribute("content", bg);
    }
  }, []);

  const applyTheme = useCallback(
    (nextTheme, animate) => {
      const current =
        document.documentElement.getAttribute("data-theme") === "light"
          ? "light"
          : "dark";

      if (nextTheme === current) {
        paint(nextTheme);
        return;
      }

      const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches;
      if (!animate || !motionOk) {
        paint(nextTheme);
        return;
      }

      const root = document.documentElement;
      if (typeof document.startViewTransition === "function") {
        const id = ++vtCountRef.current;
        root.classList.add("theme-vt");
        const vt = document.startViewTransition(() => {
          paint(nextTheme);
        });
        const cleanup = () => {
          if (id === vtCountRef.current) root.classList.remove("theme-vt");
        };
        vt.finished.then(cleanup, cleanup);
        return;
      }

      root.classList.add("theme-fade");
      paint(nextTheme);
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = setTimeout(() => {
        root.classList.remove("theme-fade");
      }, 650);
    },
    [paint]
  );

  useEffect(() => {
    paint(getInitialTheme());

    const lightQuery = window.matchMedia("(prefers-color-scheme: light)");
    const onSystemChange = () => {
      if (!getSavedTheme()) {
        applyTheme(getSystemTheme(), true);
      }
    };

    if (lightQuery.addEventListener) {
      lightQuery.addEventListener("change", onSystemChange);
      return () => lightQuery.removeEventListener("change", onSystemChange);
    }
    if (lightQuery.addListener) {
      lightQuery.addListener(onSystemChange);
      return () => lightQuery.removeListener(onSystemChange);
    }
  }, [applyTheme, paint]);

  const toggleTheme = useCallback(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    const next = current === "dark" ? "light" : "dark";
    try {
      if (next === getSystemTheme()) localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
    applyTheme(next, true);
  }, [applyTheme]);

  return { theme, toggleTheme };
}
