import React, { useEffect, useRef, useState } from 'react';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  isHeart: boolean;
}

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isButtonHover, setIsButtonHover] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const coreRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mouseRef = useRef({ x: -100, y: -100 });
  const haloPosRef = useRef({ x: -100, y: -100 });
  const particlesRef = useRef<SparkParticle[]>([]);
  const lastSpawnRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer) return;
    setEnabled(true);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['#FFC5DF', '#FF76B7', '#FF3D9A', '#D9B8FF', '#FFF8FC'];

    const spawnParticles = (x: number, y: number, count: number) => {
      if (reducedMotion) return;
      for (let i = 0; i < count; i++) {
        particlesRef.current.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 1.4,
          vy: (Math.random() - 0.5) * 1.4 - 0.4,
          size: Math.random() * 3.8 + 2.2,
          alpha: 0.9,
          color: palette[Math.floor(Math.random() * palette.length)],
          isHeart: Math.random() > 0.72,
        });
      }
      if (particlesRef.current.length > 55) {
        particlesRef.current.splice(0, particlesRef.current.length - 55);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      let targetX = e.clientX;
      let targetY = e.clientY;

      const el = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const interactive = el?.closest('a, button, [role="button"], [data-cursor]') as HTMLElement | null;

      if (interactive) {
        setIsHovering(true);
        const mode = interactive.getAttribute('data-cursor') || interactive.tagName.toLowerCase();
        setIsButtonHover(mode === 'button' || mode === 'a' || mode === 'card');

        if (interactive.hasAttribute('data-magnetic')) {
          const rect = interactive.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          targetX = e.clientX + (cx - e.clientX) * 0.22;
          targetY = e.clientY + (cy - e.clientY) * 0.22;
        }
      } else {
        setIsHovering(false);
        setIsButtonHover(false);
      }

      mouseRef.current = { x: targetX, y: targetY };

      const dx = targetX - lastSpawnRef.current.x;
      const dy = targetY - lastSpawnRef.current.y;
      if (dx * dx + dy * dy > 190) {
        spawnParticles(targetX, targetY, 2);
        lastSpawnRef.current = { x: targetX, y: targetY };
      }
    };

    const onMouseDown = (e: MouseEvent) => {
      setIsPressed(true);
      spawnParticles(e.clientX, e.clientY, 8);
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 600);
    };

    const onMouseUp = () => setIsPressed(false);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);

    let rafId = 0;
    const render = () => {
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      haloPosRef.current.x += (mx - haloPosRef.current.x) * 0.18;
      haloPosRef.current.y += (my - haloPosRef.current.y) * 0.18;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${haloPosRef.current.x}px, ${haloPosRef.current.y}px, 0) translate(-50%, -50%)`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0.04);

        for (const p of particlesRef.current) {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha *= 0.91;

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = '#FF3D9A';

          if (p.isHeart) {
            ctx.font = `${Math.round(p.size * 2.5)}px serif`;
            ctx.fillText('♡', p.x, p.y);
          } else {
            // 4-point anime sparkle star
            ctx.translate(p.x, p.y);
            ctx.beginPath();
            const r = p.size;
            ctx.moveTo(0, -r * 1.4);
            ctx.quadraticCurveTo(0, 0, r * 1.4, 0);
            ctx.quadraticCurveTo(0, 0, 0, r * 1.4);
            ctx.quadraticCurveTo(0, 0, -r * 1.4, 0);
            ctx.quadraticCurveTo(0, 0, 0, -r * 1.4);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      {/* Click Ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          style={{ left: r.x, top: r.y }}
          className="animate-click-ripple fixed h-10 w-10 rounded-full border-2 border-[#FF3D9A] shadow-[0_0_16px_#FF76B7]"
        />
      ))}

      {/* Smooth Glowing Halo */}
      <div
        ref={haloRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-all duration-200 ${
          isHovering
            ? isButtonHover
              ? 'h-12 w-12 border-[#FF3D9A] bg-[#FF3D9A]/15 shadow-[0_0_24px_rgba(255,61,154,0.6)]'
              : 'h-10 w-10 border-[#FFC5DF] bg-[#FF76B7]/15 shadow-[0_0_18px_rgba(255,118,183,0.5)]'
            : 'h-7 w-7 border-[#FF76B7]/70 bg-transparent shadow-[0_0_12px_rgba(255,118,183,0.35)]'
        } ${isPressed ? 'scale-75' : 'scale-100'}`}
      >
        {isHovering && (
          <div className="relative h-full w-full animate-spin" style={{ animationDuration: '4s' }}>
            <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] text-[#FF3D9A] drop-shadow-[0_0_6px_#FFC5DF]">
              ♡
            </span>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-[#D9B8FF] drop-shadow-[0_0_6px_#8B4DFF]">
              ✦
            </span>
          </div>
        )}
      </div>

      {/* Cute Pink Star/Heart Core */}
      <div
        ref={coreRef}
        className="fixed left-0 top-0 flex items-center justify-center"
      >
        <svg
          width={isHovering ? 20 : 16}
          height={isHovering ? 20 : 16}
          viewBox="0 0 24 24"
          className={`transition-transform duration-150 drop-shadow-[0_0_8px_#FF3D9A] ${
            isPressed ? 'scale-75 rotate-12' : isHovering ? 'scale-110 -rotate-12' : 'scale-100'
          }`}
        >
          {isButtonHover ? (
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="#FF3D9A"
              stroke="#FFF8FC"
              strokeWidth="1.5"
            />
          ) : (
            <path
              d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z"
              fill="#FF76B7"
              stroke="#FFF8FC"
              strokeWidth="1.4"
            />
          )}
        </svg>
      </div>
    </div>
  );
};
