import { clamp, lerp } from "./math";

// The music: an eight-bar loop written in code and rendered once in the visitor's browser.
// A reversed copy of it makes backwards scratching possible.

export const BPM = 124;
const BEAT = 60 / BPM;
const BARS = 8;
const LENGTH = BEAT * 4 * BARS;
const TURN = 3.49; // radians the record turns per second
const BRAKE = 1.5; // seconds a turntable needs to stop
const START = 0.45; // and to get back to speed
const LOUD = 0.6;
const QUIET = 0.15; // behind a page that is for reading
const CHORDS = [
  [53, 56, 60, 63],
  [49, 53, 56, 60],
  [56, 60, 63, 67],
  [51, 55, 58, 62],
];
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
const wrap = (a: number, n: number) => ((a % n) + n) % n;

type Pluck = {
  type: OscillatorType;
  hz: number;
  at: number;
  gain: number;
  length: number;
  to: AudioNode;
  detune?: number;
  filter?: { from: number; to: number; length: number; q?: number };
};

async function render(part: "drums" | "chords") {
  const c = new OfflineAudioContext(2, Math.ceil(44100 * LENGTH), 44100);
  const main = c.createGain();
  main.connect(c.destination);

  const pluck = (p: Pluck) => {
    const osc = c.createOscillator();
    const amp = c.createGain();
    osc.type = p.type;
    osc.frequency.value = p.hz;
    osc.detune.value = p.detune ?? 0;
    amp.gain.setValueAtTime(p.gain, p.at);
    amp.gain.exponentialRampToValueAtTime(0.001, p.at + p.length);
    if (p.filter) {
      const f = c.createBiquadFilter();
      f.type = "lowpass";
      f.Q.value = p.filter.q ?? 1;
      f.frequency.setValueAtTime(p.filter.from, p.at);
      f.frequency.exponentialRampToValueAtTime(p.filter.to, p.at + p.filter.length);
      osc.connect(f).connect(amp);
    } else osc.connect(amp);
    amp.connect(p.to);
    osc.start(p.at);
    osc.stop(p.at + p.length + 0.03);
  };

  if (part === "drums") {
    const noiseBuffer = c.createBuffer(1, 44100, 44100);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const hat = (
      at: number,
      type: BiquadFilterType,
      freq: number,
      gain: number,
      length: number,
      q = 1,
    ) => {
      const source = c.createBufferSource();
      const f = c.createBiquadFilter();
      const amp = c.createGain();
      source.buffer = noiseBuffer;
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      amp.gain.setValueAtTime(gain, at);
      amp.gain.exponentialRampToValueAtTime(0.001, at + length);
      source.connect(f).connect(amp).connect(main);
      source.start(at, Math.random() * 0.5);
      source.stop(at + length + 0.02);
    };
    for (let b = 0; b < BARS * 4; b++) {
      const t = b * BEAT;
      const kick = c.createOscillator();
      const amp = c.createGain();
      kick.frequency.setValueAtTime(165, t);
      kick.frequency.exponentialRampToValueAtTime(47, t + 0.09);
      amp.gain.setValueAtTime(0.95, t);
      amp.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      kick.connect(amp).connect(main);
      kick.start(t);
      kick.stop(t + 0.4);
      if (b % 2) hat(t, "bandpass", 1700, 0.55, 0.17, 0.8);
      hat(t + BEAT / 2, "highpass", 8200, 0.22, 0.09);
      for (const k of [0.25, 0.75]) hat(t + BEAT * k, "highpass", 9800, 0.07, 0.04);
      const root = CHORDS[((b / 8) | 0) % 4][0] - 24;
      for (const k of [0.5, 0.75])
        pluck({
          type: "sawtooth",
          hz: hz(root + (k === 0.75 && b % 4 === 3 ? 12 : 0)),
          at: t + BEAT * k,
          gain: 0.34,
          length: 0.2,
          to: main,
          filter: { from: 900, to: 150, length: 0.17, q: 5 },
        });
    }
  } else {
    // everything here ducks under the kick and runs through a short echo
    const duck = c.createGain();
    const delay = c.createDelay(1);
    const feedback = c.createGain();
    const wet = c.createGain();
    delay.delayTime.value = BEAT * 0.75;
    feedback.gain.value = 0.38;
    wet.gain.value = 0.32;
    duck.connect(main);
    duck.connect(delay);
    delay.connect(feedback).connect(delay);
    delay.connect(wet).connect(main);
    const left = c.createStereoPanner();
    const right = c.createStereoPanner();
    left.pan.value = -7 / 12;
    right.pan.value = 7 / 12;
    left.connect(duck);
    right.connect(duck);
    const stabs = [0.75, 0.5, 0.25, 0.5];
    for (let b = 0; b < BARS * 4; b++) {
      const t = b * BEAT;
      duck.gain.setValueAtTime(0.22, t);
      duck.gain.linearRampToValueAtTime(1, t + BEAT * 0.62);
      const chord = CHORDS[((b / 8) | 0) % 4];
      for (const note of chord)
        for (const detune of [-7, 7])
          pluck({
            type: "sawtooth",
            hz: hz(note + 12),
            detune,
            at: t + BEAT * stabs[b % 4],
            gain: 0.075,
            length: 0.36,
            to: detune < 0 ? left : right,
            filter: { from: 900 + b * 95, to: 420, length: 0.3 },
          });
      if (b >= 8)
        for (let k = 0; k < 4; k++)
          pluck({
            type: "square",
            hz: hz(chord[[0, 2, 1, 3, 2, 0, 3, 1][(b * 4 + k) % 8]] + 24),
            at: t + (k * BEAT) / 4,
            gain: k % 2 ? 0.022 : 0.034,
            length: 0.13,
            to: duck,
          });
    }
  }
  return c.startRendering();
}

