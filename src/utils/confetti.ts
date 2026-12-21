import confetti from 'canvas-confetti';

/**
 * Triggers a tasteful celebratory confetti burst when a campus item is marked Returned.
 * Automatically skipped when the user prefers reduced motion.
 */
export function triggerReturnConfetti(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  confetti({
    particleCount: 72,
    spread: 68,
    origin: { y: 0.65 },
    colors: ['#4f46e5', '#10b981', '#f59e0b', '#38bdf8', '#ffffff'],
    ticks: 180,
    gravity: 0.95,
    scalar: 0.95,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 38,
      angle: 60,
      spread: 55,
      origin: { x: 0.12, y: 0.72 },
      colors: ['#10b981', '#6366f1', '#fbbf24'],
    });
    confetti({
      particleCount: 38,
      angle: 120,
      spread: 55,
      origin: { x: 0.88, y: 0.72 },
      colors: ['#10b981', '#6366f1', '#fbbf24'],
    });
  }, 160);
}
