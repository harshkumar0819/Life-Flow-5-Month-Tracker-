/**
 * Synthesizes a very soft, original paper page-turn rustle using the Web Audio API.
 * - Zero copyrighted audio files, zero network requests, works fully offline.
 * - Never throws when AudioContext is unavailable or blocked by autoplay rules.
 * - Plays only when explicitly enabled by the user (OFF by default).
 */
export function playPageTurnSound(
  direction: 'next' | 'prev',
  enabled: boolean
): boolean {
  if (!enabled || typeof window === 'undefined') return false;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  if (!AudioCtx) return false;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const durationSec = 0.22;
    const sampleCount = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Subtle paper fiber noise shaped smoothly so it never clicks or pops
    for (let i = 0; i < sampleCount; i++) {
      const t = i / sampleCount;
      const env = Math.sin(t * Math.PI) * (1 - t * 0.35);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.1, ctx.currentTime);
    if (direction === 'next') {
      filter.frequency.setValueAtTime(950, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(2100, ctx.currentTime + 0.14);
      filter.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + durationSec);
    } else {
      filter.frequency.setValueAtTime(1850, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1000, ctx.currentTime + 0.15);
      filter.frequency.exponentialRampToValueAtTime(750, ctx.currentTime + durationSec);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start();
    source.stop(ctx.currentTime + durationSec);

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, Math.round((durationSec + 0.12) * 1000));

    return true;
  } catch {
    return false;
  }
}
