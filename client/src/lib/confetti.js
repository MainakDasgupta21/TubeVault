import confetti from 'canvas-confetti';

export function celebrate() {
  const colors = ['#7c3aed', '#a78bfa', '#6366f1', '#22c55e'];
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.6 },
    colors,
  });
  setTimeout(() => {
    confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 }, colors });
    confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 }, colors });
  }, 150);
}
