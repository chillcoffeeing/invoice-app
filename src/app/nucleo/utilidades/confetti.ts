import confetti from 'canvas-confetti';

export function celebrarPago() {
  const colores = ['#4f46e5', '#22c55e', '#f59e0b', '#ffffff'];
  const duracion = 1200;
  const fin = Date.now() + duracion;

  (function ciclo() {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0, y: 0.8 },
      colors: colores,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1, y: 0.8 },
      colors: colores,
    });
    if (Date.now() < fin) requestAnimationFrame(ciclo);
  })();
}
