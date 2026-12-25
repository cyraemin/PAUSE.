import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { audioEngine } from '../../lib/audio';

interface Bubble {
  id: number;
  x: number;
  y: number;
  r: number;
  vy: number;
  wobblePhase: number;
  wobbleSpeed: number;
  color: string;
  highlight: string;
}

interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  color: string;
}

const BUBBLE_COLORS = [
  { color: '#cbbcf6', highlight: '#f4eefc' },
  { color: '#e9a6c6', highlight: '#ffe8f2' },
  { color: '#f6d27a', highlight: '#fff7de' },
  { color: '#99e2d0', highlight: '#e7fcf6' },
  { color: '#93c5fd', highlight: '#e6f2ff' },
];

export function BubblePop({ reducedMotion }: { reducedMotion: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubblesRef = useRef<Bubble[]>([]);
  const particlesRef = useRef<PopParticle[]>([]);
  const nextIdRef = useRef(1);
  const sizeRef = useRef({ width: 760, height: 420 });

  const spawnBubble = (randomY = false): Bubble => {
    const { width, height } = sizeRef.current;
    const palette =
      BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
    const r = 20 + Math.random() * 24;
    return {
      id: nextIdRef.current++,
      x: r + Math.random() * Math.max(40, width - r * 2),
      y: randomY ? Math.random() * height : height + r + Math.random() * 40,
      r,
      vy: reducedMotion ? 0.25 + Math.random() * 0.2 : 0.45 + Math.random() * 0.65,
      wobblePhase: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.015 + Math.random() * 0.018,
      color: palette.color,
      highlight: palette.highlight,
    };
  };

  const popBubbleAt = (index: number) => {
    const bubble = bubblesRef.current[index];
    if (!bubble) return;
    bubblesRef.current.splice(index, 1);
    audioEngine.playBubblePop();

    const count = reducedMotion ? 6 : 14;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 1.2 + Math.random() * 2.4;
      particlesRef.current.push({
        x: bubble.x,
        y: bubble.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 3,
        life: 1,
        color: i % 2 === 0 ? bubble.color : bubble.highlight,
      });
    }
    bubblesRef.current.push(spawnBubble(false));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(280, rect.width);
      const height = Math.max(320, rect.height);
      sizeRef.current = { width, height };
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const b of bubblesRef.current) {
        b.x = Math.min(Math.max(b.r, b.x), Math.max(b.r, width - b.r));
      }
    };
    resize();
    window.addEventListener('resize', resize);

    if (bubblesRef.current.length === 0) {
      bubblesRef.current = Array.from({ length: 14 }, () => spawnBubble(true));
    }

    let rafId = 0;
    const render = () => {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      // Gentle ambient stars inside canvas
      ctx.fillStyle = 'rgba(244, 238, 252, 0.25)';
      ctx.fillRect(42, 38, 2, 2);
      ctx.fillRect(width - 68, 52, 3, 3);
      ctx.fillRect(width * 0.32, height * 0.24, 2, 2);
      ctx.fillRect(width * 0.72, height * 0.72, 2, 2);

      // Keep steady gentle count
      while (bubblesRef.current.length < 14) {
        bubblesRef.current.push(spawnBubble(false));
      }

      for (let i = bubblesRef.current.length - 1; i >= 0; i--) {
        const b = bubblesRef.current[i];
        b.y -= b.vy;
        b.wobblePhase += reducedMotion ? 0 : b.wobbleSpeed;
        const drawX = b.x + Math.sin(b.wobblePhase) * (reducedMotion ? 0 : 12);

        if (b.y + b.r < -20) {
          bubblesRef.current[i] = spawnBubble(false);
          continue;
        }

        // Translucent glowing bubble fill
        const grad = ctx.createRadialGradient(
          drawX - b.r * 0.3,
          b.y - b.r * 0.3,
          b.r * 0.1,
          drawX,
          b.y,
          b.r
        );
        grad.addColorStop(0, `${b.highlight}70`);
        grad.addColorStop(0.58, `${b.color}36`);
        grad.addColorStop(1, `${b.color}66`);

        ctx.beginPath();
        ctx.arc(drawX, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = `${b.highlight}b8`;
        ctx.stroke();

        // Crisp shine droplet
        ctx.beginPath();
        ctx.arc(drawX - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = `${b.highlight}cc`;
        ctx.fill();
      }

      // Pop particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= 0.032;
        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    for (let i = bubblesRef.current.length - 1; i >= 0; i--) {
      const b = bubblesRef.current[i];
      const drawX = b.x + Math.sin(b.wobblePhase) * (reducedMotion ? 0 : 12);
      const dist = Math.hypot(px - drawX, py - b.y);
      if (dist <= b.r + 12) {
        popBubbleAt(i);
        return;
      }
    }
    // Gentle ripple pop even if clicking open sky
    audioEngine.playChime(659.25);
    particlesRef.current.push(
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI * 2 * i) / 6;
        return {
          x: px,
          y: py,
          vx: Math.cos(a) * 1.1,
          vy: Math.sin(a) * 1.1,
          size: 3,
          life: 0.9,
          color: '#fbe4a4',
        };
      })
    );
  };

  const popRandomBubble = () => {
    if (bubblesRef.current.length > 0) {
      const visible = bubblesRef.current
        .map((b, i) => ({ b, i }))
        .filter(({ b }) => b.y > 0 && b.y < sizeRef.current.height);
      const pick =
        visible.length > 0
          ? visible[Math.floor(Math.random() * visible.length)].i
          : 0;
      popBubbleAt(pick);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-lg text-[#fbe4a4]">Bubble Pop</h2>
          <p className="text-sm text-[#c8bde6]">
            Tap or click pastel bubbles whenever you like. No timer, no score—just soft pops.
          </p>
        </div>
        <button
          type="button"
          onClick={popRandomBubble}
          className="pixel-btn-secondary inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#f6d27a]" />
          Pop one
        </button>
      </div>

      <div className="relative overflow-hidden rounded-lg border-2 border-[#634d8c] bg-gradient-to-b from-[#1a1433] via-[#342559] to-[#7d4e6f]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              popRandomBubble();
            }
          }}
          tabIndex={0}
          role="application"
          aria-label="Interactive bubble popping canvas. Press Space or Enter to pop a bubble, or click any floating bubble."
          className="block h-[380px] w-full cursor-pointer touch-none sm:h-[430px]"
        />
      </div>
    </div>
  );
}
