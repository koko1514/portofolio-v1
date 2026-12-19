/** Quiet TV hiss. It only exists after the visitor asks for it, and fades when a channel comes in. */
export function createHiss() {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 3200;
  filter.Q.value = 0.4;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  return {
    level: (v: number) => void gain.gain.setTargetAtTime(0.004 + v * 0.05, ctx.currentTime, 0.08),
    stop: () => {
      if (ctx.state !== "closed") void ctx.close();
    },
  };
}
export type Hiss = ReturnType<typeof createHiss>;
