let audioCtx = null;
let sirenInterval = null;
let anthemTimer = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playEbsSiren() {
  stopEbsSiren();
  const ctx = getCtx();
  if (!ctx) return;

  const triggerPulse = () => {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.linearRampToValueAtTime(980, now + 0.35);
      osc.frequency.linearRampToValueAtTime(620, now + 0.7);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.76);
    } catch {
      // ignore audio context block
    }
  };

  triggerPulse();
  sirenInterval = setInterval(triggerPulse, 950);
}

export function stopEbsSiren() {
  if (sirenInterval) {
    clearInterval(sirenInterval);
    sirenInterval = null;
  }
}

export function playNotifyBeep() {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1174, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  } catch {
    // ignore
  }
}

// Ceremonial synthesized imperial fanfare fallback when admin hasn't uploaded an MP3 anthem URL yet
const CE_MELODY = [261.63, 329.63, 392.0, 523.25, 493.88, 392.0, 440.0, 523.25];
const WE_MELODY = [220.0, 261.63, 329.63, 440.0, 415.3, 329.63, 392.0, 440.0];

export function playAnthemSynth(empireCode = 'CE', volume = 0.4) {
  stopAnthemSynth();
  const ctx = getCtx();
  if (!ctx) return;
  const notes = empireCode === 'WE' ? WE_MELODY : CE_MELODY;
  let step = 0;

  const playNote = () => {
    try {
      const now = ctx.currentTime;
      const freq = notes[step % notes.length];
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = empireCode === 'WE' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      const vol = Math.max(0.02, Math.min(0.25, volume * 0.22));
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
      step += 1;
    } catch {
      // ignore
    }
  };

  playNote();
  anthemTimer = setInterval(playNote, 780);
}

export function stopAnthemSynth() {
  if (anthemTimer) {
    clearInterval(anthemTimer);
    anthemTimer = null;
  }
}
