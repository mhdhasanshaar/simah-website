import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  twinkleSpeed: number;
  color: string;
  isDiamond: boolean;
}

const PARTICLE_PALETTE = [
  '216, 162, 52', // SIMAH warm gold #d8a234
  '246, 207, 120', // champagne highlight #f6cf78
  '215, 148, 193', // orchid pink #d794c1
  '151, 37, 135', // SIMAH royal purple #972587
] as const;

export function TestimonialParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let particles: Particle[] = [];

    const seedParticles = (w: number, h: number): Particle[] => {
      const count = w < 640 ? 24 : 44;
      const list: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const isHeroDust = i % 5 === 0;
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -(0.1 + Math.random() * 0.24),
          radius: isHeroDust ? 2.1 + Math.random() * 1.4 : 0.9 + Math.random() * 1.5,
          baseAlpha: isHeroDust ? 0.45 + Math.random() * 0.35 : 0.22 + Math.random() * 0.32,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0009 + Math.random() * 0.0014,
          color: PARTICLE_PALETTE[i % PARTICLE_PALETTE.length],
          isDiamond: i % 7 === 0,
        });
      }
      return list;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        particles = seedParticles(width, height);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx + Math.sin(time * 0.00035 + p.phase) * 0.08;
          p.y += p.vy;

          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
        }

        const pulse = prefersReducedMotion
          ? 0.85
          : 0.55 + 0.45 * Math.sin(time * p.twinkleSpeed + p.phase);
        const alpha = p.baseAlpha * pulse;

        // Soft outer luminous halo
        const glowRadius = p.radius * 4.8;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        grad.addColorStop(0, `rgba(${p.color}, ${(alpha * 0.95).toFixed(3)})`);
        grad.addColorStop(0.4, `rgba(${p.color}, ${(alpha * 0.32).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${p.color}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp starlight core / subtle 4-point diamond glint
        ctx.fillStyle = `rgba(${p.color}, ${Math.min(1, alpha * 1.45).toFixed(3)})`;
        if (p.isDiamond) {
          const s = p.radius * 1.55;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - s * 1.6);
          ctx.lineTo(p.x + s * 0.45, p.y - s * 0.45);
          ctx.lineTo(p.x + s * 1.6, p.y);
          ctx.lineTo(p.x + s * 0.45, p.y + s * 0.45);
          ctx.lineTo(p.x, p.y + s * 1.6);
          ctx.lineTo(p.x - s * 0.45, p.y + s * 0.45);
          ctx.lineTo(p.x - s * 1.6, p.y);
          ctx.lineTo(p.x - s * 0.45, p.y - s * 0.45);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.7, p.radius * 0.45), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
