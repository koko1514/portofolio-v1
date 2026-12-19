// A real mechanical key with a Cherry MX Brown switch, recorded by Foxfire- on Freesound (CC0):
// https://freesound.org/people/Foxfire-/sounds/570754/ (down) and /570755/ (up)

type Part = "down" | "up";
type Clip = { buffer: AudioBuffer; from: number; gain: number };

/** How loud the loudest moment of each recording should be. */
const PEAK = { down: 0.6, up: 0.18 };

async function load(part: Part): Promise<Clip> {
  const response = await fetch(`/sound/key-${part}.mp3`);
  if (!response.ok) throw new Error(`Could not load the key sound (${response.status})`);
  // an offline context may decode before the visitor has clicked anything
  const decoder = new OfflineAudioContext(1, 1, 44100);
  const buffer = await decoder.decodeAudioData(await response.arrayBuffer());
  const data = buffer.getChannelData(0);
  const peak = data.reduce((most, v) => Math.max(most, Math.abs(v)), 0);
  // the recordings begin with silence, which would make the key feel late
  const start = data.findIndex((v) => Math.abs(v) > peak * 0.15) / buffer.sampleRate;
  return { buffer, from: Math.max(0, start - 0.003), gain: PEAK[part] / peak };
}

export function createKeySound() {
  let ctx: AudioContext | null = null;
  let stopped = false;
  const clips: Partial<Record<Part, Clip>> = {};
  for (const part of ["down", "up"] as const)
    load(part).then(
      (clip) => (clips[part] = clip),
      (error) => console.warn("The keyboard stays silent.", error),
    );

  return {
    /** Only call this from a click or a tap, because browsers keep the sound off before that. */
    play(part: Part, pitch = 1, side = 0) {
      const clip = clips[part];
      if (stopped || !clip) return;
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
      const source = ctx.createBufferSource();
      source.buffer = clip.buffer;
      // no two presses of a real key sound exactly the same
      source.playbackRate.value = pitch * (0.97 + Math.random() * 0.06);
      const volume = ctx.createGain();
      volume.gain.value = clip.gain * (0.85 + Math.random() * 0.15);
      const pan = ctx.createStereoPanner();
      pan.pan.value = side * 0.4;
      source.connect(volume).connect(pan).connect(ctx.destination);
      source.start(0, clip.from);
    },
    stop() {
      stopped = true;
      void ctx?.close();
    },
  };
}
