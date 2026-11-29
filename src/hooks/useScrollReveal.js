import { useEffect } from "react";

export function useScrollReveal() {
  useEffect(() => {
    const elements = document.querySelectorAll("[data-reveal]");
    if (!elements.length) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const showAll = () => {
      elements.forEach((el) => el.classList.add("is-visible"));
    };

    if (reduceMotion || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    elements.forEach((el) => el.classList.add("reveal"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    elements.forEach((el) => observer.observe(el));

    const revealVisibleNow = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      elements.forEach((el) => {
        if (el.classList.contains("is-visible")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh && rect.bottom > 0) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      });
    };

    revealVisibleNow();
    window.addEventListener("load", revealVisibleNow);
    const timer = setTimeout(revealVisibleNow, 1000);

    return () => {
      observer.disconnect();
      window.removeEventListener("load", revealVisibleNow);
      clearTimeout(timer);
    };
  }, []);
}
