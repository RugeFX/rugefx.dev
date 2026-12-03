interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Width and height in grid cells. */
  width: number;
  height: number;
  color: string;
  life: number;
}

export interface ConfettiEngine {
  burst: (x: number, y: number, count?: number) => void;
  rain: (count?: number) => void;
  destroy: () => void;
}

// The theme's accents. Pieces are drawn on a coarse grid with no rotation or
// fading, so they read as pixel art rather than paper.
const cell = 3;
const colors = [
  "#7c3aed",
  "#ffc83d",
  "#43d9a0",
  "#6cc7ff",
  "#ff7a59",
  "#ff9fcf",
];

const pick = <T>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export function createConfetti(canvas: HTMLCanvasElement): ConfettiEngine {
  const context = canvas.getContext("2d");
  let particles: Particle[] = [];
  let frame = 0;

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const tick = () => {
    if (!context) return;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter(
      (particle) => particle.life > 0 && particle.y < window.innerHeight + 40,
    );

    for (const particle of particles) {
      particle.vy += 0.28;
      particle.vx *= 0.985;
      particle.vy *= 0.985;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= 1;

      // Pieces blink out at the end instead of fading.
      if (particle.life < 30 && Math.floor(particle.life / 4) % 2 === 0) {
        continue;
      }
      context.fillStyle = particle.color;
      context.fillRect(
        Math.round(particle.x / cell) * cell,
        Math.round(particle.y / cell) * cell,
        particle.width * cell,
        particle.height * cell,
      );
    }

    frame = particles.length ? requestAnimationFrame(tick) : 0;
  };

  const start = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const create = (particle: Partial<Particle>): Particle => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    // Mostly 2x2 squares, with a few single-pixel sparks and 3-pixel strips.
    ...pick([
      { width: 2, height: 2 },
      { width: 2, height: 2 },
      { width: 1, height: 1 },
      { width: 3, height: 1 },
      { width: 1, height: 3 },
    ]),
    color: pick(colors),
    life: 160 + Math.random() * 60,
    ...particle,
  });

  resize();
  window.addEventListener("resize", resize);

  return {
    burst(x, y, count = 70) {
      for (let index = 0; index < count; index++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 9;
        particles.push(
          create({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 5,
          }),
        );
      }
      start();
    },
    rain(count = 220) {
      for (let index = 0; index < count; index++) {
        particles.push(
          create({
            x: Math.random() * window.innerWidth,
            y: -20 - Math.random() * window.innerHeight * 0.6,
            vx: (Math.random() - 0.5) * 2,
            vy: 2 + Math.random() * 3,
            life: 320,
          }),
        );
      }
      start();
    },
    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    },
  };
}
