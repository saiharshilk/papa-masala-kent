/** A tiny two-tone truck horn, synthesised with WebAudio (no audio file). Only plays on user action. */
let ctx: AudioContext | null = null;
export function honk() {
  try {
    ctx ??= new AudioContext();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
    gain.gain.setValueAtTime(0.12, now + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    gain.connect(filter).connect(ctx.destination);
    [392, 494].forEach((f) => {
      const o = ctx!.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, now);
      o.connect(gain);
      o.start(now);
      o.stop(now + 0.34);
    });
  } catch {
    /* audio unsupported: stay silent */
  }
}
