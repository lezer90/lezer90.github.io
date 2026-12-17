import { useEffect, useRef } from "react";

/**
 * The opening headline. Every glyph is its own box, and the boxes nearest the
 * cursor lean toward it and swell like a lens passing over set type, then settle
 * back. The grid behind pushes away; type that does the same reads as being
 * shoved by the cursor, while type that comes closer reads as magnified.
 *
 * Offsets are measured against each line rather than the heading, because the
 * lines carry the entrance animation: a translated line takes its glyphs with
 * it, so the relative offsets stay right even while they are still rising.
 *
 * The loop sleeps as soon as the pointer settles or the heading leaves the
 * frame, and under `prefers-reduced-motion` it never starts.
 */

const REACH = 260; // px of pointer influence around a glyph
const PULL = 14; // px a glyph leans toward the pointer
const BEND = 1.8; // falloff exponent — higher keeps the pull local

/** One of these greets you per visit, so the line never reads as canned. */
const GREETINGS = [
  "wayfarer",
  "adventurer",
  "wanderer",
  "traveler",
  "pilgrim",
  "explorer",
  "drifter",
  "rambler",
  "roamer",
  "voyager",
  "stargazer",
  "dreamer",
  "seeker",
  "nomad",
  "passerby",
];

// Chosen once per page load, not per render, so React can re-render freely.
const greeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];

const LINES: { text: string; italic?: boolean }[][] = [
  [{ text: "Hello" }],
  [{ text: `${greeting},` }],
  [{ text: "I'm " }, { text: "Lezer90", italic: true }],
];

function Glyphs({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((char, index) =>
        char === " " ? (
          " "
        ) : (
          <span className="ch" key={`${char}-${index}`}>
            {char}
          </span>
        ),
      )}
    </>
  );
}

export function IntroTitle() {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const groups = Array.from(
      title.querySelectorAll<HTMLElement>(".intro-line > span"),
    ).map((line) => ({
      line,
      glyphs: Array.from(line.querySelectorAll<HTMLElement>(".ch")),
      offsets: [] as { x: number; y: number }[],
    }));
    if (!groups.some((group) => group.glyphs.length > 0)) return;

    const measure = () => {
      for (const group of groups) {
        const base = group.line.getBoundingClientRect();
        group.offsets = group.glyphs.map((glyph) => {
          const box = glyph.getBoundingClientRect();
          return {
            x: box.left - base.left + box.width / 2,
            y: box.top - base.top + box.height / 2,
          };
        });
      }
    };
    measure();

    const pointer = { x: -1e4, y: -1e4 };
    const eased = { x: -1e4, y: -1e4 };
    let presence = 0;
    let wanted = 0;
    let raf = 0;
    let last = 0;

    const reset = (glyph: HTMLElement) => {
      glyph.style.setProperty("--ch-x", "0px");
      glyph.style.setProperty("--ch-y", "0px");
      glyph.style.setProperty("--ch-pull", "0");
    };

    /** Bend the glyphs for this frame. */
    const apply = () => {
      for (const group of groups) {
        const base = group.line.getBoundingClientRect();
        // Off screen: nothing to do, and the loop can stop.
        if (base.bottom < -40 || base.top > window.innerHeight + 40) {
          for (const glyph of group.glyphs) reset(glyph);
          continue;
        }

        for (let i = 0; i < group.glyphs.length; i += 1) {
          const glyph = group.glyphs[i];
          if (presence < 0.004) {
            reset(glyph);
            continue;
          }

          const dx = base.left + group.offsets[i].x - eased.x;
          const dy = base.top + group.offsets[i].y - eased.y;
          const distance = Math.hypot(dx, dy);
          if (distance >= REACH) {
            reset(glyph);
            continue;
          }

          const fall = 1 - distance / REACH;
          const pull = Math.pow(fall, BEND) * presence;
          const force = (pull * PULL) / (distance || 1);
          // Negative: toward the pointer, so the glyph leans in instead of away.
          glyph.style.setProperty("--ch-x", `${(-dx * force).toFixed(2)}px`);
          glyph.style.setProperty("--ch-y", `${(-dy * force).toFixed(2)}px`);
          glyph.style.setProperty("--ch-pull", pull.toFixed(3));
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      const follow = 1 - Math.exp(-20 * dt);
      eased.x += (pointer.x - eased.x) * follow;
      eased.y += (pointer.y - eased.y) * follow;
      presence += (wanted - presence) * (1 - Math.exp(-9 * dt));

      apply();
      raf =
        Math.abs(pointer.x - eased.x) > 0.15 ||
        Math.abs(pointer.y - eased.y) > 0.15 ||
        Math.abs(wanted - presence) > 0.004
          ? requestAnimationFrame(frame)
          : 0;
    };

    const wake = () => {
      if (raf || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const release = () => {
      wanted = 0;
      wake();
    };

    const onMove = (event: PointerEvent) => {
      // A finger has no hover, and a tap should not shove the headline.
      if (event.pointerType !== "mouse") return;
      // Off screen there is nothing to bend, so the loop is never woken for it.
      const box = title.getBoundingClientRect();
      if (box.bottom < -40 || box.top > window.innerHeight + 40) {
        if (wanted) release();
        return;
      }
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (wanted === 0 && presence < 0.002) {
        eased.x = pointer.x;
        eased.y = pointer.y;
      }
      wanted = 1;
      wake();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        wake();
      }
    };

    const observer = new ResizeObserver(measure);
    observer.observe(title);
    document.fonts?.ready.then(measure).catch(() => {});
    // After the entrance settles, take a clean measurement.
    const settle = window.setTimeout(measure, 1500);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", release);
    document.documentElement.addEventListener("mouseleave", release);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", release);
      document.documentElement.removeEventListener("mouseleave", release);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <h1
      ref={titleRef}
      className="intro-title"
      aria-label={`Hello ${greeting}, I'm Lezer90`}
    >
      {LINES.map((line, index) => (
        <span className="intro-line" key={index} aria-hidden="true">
          <span>
            {line.map((piece, pieceIndex) =>
              piece.italic ? (
                <em key={pieceIndex}>
                  <Glyphs text={piece.text} />
                </em>
              ) : (
                <Glyphs key={pieceIndex} text={piece.text} />
              ),
            )}
          </span>
        </span>
      ))}
    </h1>
  );
}
