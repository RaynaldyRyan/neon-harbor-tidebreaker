// audio.js - tiny WebAudio synth bleeps, no audio files.
export function createAudioSynth() {
  return { context: null, muted: false };
}

export function ensureAudioContext(synth) {
  if (!synth.context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) synth.context = new AudioCtor();
  }
  if (synth.context && synth.context.state === "suspended") synth.context.resume();
  return synth.context;
}

function playTone(synth, frequency, duration, type, volume, slideTo) {
  if (synth.muted) return;
  const context = ensureAudioContext(synth);
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
}

export function playShootSound(synth) { playTone(synth, 880, 0.07, "square", 0.05, 440); }
export function playHitSound(synth) { playTone(synth, 220, 0.12, "sawtooth", 0.12, 90); }
export function playPickupSound(synth) { playTone(synth, 660, 0.12, "sine", 0.12, 1320); }
export function playExplosionSound(synth) { playTone(synth, 160, 0.3, "sawtooth", 0.16, 40); }
export function playWaveClearSound(synth) { playTone(synth, 523, 0.25, "triangle", 0.12, 1046); }
export function playDashSound(synth) { playTone(synth, 340, 0.14, "sine", 0.08, 720); }

export function toggleMute(synth) {
  synth.muted = !synth.muted;
  return synth.muted;
}
