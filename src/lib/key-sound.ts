// The click of a mechanical key, calculated once in the visitor's browser, so there is no file to download.

const RATE = 44100;
const VARIANTS = 4; // no two presses of a real key sound exactly the same

/** One knock: a short burst of noise for the contact, and a few ringing tones for the plastic. */
function knock(
  out: Float32Array,
  at: number,
  loud: number,
  noise: { decay: number; soft: number },
  tones: [hz: number, level: number, decay: number][],
) {
  const start = Math.round(at * RATE);
  const phases = tones.map(() => Math.random() * 0.6);
  let smooth = 0;
  for (let i = start; i < out.length; i++) {
    const t = (i - start) / RATE;
    const attack = Math.min(1, t / 0.0004);
    smooth += (Math.random() * 2 - 1 - smooth) * noise.soft;
    let v = smooth * Math.exp(-t / noise.decay);
    tones.forEach(([hz, level, decay], k) => {
      v += level * Math.sin(2 * Math.PI * hz * t + phases[k]) * Math.exp(-t / decay);
    });
    out[i] += v * loud * attack;
  }
}

function make(part: "down" | "up") {
  const out = new Float32Array(Math.round(RATE * 0.16));
  const vary = 0.96 + Math.random() * 0.08;
  if (part === "down") {
    // the switch clicks first, then the key lands on the case
    knock(out, 0, 0.3, { decay: 0.002, soft: 0.85 }, [[3900 * vary, 0.35, 0.003]]);
    knock(out, 0.009 + Math.random() * 0.004, 0.75, { decay: 0.007, soft: 0.3 }, [
      [175 * vary, 0.5, 0.028],
      [410 * vary, 0.4, 0.017],
      [980 * vary, 0.24, 0.01],
      [2150 * vary, 0.12, 0.006],
    ]);
  } else {
    knock(out, 0, 0.34, { decay: 0.004, soft: 0.55 }, [
      [520 * vary, 0.3, 0.012],
      [1450 * vary, 0.25, 0.008],
      [3100 * vary, 0.15, 0.004],
    ]);
  }
  return out;
}

export function createKeySound() {
  let ctx: AudioContext | null = null;
  let stopped = false;
  let sounds: Record<"down" | "up", AudioBuffer[]> | null = null;

  return {
    /** Only call this from a click or a tap, because browsers keep the sound off before that. */
    play(part: "down" | "up", pitch = 1, side = 0) {
      if (stopped) return;
      if (!ctx || !sounds) {
        const made = (ctx = new AudioContext());
        const set = (name: "down" | "up") =>
          Array.from({ length: VARIANTS }, () => {
            const buffer = made.createBuffer(1, Math.round(RATE * 0.16), RATE);
            buffer.getChannelData(0).set(make(name));
            return buffer;
          });
        sounds = { down: set("down"), up: set("up") };
      }
      if (ctx.state === "suspended") void ctx.resume();
      const source = ctx.createBufferSource();
      source.buffer = sounds[part][Math.floor(Math.random() * VARIANTS)];
      source.playbackRate.value = pitch * (0.97 + Math.random() * 0.06);
      const pan = ctx.createStereoPanner();
      pan.pan.value = side * 0.4;
      const volume = ctx.createGain();
      volume.gain.value = 0.55;
      source.connect(pan).connect(volume).connect(ctx.destination);
      source.start();
    },
    stop() {
      stopped = true;
      void ctx?.close();
    },
  };
}
