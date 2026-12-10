import { useCallback, useEffect, useRef, useState } from "react";

const GREETINGS = [
  { text: "hello", language: "English" },
  { text: "こんにちは", language: "日本語" },
  { text: "halo", language: "Indonesian" },
  { text: "bonjour", language: "Français" },
  { text: "hi", language: "English" },
  { text: "hola", language: "Español" },
  { text: "你好", language: "中文" },
  { text: "안녕하세요", language: "한국어" },
  
];

// Edit these values to tune the opening without touching the component logic.
//
// One word change, as seen on screen (CSS does the blur + fade, JS only swaps words):
//   old word:  sharp ── blur grows + fades out ─────────────────▶ gone
//   new word:          └ wait blurLeadMs ┘ blur clears + fades in ▶ sharp
export const WELCOME_SETTINGS = {
  wordIntervalMs: 2000,     // how long a word stays fully sharp
  blurLeadMs: 500,          // old word starts blurring this long BEFORE the new word appears
  wordTransitionMs: 1000,   // how long the new word takes to clear (blur -> sharp, fade in)
  blurAmountPx: 18,         // blur radius at the most "out of focus" moment
  leaveDurationMs: 960,
  swipeHintDelayMs: 2000,   // delay before the idle gesture hint appears
  swipeDismissDistancePx: 8,
  swipeCommitRatio: 0.2,    // upward drag distance needed to open the portfolio
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function WelcomeScreen({
  onComplete,
  entryOffset = null,
  entryDragging = false,
  entrySettling = false,
}) {
  const [greetingIndex, setGreetingIndex] = useState(0);
  const [outgoingIndex, setOutgoingIndex] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const leavingRef = useRef(false);
  const completeTimerRef = useRef(null);
  const snapTimerRef = useRef(null);
  const swipeHintTimerRef = useRef(null);
  const greetingIndexRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const gestureRef = useRef({
    id: null,
    startY: 0,
    startOffset: 0,
  });
  const reduceMotion = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )[0];

  const finish = useCallback(() => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    window.clearTimeout(swipeHintTimerRef.current);
    setShowSwipeHint(false);
    setIsDragging(false);
    setIsSnapping(false);
    setIsLeaving(true);
    completeTimerRef.current = window.setTimeout(
      onComplete,
      reduceMotion ? 0 : WELCOME_SETTINGS.leaveDurationMs
    );
  }, [onComplete, reduceMotion]);

  const hideSwipeHint = useCallback(() => {
    window.clearTimeout(swipeHintTimerRef.current);
    setShowSwipeHint(false);
  }, []);

  const scheduleSwipeHint = useCallback(() => {
    window.clearTimeout(swipeHintTimerRef.current);
    if (leavingRef.current || dragOffsetRef.current !== 0) return;

    swipeHintTimerRef.current = window.setTimeout(() => {
      if (!leavingRef.current && !gestureRef.current.id && dragOffsetRef.current === 0) {
        setShowSwipeHint(true);
      }
    }, WELCOME_SETTINGS.swipeHintDelayMs);
  }, []);

  const updateDragOffset = useCallback((value) => {
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const next = clamp(value, -viewportHeight, 0);
    dragOffsetRef.current = next;
    setDragOffset(next);
    return next;
  }, []);

  const snapBack = useCallback(() => {
    setIsDragging(false);
    setIsSnapping(true);
    updateDragOffset(0);
    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(() => {
      setIsSnapping(false);
      scheduleSwipeHint();
    }, reduceMotion ? 0 : 480);
  }, [reduceMotion, scheduleSwipeHint, updateDragOffset]);

  const onPointerDown = useCallback((event) => {
    if (leavingRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0 && event.button !== 2) return;

    event.preventDefault();
    hideSwipeHint();
    setIsSnapping(false);
    gestureRef.current = {
      id: event.pointerId,
      startY: event.clientY,
      startOffset: dragOffsetRef.current,
    };

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is not available in every embedded browser.
    }
    setIsDragging(true);
  }, [hideSwipeHint]);

  const onPointerMove = useCallback((event) => {
    const gesture = gestureRef.current;
    if (gesture.id !== event.pointerId || leavingRef.current) return;

    event.preventDefault();
    if (Math.abs(event.clientY - gesture.startY) >= WELCOME_SETTINGS.swipeDismissDistancePx) {
      hideSwipeHint();
    }
    updateDragOffset(gesture.startOffset + event.clientY - gesture.startY);
  }, [hideSwipeHint, updateDragOffset]);

  const onPointerUp = useCallback((event) => {
    const gesture = gestureRef.current;
    if (gesture.id !== event.pointerId) return;

    const offset = dragOffsetRef.current;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    const shouldCommit = offset <= -(viewportHeight * WELCOME_SETTINGS.swipeCommitRatio);
    gestureRef.current.id = null;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore release failures after a browser cancels capture.
    }

    if (shouldCommit) finish();
    else snapBack();
  }, [finish, snapBack]);

  const onWheel = useCallback((event) => {
    if (leavingRef.current || Math.abs(event.deltaY) < 1) return;

    event.preventDefault();
    hideSwipeHint();
    const next = updateDragOffset(dragOffsetRef.current - event.deltaY * 0.7);
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;

    if (next <= -(viewportHeight * WELCOME_SETTINGS.swipeCommitRatio)) {
      finish();
      return;
    }

    window.clearTimeout(snapTimerRef.current);
    snapTimerRef.current = window.setTimeout(snapBack, 180);
  }, [finish, hideSwipeHint, snapBack, updateDragOffset]);

  useEffect(() => {
    const { wordIntervalMs, blurLeadMs, wordTransitionMs } = WELCOME_SETTINGS;
    // Time the old word needs to vanish completely (the new word is sharp by then too).
    const handoffMs = blurLeadMs + wordTransitionMs;
    let holdTimer;
    let releaseTimer;

    const scheduleSwap = (waitMs) => {
      holdTimer = window.setTimeout(() => {
        const outgoing = greetingIndexRef.current;
        const incoming = (outgoing + 1) % GREETINGS.length;

        // Both words are rendered together. CSS blurs the old one out and brings
        // the new one in as a single continuous motion (no separate phases).
        greetingIndexRef.current = incoming;
        setOutgoingIndex(outgoing);
        setGreetingIndex(incoming);

        releaseTimer = window.setTimeout(() => {
          setOutgoingIndex(null); // old word is fully transparent by now
          scheduleSwap(wordIntervalMs);
        }, handoffMs);
      }, waitMs);
    };

    // The very first word fades in too, so count that entrance before the first hold.
    scheduleSwap(handoffMs + wordIntervalMs);

    return () => {
      window.clearTimeout(completeTimerRef.current);
      window.clearTimeout(holdTimer);
      window.clearTimeout(releaseTimer);
      window.clearTimeout(snapTimerRef.current);
      window.clearTimeout(swipeHintTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    scheduleSwipeHint();
    return () => window.clearTimeout(swipeHintTimerRef.current);
  }, [scheduleSwipeHint]);

  const greeting = GREETINGS[greetingIndex];
  const outgoing = outgoingIndex === null ? null : GREETINGS[outgoingIndex];

  // Single source of truth: these feed the CSS animations in global.css.
  const motionStyle = {
    "--welcome-blur-amount": `${WELCOME_SETTINGS.blurAmountPx}px`,
    "--welcome-in-delay": `${WELCOME_SETTINGS.blurLeadMs}ms`,
    "--welcome-in-duration": `${WELCOME_SETTINGS.wordTransitionMs}ms`,
    "--welcome-out-duration": `${
      WELCOME_SETTINGS.blurLeadMs + WELCOME_SETTINGS.wordTransitionMs
    }ms`,
  };
  const screenStyle = isLeaving
    ? undefined
    : {
        transform: `translate3d(0, ${
          entryOffset === null ? dragOffset : entryOffset
        }px, 0)`,
      };

  return (
    <div
      className={`welcome-screen${isLeaving ? " is-leaving" : ""}${
        isDragging ? " is-dragging" : ""
      }${isSnapping ? " is-snapping" : ""}${
        entryDragging ? " is-entry-dragging" : ""
      }${entrySettling ? " is-entry-settling" : ""}`}
      style={screenStyle}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome screen"
      onContextMenu={(event) => event.preventDefault()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
    >
      <div className="welcome-screen__backdrop" aria-hidden="true" />
      <div className="welcome-screen__veil" aria-hidden="true" />
      <div className="welcome-screen__grain" aria-hidden="true" />

      <div className="welcome-screen__content" style={motionStyle}>
        <div
          className="welcome-screen__word"
          aria-live="polite"
          aria-atomic="true"
        >
          {outgoing && (
            <span
              key={`out-${outgoingIndex}`}
              className="welcome-screen__greeting welcome-screen__greeting--out"
              aria-hidden="true"
            >
              {outgoing.text}
            </span>
          )}
          <span
            key={`in-${greetingIndex}`}
            className="welcome-screen__greeting welcome-screen__greeting--in"
          >
            {greeting.text}
          </span>
        </div>
      </div>

      <p className={`welcome-screen__footer${showSwipeHint ? " is-visible" : ""}`}>
        Swipe up
      </p>
    </div>
  );
}
