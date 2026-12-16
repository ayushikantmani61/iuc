import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';

/**
 * Cute original SVG anime-inspired traveler mascot with floating star & scarf
 * that walks forward along the story path as the user scrolls.
 */
const AnimeTravelerMascot: React.FC<{ stepProgress: number }> = ({ stepProgress }) => {
  const frameBounce = Math.sin(stepProgress * 28) * 3;
  return (
    <div
      style={{ transform: `translateY(${frameBounce}px)` }}
      className="relative flex flex-col items-center select-none"
      aria-hidden="true"
    >
      <div className="mb-1 rounded-full border border-[#241323] bg-[#FFF8FC] px-2 py-0.5 font-pixel text-[9px] text-[#FF3D9A] shadow-sm">
        AYUSHI.CHIBI ♡
      </div>
      <svg width="56" height="64" viewBox="0 0 56 64" className="drop-shadow-[0_6px_12px_rgba(255,61,154,0.45)]">
        {/* Flowing Lavender Scarf */}
        <path d="M18 35 Q8 36 6 43 Q14 44 21 39 Z" fill="#D9B8FF" stroke="#241323" strokeWidth="1.8" />
        {/* Cape / Jacket */}
        <path d="M18 33 L38 33 L42 52 L14 52 Z" fill="#FF76B7" stroke="#241323" strokeWidth="2" />
        {/* Head */}
        <circle cx="28" cy="21" r="13" fill="#FFE6D8" stroke="#241323" strokeWidth="2" />
        {/* Dark Wavy Hair + Bangs */}
        <path
          d="M14 22 C14 10, 42 10, 42 22 C43 16, 40 7, 28 7 C16 7, 13 16, 14 22 Z"
          fill="#241323"
        />
        <path d="M16 18 Q22 23 28 17 Q34 23 40 18 L39 12 L17 12 Z" fill="#241323" />
        {/* Cute Pink Headphones */}
        <path d="M14 20 C14 9, 42 9, 42 20" fill="none" stroke="#FF3D9A" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="13.5" cy="21" r="4" fill="#FFC5DF" stroke="#241323" strokeWidth="1.6" />
        <circle cx="42.5" cy="21" r="4" fill="#FFC5DF" stroke="#241323" strokeWidth="1.6" />
        {/* Anime Eyes */}
        <circle cx="23" cy="22" r="2.1" fill="#241323" />
        <circle cx="33" cy="22" r="2.1" fill="#241323" />
        <circle cx="23.6" cy="21.3" r="0.7" fill="#FFF8FC" />
        <circle cx="33.6" cy="21.3" r="0.7" fill="#FFF8FC" />
        {/* Blush + Smile */}
        <ellipse cx="19.5" cy="24.5" rx="2.2" ry="1.1" fill="#FF76B7" opacity="0.65" />
        <ellipse cx="36.5" cy="24.5" rx="2.2" ry="1.1" fill="#FF76B7" opacity="0.65" />
        <path d="M26 25.5 Q28 27.5 30 25.5" fill="none" stroke="#241323" strokeWidth="1.4" strokeLinecap="round" />
        {/* Boots */}
        <rect x="20" y="52" width="5" height="7" rx="2" fill="#241323" />
        <rect x="31" y="52" width="5" height="7" rx="2" fill="#241323" />
      </svg>
    </div>
  );
};

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
}