type Graph = {
  ctx: AudioContext;
  analyser: AnalyserNode;
  out: GainNode;
  platter: GainNode;
  lowpass: BiquadFilterNode;
  faders: [GainNode, GainNode];
  forward: AudioBuffer[];
  backward: AudioBuffer[];
};

class Deck {
  playing = false;
  /** 0 is only drums, 1 is only chords. */
  mix = 0.5;
  /** Angle of the record, in radians. */
  angle = 0;
  /** Loudness per frequency, refreshed while music plays. */
  readonly levels = new Uint8Array(256);

  private graph: Graph | null = null;
  private busy = false;
  private behind = true;
  private cancelled = false;
  private position = 0;
  private rate = 0;
  /** While the motor brakes or starts: the speed goes from one to the other in a straight line. */
  private ramp: { from: number; to: number; start: number; end: number } | null = null;
  private rest: ReturnType<typeof setTimeout> | undefined;
  private direction = 1;
  private since = 0;
  private sources: AudioBufferSourceNode[] | null = null;
  private hand: { angle: number; time: number; moved: number; speed: number } | null = null;
  private read = 0;
  private listeners = new Set<() => void>();

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => void this.listeners.delete(fn);
  };
  status = (): "off" | "loading" | "on" => (this.busy ? "loading" : this.playing ? "on" : "off");
  /** Also true while the record slows down after a pause. */
  get sounding() {
    return this.playing || this.ramp !== null;
  }
  private changed() {
    for (const fn of this.listeners) fn();
  }

  private async prepare() {
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.72;
    const out = ctx.createGain();
    out.gain.value = this.behind ? QUIET : LOUD;
    const limiter = ctx.createDynamicsCompressor();
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = this.behind ? 2600 : 18000;
    const faders: [GainNode, GainNode] = [ctx.createGain(), ctx.createGain()];
    const platter = ctx.createGain(); // only the record, not the pads
    for (const f of faders) f.connect(platter);
    platter.connect(out);
    out.connect(limiter).connect(analyser).connect(lowpass).connect(ctx.destination);
    const forward = await Promise.all([render("drums"), render("chords")]);
    const backward = forward.map((b) => {
      const copy = ctx.createBuffer(2, b.length, b.sampleRate);
      for (let i = 0; i < 2; i++)
        copy.copyToChannel(Float32Array.from(b.getChannelData(i)).reverse(), i);
      return copy;
    });
    this.graph = { ctx, analyser, out, platter, lowpass, faders, forward, backward };
    this.setMix(this.mix);
  }

  toggle = async () => {
    if (this.busy) return;
    this.busy = true;
    this.changed();
    try {
      if (!this.graph) await this.prepare();
      await this.graph!.ctx.resume();
      if (this.cancelled) return;
      this.playing = !this.playing;
      if (this.playing && !this.position) this.spin(1);
      else this.motor(this.playing);
    } finally {
      this.busy = false;
      this.cancelled = false;
      this.changed();
    }
  };

  /** Soft and a little muffled while the visitor reads a project, and back to full in the story and AikoOS. */
  background(on: boolean) {
    if (on === this.behind) return;
    this.behind = on;
    if (!this.graph) return;
    const { ctx, out, lowpass } = this.graph;
    // also while paused, so the next play has the right sound
    out.gain.setTargetAtTime(on ? QUIET : LOUD, ctx.currentTime, 0.25);
    lowpass.frequency.setTargetAtTime(on ? 2600 : 18000, ctx.currentTime, 0.25);
    this.setMix(this.mix); // the story may have faded the drums
  }

  /** Silence, even while the music is still being made. */
  stop() {
    this.cancelled = this.busy;
    if (this.playing) void this.toggle();
  }

  setMix(v: number) {
    this.mix = v;
    if (!this.graph) return;
    const { ctx, faders } = this.graph;
    faders[0].gain.setTargetAtTime(clamp((1 - v) * 2), ctx.currentTime, 0.02);
    faders[1].gain.setTargetAtTime(clamp(v * 2), ctx.currentTime, 0.02);
  }

  /** The story opens and closes the filter. `drums` fades the beat out before the drop. */
  setTone(cutoff: number, drums = 1) {
    if (!this.graph || !this.playing) return;
    const { ctx, lowpass, faders } = this.graph;
    lowpass.frequency.setTargetAtTime(cutoff, ctx.currentTime, 0.04);
    faders[0].gain.setTargetAtTime(clamp((1 - this.mix) * 2) * drums, ctx.currentTime, 0.03);
  }

  /** Call once per frame while something shows the record or the levels. */
  tick(now: number) {
    if (!this.graph || now === this.read) return;
    this.read = now;
    if (this.hand && now - this.hand.moved > 60 && this.rate) this.spin(0);
    this.sync();
    if (this.sounding) this.graph.analyser.getByteFrequencyData(this.levels);
  }

  /** Position inside the current beat, 0 to 1. */
  get phase() {
    return (this.position / BEAT) % 1;
  }

  private sync() {
    const t = this.graph!.ctx.currentTime;
    let moved = this.rate * (t - this.since);
    if (this.ramp) {
      const until = Math.min(t, this.ramp.end);
      const before = Math.min(this.since, until);
      moved = ((this.rateAt(before) + this.rateAt(until)) / 2) * (until - before);
      moved += this.rate * (t - Math.max(until, this.since));
    }
    this.position = wrap(this.position + moved, LENGTH);
    this.angle += moved * TURN;
    this.since = t;
  }

  private rateAt(t: number) {
    if (!this.ramp) return this.rate;
    const { from, to, start, end } = this.ramp;
    return lerp(from, to, clamp((t - start) / (end - start)));
  }

  /** The start and stop button: the record needs a moment to change speed, so the pitch slides with it. */
  private motor(on: boolean) {
    const { ctx, platter } = this.graph!;
    const now = ctx.currentTime;
    const from = Math.max(0, this.rateAt(now));
    if (!this.sources || this.direction < 0) {
      if (!on) return this.spin(0);
      this.spin(0.001);
    }
    this.sync();
    clearTimeout(this.rest);
    const to = on ? 1 : 0;
    const end = now + Math.max(0.05, (on ? START : BRAKE) * Math.abs(to - from));
    this.ramp = { from, to, start: now, end };
    this.rate = to;
    for (const { playbackRate } of this.sources!) {
      playbackRate.cancelScheduledValues(now);
      playbackRate.setValueAtTime(from, now);
      playbackRate.linearRampToValueAtTime(to, end);
    }
    const loud = platter.gain.value;
    platter.gain.cancelScheduledValues(now);
    platter.gain.setValueAtTime(loud, now);
    if (on) platter.gain.linearRampToValueAtTime(1, now + 0.06);
    else {
      platter.gain.setValueAtTime(loud, now + (end - now) * 0.5);
      platter.gain.linearRampToValueAtTime(0, end);
    }
    this.rest = setTimeout(() => this.spin(to), (end - now) * 1000 + 40);
  }

  private spin(rate: number) {
    if (!this.graph) return;
    this.sync();
    clearTimeout(this.rest);
    const { ctx, platter, faders, forward, backward } = this.graph;
    if (this.ramp) {
      this.ramp = null;
      this.sources?.forEach((s) => s.playbackRate.cancelScheduledValues(ctx.currentTime));
    }
    if (rate && platter.gain.value < 1) {
      platter.gain.cancelScheduledValues(ctx.currentTime);
      platter.gain.setValueAtTime(1, ctx.currentTime);
    }
    const direction = rate < 0 ? -1 : 1;
    if (!rate) {
      this.sources?.forEach((s) => s.stop());
      this.sources = null;
    } else if (direction !== this.direction || !this.sources) {
      this.sources?.forEach((s) => s.stop());
      this.direction = direction;
      this.sources = faders.map((fader, i) => {
        const s = ctx.createBufferSource();
        s.buffer = (direction < 0 ? backward : forward)[i];
        s.loop = true;
        s.playbackRate.value = Math.abs(rate);
        s.connect(fader);
        s.start(0, direction < 0 ? LENGTH - this.position : this.position);
        return s;
      });
    } else {
      for (const s of this.sources)
        s.playbackRate.setTargetAtTime(Math.abs(rate), ctx.currentTime, 0.008);
    }
    this.rate = rate;
  }

  // ---------- a hand on the record
  grab(angle: number, time: number) {
    this.hand = { angle, time, moved: performance.now(), speed: 0 };
    this.spin(0);
  }
  drag(angle: number, time: number) {
    const hand = this.hand;
    if (!hand) return;
    const raw = angle - hand.angle;
    const delta = Math.atan2(Math.sin(raw), Math.cos(raw));
    const dt = Math.max(4, time - hand.time) / 1000;
    Object.assign(hand, { angle, time, moved: performance.now() });
    if (!this.graph) {
      this.angle += delta;
      return;
    }
    hand.speed = lerp(hand.speed, clamp(delta / dt / TURN, -6, 6), 0.6);
    this.spin(Math.abs(hand.speed) < 0.03 ? 0 : hand.speed);
  }
  release = () => {
    if (!this.hand) return;
    this.hand = null;
    this.spin(this.playing ? 1 : 0);
  };

  /** The four pads: stab, laser, toms, sparkle. */
  hit(pad: number) {
    if (!this.graph) return void this.toggle();
    const { ctx, out } = this.graph;
    const t = ctx.currentTime;
    const tone = (
      from: number,
      to: number,
      length: number,
      type: OscillatorType,
      gain: number,
      at = 0,
    ) => {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, t + at);
      osc.frequency.exponentialRampToValueAtTime(to, t + at + length);
      amp.gain.setValueAtTime(gain, t + at);
      amp.gain.exponentialRampToValueAtTime(0.001, t + at + length);
      osc.connect(amp).connect(out);
      osc.start(t + at);
      osc.stop(t + at + length);
    };
    if (pad === 0) for (const n of [65, 68, 72]) tone(hz(n), hz(n), 0.5, "sawtooth", 0.13);
    if (pad === 1) tone(2400, 90, 0.32, "square", 0.12);
    if (pad === 2)
      for (let k = 0; k < 6; k++) tone(330, 120, 0.09, "triangle", 0.5, (k * BEAT) / 4);
    if (pad === 3)
      for (const n of [77, 80, 84, 89]) tone(hz(n), hz(n) * 1.003, 0.7, "triangle", 0.14);
  }
}

export const deck = new Deck();
