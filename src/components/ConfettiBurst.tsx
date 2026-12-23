import { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  onComplete: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: 'patch' | 'star' | 'dot';
  alpha: number;
}

const THEME_COLORS = [
  '#f6c677', // warm honey
  '#ffe0a3', // butter cream
  '#f4a482', // soft peach
  '#9edbb9', // sage mint
  '#8ecae6', // cozy sky
  '#fcf5e8', // stitch cream
  '#e8b4f8', // twilight lilac
];

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function ConfettiBurst({ active, onComplete }: ConfettiBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.scale(dpr, dpr);

    const shapes: Particle['shape'][] = ['patch', 'patch', 'star', 'dot'];
    const particles: Particle[] = [];

    // Launch two cozy fountains from left & right + gentle top sparkle shower
    for (let i = 0; i < 72; i++) {
      const fromSide = i < 44;
      const isLeft = i % 2 === 0;
      const x = fromSide
        ? isLeft
          ? width * 0.14
          : width * 0.86
        : width * (0.1 + Math.random() * 0.8);
      const y = fromSide ? height * 0.46 : height * (0.04 + Math.random() * 0.18);
      const vx = fromSide
        ? (isLeft ? 1 : -1) * (2.2 + Math.random() * 4.8)
        : (Math.random() - 0.5) * 2.4;
      const vy = fromSide ? -(5.2 + Math.random() * 5.8) : 0.8 + Math.random() * 2.2;

      particles.push({
        x,
        y,
        vx,
        vy,
        size: 5 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        color: THEME_COLORS[i % THEME_COLORS.length],
        shape: shapes[i % shapes.length],
        alpha: 1,
      });
    }

    const start = performance.now();
    const duration = 3600;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);

      const fadeStart = duration * 0.65;
      const globalFade =
        elapsed > fadeStart ? Math.max(0, 1 - (elapsed - fadeStart) / (duration - fadeStart)) : 1;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16; // soft gravity
        p.vx *= 0.992;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha * globalFade;
        ctx.fillStyle = p.color;

        if (p.shape === 'patch') {
          const w = p.size * 1.45;
          const h = p.size * 0.9;
          ctx.beginPath();
          ctx.roundRect(-w / 2, -h / 2, w, h, 3);
          ctx.fill();
          ctx.strokeStyle = 'rgba(28, 34, 60, 0.55)';
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 2]);
          ctx.stroke();
        } else if (p.shape === 'star') {
          drawStar(ctx, p.size * 0.95);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, onComplete]);

  if (!active) return null;

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