export const JourneyTimeline: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollVal, setScrollVal] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 70%', 'end 60%'],
  });

  const mascotTop = useTransform(scrollYProgress, [0, 1], ['4%', '88%']);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => setScrollVal(v));
    return () => unsub();
  }, [scrollYProgress]);

  // Falling sakura petals canvas in the dreamy anime sky
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const petals: Petal[] = Array.from({ length: 34 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: -0.4 - Math.random() * 0.7,
      vy: 0.7 + Math.random() * 1.1,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
    }));

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of petals) {
        p.x += p.vx + Math.sin(p.y * 0.015) * 0.35;
        p.y += p.vy;
        p.rot += p.vRot;

        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -20) p.x = canvas.width + 15;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = 'rgba(255, 197, 223, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative overflow-hidden bg-gradient-to-b from-[#FFC5DF] via-[#D9B8FF] to-[#241323] px-4 py-24 text-[#241323] sm:px-8 lg:py-32"
    >
      {/* Dreamy Sky Stars & Sakura Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full z-0" />

      {/* Decorative Twinkling Anime Stars */}
      <span className="animate-float-slow pointer-events-none absolute left-[10%] top-20 text-3xl text-[#FFF8FC]/80">
        ✦
      </span>
      <span className="animate-float-slow pointer-events-none absolute right-[12%] top-32 text-2xl text-[#FF3D9A]/70">
        ♡
      </span>

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Headline */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#241323] bg-[#FFF8FC]/90 px-4 py-1.5 shadow-[3px_3px_0px_#FF3D9A]">
            <Sparkles className="h-3.5 w-3.5 text-[#FF3D9A]" />
            <span className="font-pixel text-[10px] tracking-widest text-[#241323]">
              SCENE 04 // ANIME STORY TIMELINE
            </span>
          </div>
          <h2 className="mt-5 font-editorial text-4xl font-extrabold tracking-tight text-[#241323] sm:text-6xl">
            THE STORY HAS <span className="text-[#FFF8FC] drop-shadow-[0_3px_0_#FF3D9A]">JUST BEGUN...</span>
          </h2>
          <p className="mt-2 font-jp text-xs font-bold tracking-[0.25em] text-[#241323]/75">
            物語はまだ始まったばかり
          </p>
        </div>

        {/* Vertical Timeline with Walking Mascot */}
        <div className="relative mt-16">
          {/* Center Glowing Path Line */}
          <div className="absolute bottom-0 left-6 top-0 w-1 -translate-x-1/2 rounded-full bg-[#FFF8FC]/55 md:left-1/2" />
          <motion.div
            style={{ scaleY: scrollYProgress, transformOrigin: 'top' }}
            className="absolute bottom-0 left-6 top-0 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#FF3D9A] via-[#8B4DFF] to-[#9EFF6E] md:left-1/2"
          />

          {/* Animated Walking Chibi Traveler Mascot along Path */}
          <motion.div
            style={{ top: mascotTop }}
            className="pointer-events-none absolute left-6 z-30 -translate-x-1/2 -translate-y-1/2 md:left-1/2"
          >
            <AnimeTravelerMascot stepProgress={scrollVal} />
          </motion.div>

          {/* 5 Story Chapters */}
          <div className="space-y-12 sm:space-y-16">
            {PORTFOLIO_CONFIG.timeline.map((item, idx) => {
              const isLeft = idx % 2 === 0;
              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, x: isLeft ? -36 : 36, y: 20 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.6, type: 'spring', stiffness: 120 }}
                  className={`relative flex flex-col md:flex-row ${
                    isLeft ? 'md:justify-start' : 'md:justify-end'
                  }`}
                >
                  <div className="pl-14 md:w-[45%] md:pl-0">
                    <div
                      className={`rounded-3xl border-2 border-[#241323] bg-[#FFF8FC]/92 p-6 shadow-[6px_6px_0px_#241323] backdrop-blur-md transition hover:-translate-y-1`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          style={{ backgroundColor: item.moodColor }}
                          className="rounded-full border border-[#241323] px-3 py-0.5 font-pixel text-[9px] font-bold text-[#241323]"
                        >
                          {item.badge}
                        </span>
                        <span className="font-jp text-[11px] font-bold text-[#8B4DFF]">
                          {item.jpSubtitle}
                        </span>
                      </div>

                      <h3 className="mt-3 font-pixel text-xs tracking-wider text-[#FF3D9A]">
                        {item.chapter}
                      </h3>
                      <p className="mt-1 font-editorial text-2xl font-extrabold text-[#241323]">
                        {item.title}
                      </p>
                      <p className="mt-2 font-mono-tech text-sm leading-relaxed text-[#241323]/85">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
