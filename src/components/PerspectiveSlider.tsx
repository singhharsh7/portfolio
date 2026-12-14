"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PERSPECTIVE_INTERVAL, PERSPECTIVE_TOUCH_HOLD, type Perspective } from "@/lib/data";
import { plainText, renderInline } from "@/lib/inline-links";

const REDUCED = "(prefers-reduced-motion: reduce)";
const onReducedChange = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

function readMinutes(piece: Perspective) {
  const words = plainText(piece.paragraphs.join(" ")).split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * The Weekly Perspective as a slider, newest piece first. A native
 * scroll-snap track (as in Testimonials), so phones get swipe for free.
 *
 * It advances on a timer, but these are articles being read, so the timer
 * holds under the cursor, on keyboard focus and off screen, waits longer
 * after a touch, and never starts by itself under reduced motion.
 */
export default function PerspectiveSlider({ pieces }: { pieces: Perspective[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  // Counts touches, so each one restarts the (longer) wait.
  const [touches, setTouches] = useState(0);
  // null until the visitor uses the pause button; then their choice wins.
  const [choice, setChoice] = useState<boolean | null>(null);

  const reduced = useSyncExternalStore(
    onReducedChange,
    () => window.matchMedia(REDUCED).matches,
    () => false
  );
  const count = pieces.length;
  const playing = choice ?? !reduced;
  const running = playing && onScreen && !hovered && !focused && count > 1;

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({
      left: ((i + count) % count) * track.clientWidth,
      behavior: window.matchMedia(REDUCED).matches ? "instant" : "smooth",
    });
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setOnScreen(entry.isIntersecting),
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => {
        setTouches(0);
        goTo(active + 1);
      },
      touches ? PERSPECTIVE_TOUCH_HOLD : PERSPECTIVE_INTERVAL
    );
    return () => clearInterval(timer);
    // goTo only reads refs and count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, active, touches, count]);

  return (
    <div
      className="perspective"
      id="weekly-perspective"
      role="group"
      aria-roledescription="carousel"
      aria-label="The Weekly Perspective"
      data-reveal
      ref={rootRef}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onPointerDown={(e) => e.pointerType !== "mouse" && setTouches((n) => n + 1)}
      onFocus={(e) =>
        setFocused(
          e.target.matches(":focus-visible") && !e.target.closest("[data-autoplay]")
        )
      }
      onBlur={() => setFocused(false)}
    >
      <div
        className="perspective-track"
        ref={trackRef}
        onScroll={(e) => {
          const t = e.currentTarget;
          setActive(Math.round(t.scrollLeft / t.clientWidth));
        }}
      >
        {pieces.map((piece, i) => (
          <article
            className="perspective-body"
            key={piece.title}
            aria-labelledby={`perspective-title-${i}`}
            // Off-slide links must not take focus or be read out.
            inert={i !== active}
          >
            <div className="perspective-meta">
              <span className="perspective-kicker">The Weekly Perspective</span>
              <span className="perspective-read">{readMinutes(piece)} min read</span>
            </div>
            <h3 id={`perspective-title-${i}`}>{piece.title}</h3>
            {piece.paragraphs.map((p, j) => (
              <p key={j}>{renderInline(p)}</p>
            ))}
          </article>
        ))}
      </div>

      <div className="perspective-foot">
        <p className="perspective-byline">
          By <strong>Harsh V Singh</strong>
        </p>
        {count > 1 && (
          <div className="perspective-nav">
            <span
              className="perspective-count"
              role="status"
              aria-live={running ? "off" : "polite"}
              aria-label={`Article ${active + 1} of ${count}`}
            >
              {active + 1} / {count}
            </span>
            <button type="button" aria-label="Previous article" onClick={() => goTo(active - 1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button
              type="button"
              data-autoplay
              aria-label={playing ? "Pause automatic sliding" : "Start automatic sliding"}
              onClick={() => setChoice(!playing)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={playing ? "M6 4h4v16H6zM14 4h4v16h-4z" : "M7 4v16l13-8z"} />
              </svg>
            </button>
            <button type="button" aria-label="Next article" onClick={() => goTo(active + 1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
