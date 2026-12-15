import { useEffect, useRef, useState } from "react";

type Rig = { ctx: AudioContext; master: GainNode };

/**
 * A quiet generated room tone — five detuned voices through a slowly swept
 * lowpass with a little feedback delay. Nothing is downloaded, and nothing
 * plays until the visitor asks for it (browsers require a gesture anyway).
 */
export function Ambience() {
  const [on, setOn] = useState(false);
  const rig = useRef<Rig | null>(null);

  const build = () => {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctor();

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 430;
    filter.Q.value = 0.7;
    filter.connect(master);

    // The cutoff breathes, so the pad never sits still.
    const sweep = ctx.createOscillator();
    sweep.frequency.value = 0.042;
    const sweepGain = ctx.createGain();
    sweepGain.gain.value = 190;
    sweep.connect(sweepGain).connect(filter.frequency);
    sweep.start();

    // A short feedback delay gives the pad some room without a reverb buffer.
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.32;
    const wet = ctx.createGain();
    wet.gain.value = 0.3;
    filter.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(wet).connect(master);

    const voices = [110, 164.81, 220, 277.18, 329.63];
    voices.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;

      const drift = ctx.createOscillator();
      drift.frequency.value = 0.05 + i * 0.013;
      const driftGain = ctx.createGain();
      driftGain.gain.value = 3 + i * 1.4;
      drift.connect(driftGain).connect(osc.detune);
      drift.start();

      const gain = ctx.createGain();
      gain.gain.value = 0.5 / (i + 1.6);
      osc.connect(gain).connect(filter);
      osc.start();
    });

    return { ctx, master };
  };

  const toggle = () => {
    if (on) {
      const current = rig.current;
      if (current) {
        const { ctx, master } = current;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
        window.setTimeout(() => {
          void ctx.suspend();
        }, 620);
      }
      setOn(false);
      return;
    }

    if (!rig.current) rig.current = build();
    const { ctx, master } = rig.current;
    void ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 1.9);
    setOn(true);
  };

  useEffect(
    () => () => {
      const current = rig.current;
      if (current) void current.ctx.close();
      rig.current = null;
    },
    [],
  );

  return (
    <button
      type="button"
      className="audio-toggle"
      aria-pressed={on}
      onClick={toggle}
      title={on ? "Turn the room tone off" : "Play a quiet room tone"}
    >
      <span className="audio-bars" aria-hidden="true" data-on={on || undefined}>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="audio-label">{on ? "sound on" : "sound off"}</span>
      <span className="visually-hidden-live">
        {on ? "background sound playing" : "background sound off"}
      </span>
    </button>
  );
}
