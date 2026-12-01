export function menuSoundAvailable() {
  return typeof AudioContext !== "undefined" &&
    matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches &&
    !matchMedia("(prefers-reduced-transparency: reduce)").matches &&
    !matchMedia("(prefers-contrast: more)").matches;
}

export async function playMenuSound(context: AudioContext, opening: boolean) {
  if (context.state !== "running") await context.resume();
  if (!menuSoundAvailable() || context.state !== "running") return;

  const duration = 0.065;
  const length = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < length; index++) {
    const time = index / context.sampleRate;
    const envelope = Math.min(1, time / 0.002) * Math.exp(-time / 0.009);
    samples[index] = (Math.random() * 2 - 1) * envelope;
  }

  const noise = context.createBufferSource();
  noise.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = opening ? 1490 : 920;
  const level = context.createGain();
  level.gain.value = 0.09;
  noise.connect(filter).connect(level).connect(context.destination);
  noise.onended = () => {
    noise.disconnect();
    filter.disconnect();
    level.disconnect();
  };
  noise.start();
}
