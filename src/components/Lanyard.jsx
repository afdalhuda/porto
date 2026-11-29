import { useEffect, useRef } from "react";
import { PROFILE } from "../data/portfolio";

export default function Lanyard({ heroRef, t }) {
  const layerRef = useRef(null);
  const anchorRef = useRef(null);
  const cardRef = useRef(null);
  const faceRef = useRef(null);
  const hintRef = useRef(null);
  const edgeRef = useRef(null);
  const bandRef = useRef(null);
  const stitchRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current;
    const layer = layerRef.current;
    const card = cardRef.current;
    const face = faceRef.current;
    const anchorEl = anchorRef.current;
    const hint = hintRef.current;
    const strapPaths = [edgeRef.current, bandRef.current, stitchRef.current].filter(Boolean);

    if (!hero || !layer || !card || !face || !anchorEl) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const SEGMENTS = 10;
    const STEP = 1 / 120;
    const GRAVITY = 7000;
    const DAMPING = reduceMotion ? 0.988 : 0.9972;
    const DAMPING_SETTLE = 0.985;
    const SETTLE_ENERGY = 3;
    const SLEEP_ENERGY = 0.3;
    const ITERATIONS = 16;
    const WIND = 220;
    const GUST_EVERY = [14000, 26000];
    const GUST_LEN = [2.2, 3.6];
    const MAX_STEP_SPEED = 40;
    const ANCHOR_Y = -30;
    const NUDGE = 0.011;

    const N1 = SEGMENTS;
    const N2 = SEGMENTS + 1;

    let pts = [];
    let rest = [];
    let W = 0;
    let H = 0;
    let anchorX = 0;
    let ropeLen = 0;
    let cardW = 0;
    let cardLen = 0;
    let simT = 0;
    let ry = 0;
    let lastEnergy = 99;
    const gust = { start: -99, len: 1, dir: 1 };

    let dragging = false;
    const grab = { id: null, cx: 0, cy: 0, x: 0, y: 0, t: 0, gx: 0 };

    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    const point = (x, y, w) => ({ x, y, px: x, py: y, w });

    function build(intro) {
      const seg = ropeLen / SEGMENTS;
      const ang = intro ? 0.28 : 0;
      const sx = Math.sin(ang);
      const cy = Math.cos(ang);

      pts = [];
      rest = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const d = i * seg;
        pts.push(point(anchorX + sx * d, ANCHOR_Y + cy * d, i === 0 ? 0 : i === N1 ? 0.4 : 1));
        if (i < SEGMENTS) rest.push(seg);
      }
      const d2 = ropeLen + cardLen;
      pts.push(point(anchorX + sx * d2, ANCHOR_Y + cy * d2, 0.4));
      rest.push(cardLen);
      ry = 0;
    }

    let firstLayout = true;
    function layout() {
      W = hero.clientWidth;
      H = hero.clientHeight;
      const ax = anchorEl.offsetLeft;
      const ropeEnd = anchorEl.offsetHeight;
      const cw = card.offsetWidth;
      const ch = card.offsetHeight;
      if (!W || !cw) return;

      const newRope = ropeEnd - ANCHOR_Y;
      const changed =
        !pts.length ||
        Math.abs(ax - anchorX) > 1 ||
        Math.abs(newRope - ropeLen) > 1 ||
        Math.abs(cw - cardW) > 1 ||
        Math.abs(ch - cardLen) > 1;
      anchorX = ax;
      ropeLen = newRope;
      cardW = cw;
      cardLen = ch;

      if (changed) {
        build(firstLayout && !reduceMotion);
        firstLayout = false;
      }

      if (hint) {
        hint.style.left = anchorX + "px";
        hint.style.top = ropeEnd + cardLen + 16 + "px";
      }
    }

    function solve(i) {
      const a = pts[i];
      const b = pts[i + 1];
      const wsum = a.w + b.w;
      if (!wsum) return;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      const k = (d - rest[i]) / d / wsum;
      a.x += dx * k * a.w;
      a.y += dy * k * a.w;
      b.x -= dx * k * b.w;
      b.y -= dy * k * b.w;
    }

    function bounds() {
      const minX = cardW / 2 + 2;
      const maxX = W - cardW / 2 - 2;
      for (let i = N1; i <= N2; i++) {
        const p = pts[i];
        if (maxX > minX) p.x = clamp(p.x, minX, maxX);
        if (p.y > H - 4) p.y = H - 4;
      }
    }

    function applyGrab() {
      const c1 = pts[N1];
      const c2 = pts[N2];
      let ux = c2.x - c1.x;
      let uy = c2.y - c1.y;
      const len = Math.hypot(ux, uy) || 1;
      ux /= len;
      uy /= len;

      let tx = grab.x - uy * grab.gx;
      let ty = grab.y + ux * grab.gx;

      const reach = (ropeLen + grab.t * cardLen) * 0.995;
      const dx0 = tx - anchorX;
      const dy0 = ty - ANCHOR_Y;
      const dist = Math.hypot(dx0, dy0);
      if (dist > reach) {
        tx = anchorX + (dx0 * reach) / dist;
        ty = ANCHOR_Y + (dy0 * reach) / dist;
      }

      const t = grab.t;
      const gxp = c1.x + (c2.x - c1.x) * t;
      const gyp = c1.y + (c2.y - c1.y) * t;
      const dx = tx - gxp;
      const dy = ty - gyp;
      const den = (1 - t) * (1 - t) + t * t;
      const k1 = (1 - t) / den;
      const k2 = t / den;
      c1.x += dx * k1;
      c1.y += dy * k1;
      c2.x += dx * k2;
      c2.y += dy * k2;
    }

    function step() {
      simT += STEP;
      const g = GRAVITY * STEP * STEP;
      const u = (simT - gust.start) / gust.len;
      const gusting = u >= 0 && u < 1;
      const wind = gusting ? Math.sin(Math.PI * u) * gust.dir * WIND * STEP * STEP : 0;
      const damp = !dragging && !gusting && lastEnergy < SETTLE_ENERGY ? DAMPING_SETTLE : DAMPING;
      const last = pts.length - 1;

      for (let i = 1; i <= last; i++) {
        const p = pts[i];
        let vx = (p.x - p.px) * damp;
        let vy = (p.y - p.py) * damp;
        const sp = Math.hypot(vx, vy);
        if (sp > MAX_STEP_SPEED) {
          vx *= MAX_STEP_SPEED / sp;
          vy *= MAX_STEP_SPEED / sp;
        }
        p.px = p.x;
        p.py = p.y;
        p.x += vx + wind * (i / last);
        p.y += vy + g;
      }

      for (let it = 0; it < ITERATIONS; it++) {
        if (dragging) applyGrab();
        if (it % 2 === 0) {
          for (let i = 0; i < last; i++) solve(i);
        } else {
          for (let i = last - 1; i >= 0; i--) solve(i);
        }
        bounds();
      }
      for (let k = 0; k < 4; k++) {
        for (let i = 0; i < last; i++) solve(i);
      }
    }

    function render() {
      const c1 = pts[N1];
      const c2 = pts[N2];
      if (!isFinite(c1.x + c1.y + c2.x + c2.y)) {
        build(false);
        return;
      }

      let d = "M" + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
      for (let i = 1; i < N1; i++) {
        const p = pts[i];
        const q = pts[i + 1];
        d +=
          " Q" +
          p.x.toFixed(1) +
          " " +
          p.y.toFixed(1) +
          " " +
          ((p.x + q.x) / 2).toFixed(1) +
          " " +
          ((p.y + q.y) / 2).toFixed(1);
      }
      d += " L" + c1.x.toFixed(1) + " " + c1.y.toFixed(1);
      for (let i = 0; i < strapPaths.length; i++) strapPaths[i].setAttribute("d", d);

      const theta = Math.atan2(-(c2.x - c1.x), c2.y - c1.y);
      card.style.transform =
        "translate3d(" +
        (c1.x - cardW / 2).toFixed(2) +
        "px, " +
        c1.y.toFixed(2) +
        "px, 0) rotate(" +
        theta.toFixed(4) +
        "rad)";

      const vx = ((c1.x - c1.px) + (c2.x - c2.px)) / 2 / STEP;
      ry += (clamp(vx * 0.018, -22, 22) - ry) * 0.12;
      face.style.transform = "perspective(900px) rotateY(" + ry.toFixed(2) + "deg)";
      card.style.setProperty("--shine-x", (50 + ry * 2.2 - theta * 30).toFixed(1) + "%");
      card.style.setProperty("--shine-y", (28 + Math.abs(ry) * 0.7).toFixed(1) + "%");
    }

    let rafId = null;
    let lastTime = 0;
    let acc = 0;
    let quiet = 0;
    let visible = true;

    function updateGrabPosition() {
      const r = hero.getBoundingClientRect();
      grab.x = grab.cx - r.left;
      grab.y = grab.cy - r.top;
    }

    function energy() {
      let e = 0;
      for (let i = 1; i < pts.length; i++) {
        e += Math.abs(pts[i].x - pts[i].px) + Math.abs(pts[i].y - pts[i].py);
      }
      return e;
    }

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function frame(now) {
      rafId = requestAnimationFrame(frame);
      if (!lastTime) lastTime = now;
      acc += Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (dragging) updateGrabPosition();
      let n = 0;
      while (acc >= STEP && n < 6) {
        step();
        acc -= STEP;
        n++;
      }
      if (n === 6) acc = 0;
      render();

      lastEnergy = energy();
      const gusting = simT - gust.start < gust.len;
      if (!dragging && !gusting && lastEnergy < SLEEP_ENERGY) {
        if (++quiet > 30) stop();
      } else {
        quiet = 0;
      }
    }

    function start() {
      if (rafId !== null || !visible || document.hidden) return;
      lastTime = 0;
      acc = 0;
      quiet = 0;
      rafId = requestAnimationFrame(frame);
    }

    let gustTimer = null;
    const rnd = (range) => range[0] + Math.random() * (range[1] - range[0]);
    function scheduleGust() {
      if (reduceMotion || !WIND) return;
      gustTimer = setTimeout(() => {
        if (visible && !document.hidden && pts.length && !dragging) {
          gust.start = simT;
          gust.len = rnd(GUST_LEN);
          gust.dir = Math.random() < 0.5 ? -1 : 1;
          start();
        }
        scheduleGust();
      }, rnd(GUST_EVERY));
    }

    const hideHint = () => {
      if (hint) hint.classList.add("is-hidden");
    };

    const release = (e) => {
      if (!dragging || e.pointerId !== grab.id) return;
      dragging = false;
      grab.id = null;
      card.classList.remove("is-dragging");
    };

    const onPointerDown = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      try {
        card.setPointerCapture(e.pointerId);
      } catch {
        // ignore pointer capture failure
      }

      const r = hero.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      const c1 = pts[N1];
      const c2 = pts[N2];
      let ux = c2.x - c1.x;
      let uy = c2.y - c1.y;
      const len = Math.hypot(ux, uy) || 1;
      ux /= len;
      uy /= len;

      const gy = (px - c1.x) * ux + (py - c1.y) * uy;
      grab.gx = (px - c1.x) * uy + (py - c1.y) * -ux;
      grab.t = clamp(gy / len, 0, 1);
      grab.id = e.pointerId;
      grab.cx = e.clientX;
      grab.cy = e.clientY;
      grab.x = px;
      grab.y = py;

      dragging = true;
      card.classList.add("is-dragging");
      hideHint();
      start();
    };

    const onPointerMove = (e) => {
      if (dragging) {
        if (e.pointerId === grab.id) {
          grab.cx = e.clientX;
          grab.cy = e.clientY;
        }
        return;
      }
      if (e.pointerType !== "mouse") return;
      const mx = clamp(e.movementX || 0, -40, 40) * NUDGE;
      const my = clamp(e.movementY || 0, -40, 40) * NUDGE;
      const c1 = pts[N1];
      const c2 = pts[N2];
      c2.px -= mx;
      c2.py -= my;
      c1.px -= mx * 0.4;
      c1.py -= my * 0.4;
      start();
    };

    const onDragStart = (e) => e.preventDefault();

    card.addEventListener("pointerdown", onPointerDown);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
    card.addEventListener("lostpointercapture", release);
    card.addEventListener("dragstart", onDragStart);

    const syncPaused = () => hero.classList.toggle("is-paused", !visible || document.hidden);

    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        syncPaused();
        if (visible) start();
        else stop();
      });
      io.observe(hero);
    }

    const onVisibilityChange = () => {
      syncPaused();
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    layout();
    if (!pts.length) return undefined;
    render();
    layer.classList.add("is-ready");
    start();
    scheduleGust();

    let ro = null;
    const onResize = () => {
      layout();
      if (pts.length) {
        render();
        start();
      }
    };
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(onResize);
      ro.observe(hero);
    } else {
      window.addEventListener("resize", onResize);
    }

    return () => {
      stop();
      clearTimeout(gustTimer);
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
    };
  }, [heroRef]);

  return (
    <div className="lanyard" id="lanyard" ref={layerRef} aria-hidden="true">
      <span className="lanyard__anchor" ref={anchorRef} />

      <svg className="lanyard__strap" focusable="false">
        <path className="lanyard__edge" ref={edgeRef} />
        <path className="lanyard__band" ref={bandRef} />
        <path className="lanyard__stitch" ref={stitchRef} />
      </svg>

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
          <span className="lanyard__shine" />
        </div>
        <span className="lanyard__clip" />
      </div>

      <p className="lanyard__hint" id="lanyardHint" ref={hintRef}>
        {t("badge.hint")}
      </p>
    </div>
  );
}
