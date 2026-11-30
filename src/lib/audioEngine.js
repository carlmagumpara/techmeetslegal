/**
 * Tiny Web Audio engine. All effects are synthesised, so the site needs no
 * audio files and nothing is downloaded. The context is created lazily and
 * only resumed after a user gesture (browsers block autoplay otherwise).
 */

let context = null;
let master = null;
let volume = 0.6;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!context) {
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = volume;
    master.connect(context.destination);
  }
  return context;
}

/** Call from the first pointer/key interaction to satisfy autoplay policies. */
export function unlockAudio() {
  const ctx = getContext();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setVolume(value) {
  volume = Math.min(1, Math.max(0, value));
  if (context && master) {
    master.gain.setTargetAtTime(volume, context.currentTime, 0.02);
  }
}

function tone({ frequency, endFrequency, duration, peak, type = 'sine', delay = 0 }) {
  const ctx = getContext();
  if (!ctx || ctx.state === 'suspended') return;

  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + Math.min(0.02, duration / 3));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

/** Short, unobtrusive cues for the different kinds of interaction. */
export function playCue(kind) {
  switch (kind) {
    case 'hover':
      tone({ frequency: 1100, duration: 0.045, peak: 0.035, type: 'sine' });
      break;
    case 'click':
      tone({ frequency: 620, endFrequency: 420, duration: 0.09, peak: 0.09, type: 'triangle' });
      break;
    case 'reveal':
      tone({ frequency: 440, endFrequency: 660, duration: 0.18, peak: 0.07, type: 'sine' });
      tone({ frequency: 660, duration: 0.14, peak: 0.035, type: 'sine', delay: 0.06 });
      break;
    default:
      break;
  }
}
