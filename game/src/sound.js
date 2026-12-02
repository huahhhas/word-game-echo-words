// Tiny sounds, made with the Web Audio API — no audio files, no network. Sounds start only
// after the player first interacts, so a silent screenshot run stays silent.
let audio = null;

function context() {
  if (audio === null) {
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      audio = Ctor ? new Ctor() : false;
    } catch {
      audio = false;
    }
  }
  return audio || null;
}

function blip(frequency, seconds, type, volume) {
  const ctx = context();
  if (ctx === null) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.type = type;
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    tone.connect(gain).connect(ctx.destination);
    tone.start();
    tone.stop(ctx.currentTime + seconds);
  } catch {
    // Sound is garnish: a browser that refuses it still plays the game.
  }
}

/** A bright two-note chime for a word that lands. */
export function playAccept() {
  blip(660, 0.12, 'sine', 0.12);
  window.setTimeout(() => blip(880, 0.16, 'sine', 0.12), 70);
}

/** A low buzz for a word that does not land. */
export function playReject() {
  blip(160, 0.2, 'square', 0.06);
}

/** A tick when the clock runs under ten seconds. */
export function playTick() {
  blip(990, 0.05, 'sine', 0.05);
}

/** A little fanfare for the end of the round. */
export function playOver() {
  blip(523, 0.14, 'sine', 0.1);
  window.setTimeout(() => blip(659, 0.14, 'sine', 0.1), 120);
  window.setTimeout(() => blip(784, 0.24, 'sine', 0.1), 240);
}
