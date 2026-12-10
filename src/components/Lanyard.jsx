import { useEffect, useRef } from "react";
import { PROFILE } from "../data/portfolio";
import { loadWasmLanyardEngine } from "../physics/lanyardEngine";

const ANCHOR_Y = -30;
const WIND_GUST_EVERY = [14000, 26000];
const WIND_GUST_LEN = [2.2, 3.6];
const SEGMENTS = 10;

export default function Lanyard({ heroRef, t, introReady = false }) {
  const layerRef = useRef(null);
  const anchorRef = useRef(null);
  const canvasRef = useRef(null);
  const cardRef = useRef(null);
  const faceRef = useRef(null);
  const shineRef = useRef(null);
  const hintRef = useRef(null);
  const introReadyRef = useRef(introReady);
  const startRef = useRef(null);
  const stopRef = useRef(null);
  const resetRef = useRef(null);
  const scheduleGustRef = useRef(null);
  const cancelGustRef = useRef(null);

  introReadyRef.current = introReady;

  useEffect(() => {
    if (!introReady) {
      layerRef.current?.classList.remove("is-ready");
      stopRef.current?.();
      cancelGustRef.current?.();
      resetRef.current?.();
      return undefined;
    }

    layerRef.current?.classList.add("is-ready");
    resetRef.current?.();
    startRef.current?.();
    scheduleGustRef.current?.();
    return undefined;
  }, [introReady]);

  useEffect(() => {
    const hero = heroRef.current;
    const layer = layerRef.current;
    const canvas = canvasRef.current;
    const card = cardRef.current;
    const face = faceRef.current;
    const shine = shineRef.current;
    const anchorEl = anchorRef.current;
    const hint = hintRef.current;

    if (!hero || !layer || !canvas || !card || !face || !shine || !anchorEl) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let engine = null;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let anchorX = 0;
    let ropeLen = 0;
    let cardW = 0;
    let cardLen = 0;
    let initialized = false;
    let dragging = false;
    let visible = true;

    const grab = { id: null, cx: 0, cy: 0 };
    const strapColors = {
      edge: "#8f420a",
      band: "#FF7A18",
      stitch: "rgba(255, 255, 255, 0.5)",
    };

    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

    function readStrapColors() {
      const styles = getComputedStyle(document.documentElement);
      const edge = styles.getPropertyValue("--strap-edge").trim();
      const band = styles.getPropertyValue("--strap-band").trim();
      const stitch = styles.getPropertyValue("--strap-stitch").trim();
      if (edge) strapColors.edge = edge;
      if (band) strapColors.band = band;
      if (stitch) strapColors.stitch = stitch;
    }

    function syncCanvasSize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function layout() {
      if (!engine) return false;
      W = hero.clientWidth;
      H = hero.clientHeight;
      const ax = anchorEl.offsetLeft;
      const ropeEnd = anchorEl.offsetHeight;
      const cw = card.offsetWidth;
      const ch = card.offsetHeight;
      if (!W || !cw) return false;

      anchorX = ax;
      ropeLen = ropeEnd - ANCHOR_Y;
      cardW = cw;
      cardLen = ch;

      syncCanvasSize();

      if (!initialized) {
        engine.init(W, H, anchorX, ropeLen, cardW, cardLen, reduceMotion);
        initialized = true;
      } else {
        engine.resize(W, H, anchorX, ropeLen, cardW, cardLen, reduceMotion);
      }

      if (hint) {
        hint.style.left = anchorX + "px";
        hint.style.top = ropeEnd + cardLen + 16 + "px";
      }
      return true;
    }

    function drawStrap(coords) {
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      ctx.moveTo(coords[0], coords[1]);
      for (let i = 1; i < SEGMENTS; i++) {
        const px = coords[i * 2];
        const py = coords[i * 2 + 1];
        const qx = coords[(i + 1) * 2];
        const qy = coords[(i + 1) * 2 + 1];
        ctx.quadraticCurveTo(px, py, (px + qx) * 0.5, (py + qy) * 0.5);
      }
      ctx.lineTo(coords[SEGMENTS * 2], coords[SEGMENTS * 2 + 1]);

      const mobile = window.innerWidth < 900;
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";

      ctx.setLineDash([]);
      ctx.lineWidth = mobile ? 19 : 22;
      ctx.strokeStyle = strapColors.edge;
      ctx.stroke();

      ctx.lineWidth = mobile ? 15 : 18;
      ctx.strokeStyle = strapColors.band;
      ctx.stroke();

      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = strapColors.stitch;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function render() {
      if (!engine || !initialized) return;
      const coords = engine.getCoords();
      const cardOut = engine.getCard();
      drawStrap(coords);

      card.style.transform =
        "translate3d(" +
        cardOut[0].toFixed(2) +
        "px, " +
        cardOut[1].toFixed(2) +
        "px, 0) rotate(" +
        cardOut[2].toFixed(4) +
        "rad)";

      face.style.transform =
        "perspective(900px) rotateY(" + cardOut[3].toFixed(2) + "deg)";

      shine.style.transform =
        "translate3d(" +
        cardOut[4].toFixed(1) +
        "%, " +
        cardOut[5].toFixed(1) +
        "%, 0)";
    }

    let rafId = null;
    let lastTime = 0;

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function reset() {
      if (!engine || !initialized) return;
      stop();
      dragging = false;
      grab.id = null;
      card.classList.remove("is-dragging");
      engine.init(W, H, anchorX, ropeLen, cardW, cardLen, reduceMotion);
      render();
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (!lastTime) lastTime = now;
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (dragging) {
        const r = hero.getBoundingClientRect();
        engine.updateDrag(grab.cx - r.left, grab.cy - r.top);
      }

      const active = engine.tick(dt);
      render();

      if (!active) {
        stop();
      }
    }

    function start() {
      if (
        !introReadyRef.current ||
        rafId !== null ||
        !visible ||
        document.hidden ||
        !engine ||
        !initialized
      ) {
        return;
      }
      lastTime = 0;
      engine.wake();
      rafId = requestAnimationFrame(frame);
    }

    let gustTimer = null;
    const rnd = (range) => range[0] + Math.random() * (range[1] - range[0]);
    function scheduleGust() {
      if (reduceMotion || !introReadyRef.current) return;
      gustTimer = setTimeout(() => {
        if (visible && !document.hidden && engine && initialized && !dragging) {
          engine.triggerGust(rnd(WIND_GUST_LEN), Math.random() < 0.5 ? -1 : 1);
          start();
        }
        scheduleGust();
      }, rnd(WIND_GUST_EVERY));
    }

    function cancelGust() {
      clearTimeout(gustTimer);
      gustTimer = null;
    }

    startRef.current = start;
    stopRef.current = stop;
    resetRef.current = reset;
    scheduleGustRef.current = scheduleGust;
    cancelGustRef.current = cancelGust;

    const hideHint = () => {
      if (hint) hint.classList.add("is-hidden");
    };

    const release = (e) => {
      if (!dragging || e.pointerId !== grab.id) return;
      dragging = false;
      grab.id = null;
      card.classList.remove("is-dragging");
      if (engine) engine.endDrag();
    };

    const onPointerDown = (e) => {
      if (!engine || !initialized) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      try {
        card.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture failure
      }

      const r = hero.getBoundingClientRect();
      grab.id = e.pointerId;
      grab.cx = e.clientX;
      grab.cy = e.clientY;
      dragging = true;
      card.classList.add("is-dragging");
      engine.startDrag(e.clientX - r.left, e.clientY - r.top);
      hideHint();
      start();
    };

    const onPointerMove = (e) => {
      if (!engine || !initialized) return;
      if (dragging) {
        if (e.pointerId === grab.id) {
          grab.cx = e.clientX;
          grab.cy = e.clientY;
        }
        return;
      }
      if (e.pointerType !== "mouse") return;
      engine.nudge(
        clamp(e.movementX || 0, -40, 40),
        clamp(e.movementY || 0, -40, 40)
      );
      start();
    };

    const onDragStart = (e) => e.preventDefault();

    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
    card.addEventListener("lostpointercapture", release);
    card.addEventListener("dragstart", onDragStart);

    const syncPaused = () =>
      hero.classList.toggle("is-paused", !visible || document.hidden);

    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        syncPaused();
        if (visible && introReadyRef.current) start();
        else stop();
      });
      io.observe(hero);
    }

    const onVisibilityChange = () => {
      syncPaused();
      if (document.hidden) stop();
      else if (introReadyRef.current) start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const themeObserver = new MutationObserver(() => {
      readStrapColors();
      if (initialized) render();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    let ro = null;
    const onResize = () => {
      if (layout()) {
        render();
        if (introReadyRef.current) start();
      }
    };

    let cancelled = false;

    loadWasmLanyardEngine()
      .then((loaded) => {
        if (cancelled) return;
        engine = loaded;
        readStrapColors();
        if (!layout()) return;
        render();
        if (introReadyRef.current) {
          layer.classList.add("is-ready");
          start();
          scheduleGust();
        }

        if ("ResizeObserver" in window) {
          ro = new ResizeObserver(onResize);
          ro.observe(hero);
        } else {
          window.addEventListener("resize", onResize);
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      cancelled = true;
      stop();
      cancelGust();
      themeObserver.disconnect();
      card.removeEventListener("pointerdown", onPointerDown);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerup", release);
      card.removeEventListener("pointercancel", release);
      card.removeEventListener("lostpointercapture", release);
      card.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (io) io.disconnect();
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", onResize);
      layer.classList.remove("is-ready");
      startRef.current = null;
      stopRef.current = null;
      resetRef.current = null;
      scheduleGustRef.current = null;
      cancelGustRef.current = null;
    };
  }, [heroRef]);

  return (
    <div className="lanyard" id="lanyard" ref={layerRef} aria-hidden="true">
      <span className="lanyard__anchor" ref={anchorRef} />

      <canvas className="lanyard__strap" ref={canvasRef} />

      <div className="lanyard__card" id="lanyardCard" ref={cardRef}>
        <div className="lanyard__face" ref={faceRef}>
          <span className="lanyard__slot" />
          <span className="lanyard__tag">{t("badge.tag")}</span>
          <div className="lanyard__photo">
            <img src={PROFILE.badgePhoto} alt="" draggable={false} />
          </div>
          <p className="lanyard__name">{PROFILE.fullName}</p>
          <p className="lanyard__role">{t("badge.role")}</p>
          <span className="lanyard__barcode" />
          <span className="lanyard__shine" ref={shineRef} />
        </div>
        <span className="lanyard__clip" />
      </div>

      <p className="lanyard__hint" id="lanyardHint" ref={hintRef}>
        {t("badge.hint")}
      </p>
    </div>
  );
}
