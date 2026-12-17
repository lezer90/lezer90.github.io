import { useCallback, useEffect, useRef, useState } from "react";
import { SoundOffIcon, SoundOnIcon } from "./Icons";

/**
 * Background music: a quiet synthesised ambient bed, not a downloaded track.
 *
 * Four detuned sine voices hold a slow chord progression under a breathing
 * low-pass filter, so there is nothing to fetch and nothing to buffer. The
 * context is only created on a real gesture (browsers block audio otherwise),
 * the choice is remembered, and the tab is suspended while it is hidden.
 *
 * The toggle sits above the command dock on sub-routes and at the page corner
 * on `/`, where there is no dock.
 */

const STORAGE_KEY = "lezer90:music";
const LEVEL = 0.09;

/** Am → F → C → G, one frequency per voice. */
const CHORDS = [
  [110.0, 164.81, 220.0, 261.63],
  [87.31, 130.81, 174.61, 220.0],
  [130.81, 196.0, 261.63, 329.63],
  [98.0, 146.83, 196.0, 246.94],
];

const DETUNE = [-5, 4, -3, 6];

type Ambience = {
  ctx: AudioContext;
  master: GainNode;
  voices: OscillatorNode[];
  timer: number;
};

function buildAmbience(): Ambience {
  const ctx = new AudioContext();

  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 640;
  filter.Q.value = 0.6;
  filter.connect(master);

  // Slow filter breathing keeps the pad from sitting still.
  const breath = ctx.createOscillator();
  const breathDepth = ctx.createGain();
  breath.frequency.value = 0.035;
  breathDepth.gain.value = 220;
  breath.connect(breathDepth);
  breathDepth.connect(filter.frequency);
  breath.start();

  const voices = CHORDS[0].map((frequency, index) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = frequency;
    osc.detune.value = DETUNE[index] ?? 0;
    const gain = ctx.createGain();
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(filter);
    osc.start();
    return osc;
  });

  let chord = 0;
  const timer = window.setInterval(() => {
    chord = (chord + 1) % CHORDS.length;
    const now = ctx.currentTime;
    CHORDS[chord].forEach((frequency, index) => {
      const osc = voices[index];
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.setValueAtTime(osc.frequency.value, now);
      osc.frequency.linearRampToValueAtTime(frequency, now + 4.5);
    });
  }, 18000);

  return { ctx, master, voices, timer };
}

function readPreference() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function writePreference(on: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    /* storage can be unavailable; the toggle still works for this visit */
  }
}

export function Music({ raised = false }: { raised?: boolean }) {
  const [on, setOn] = useState(readPreference);
  const ref = useRef<Ambience | null>(null);
  // The resume is asynchronous, so a toggle-off during the first gesture must
  // not be overridden by an "arm on first press" start that lands afterwards.
  const wantRef = useRef(on);

  const start = useCallback(async () => {
    wantRef.current = true;
    if (!ref.current) ref.current = buildAmbience();
    const ambience = ref.current;
    try {
      await ambience.ctx.resume();
    } catch {
      return;
    }
    if (!wantRef.current) return;
    const now = ambience.ctx.currentTime;
    ambience.master.gain.cancelScheduledValues(now);
    ambience.master.gain.setValueAtTime(ambience.master.gain.value, now);
    ambience.master.gain.linearRampToValueAtTime(LEVEL, now + 2.2);
  }, []);

  const stop = useCallback(() => {
    wantRef.current = false;
    const ambience = ref.current;
    if (!ambience) return;
    const now = ambience.ctx.currentTime;
    ambience.master.gain.cancelScheduledValues(now);
    ambience.master.gain.setValueAtTime(ambience.master.gain.value, now);
    ambience.master.gain.linearRampToValueAtTime(0, now + 0.7);
  }, []);

  const toggle = () => {
    const next = !on;
    setOn(next);
    writePreference(next);
    if (next) void start();
    else stop();
  };

  // A previous visit may have left it on. Browsers refuse audio before a
  // gesture, so arm it for the first press or key instead of failing silently.
  useEffect(() => {
    if (!on || ref.current) return;
    const arm = () => void start();
    window.addEventListener("pointerdown", arm, { once: true, passive: true });
    window.addEventListener("keydown", arm, { once: true });
    return () => {
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
    };
  }, [on, start]);

  // Do not hold an audio graph awake in a hidden tab.
  useEffect(() => {
    const onVisibility = () => {
      const ambience = ref.current;
      if (!ambience) return;
      if (document.hidden) {
        void ambience.ctx.suspend().catch(() => {});
      } else if (on) {
        void ambience.ctx.resume().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [on]);

  useEffect(() => {
    return () => {
      const ambience = ref.current;
      if (!ambience) return;
      window.clearInterval(ambience.timer);
      for (const voice of ambience.voices) {
        try {
          voice.stop();
        } catch {
          /* already stopped */
        }
      }
      void ambience.ctx.close().catch(() => {});
      ref.current = null;
    };
  }, []);

  return (
    <button
      type="button"
      className={`sound-toggle${raised ? " sound-toggle--raised" : ""}${
        on ? " is-on" : ""
      }`}
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? "Turn background music off" : "Turn background music on"}
      title={on ? "Background music: on" : "Background music: off"}
    >
      {on ? <SoundOnIcon className="size-4" /> : <SoundOffIcon className="size-4" />}
      <span className="sound-toggle-label">{on ? "music on" : "music off"}</span>
    </button>
  );
}
