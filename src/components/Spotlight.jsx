import { useEffect, useRef } from "react";

export default function Spotlight() {
  const ref = useRef(null);

  useEffect(() => {
    const spotlight = ref.current;
    const canHover = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    if (!spotlight || !canHover) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const EASE = reduceMotion ? 1 : 0.1;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    let rafId = null;
    let visible = false;

    const place = () => {
      spotlight.style.transform =
        "translate3d(" +
        current.x.toFixed(1) +
        "px, " +
        current.y.toFixed(1) +
        "px, 0)";
    };

    const render = () => {
      current.x += (target.x - current.x) * EASE;
      current.y += (target.y - current.y) * EASE;
      place();

      const settled =
        Math.abs(current.x - target.x) < 0.5 &&
        Math.abs(current.y - target.y) < 0.5;

      rafId = settled ? null : requestAnimationFrame(render);
    };

    const hide = () => {
      spotlight.classList.remove("is-active");
      visible = false;
    };

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      target.x = e.clientX;
      target.y = e.clientY;

      if (!visible) {
        current.x = target.x;
        current.y = target.y;
        place();
        spotlight.classList.add("is-active");
        visible = true;
      }
      if (rafId === null) rafId = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  return <div className="spotlight" id="spotlight" ref={ref} aria-hidden="true" />;
}
