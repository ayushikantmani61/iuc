import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { Volume2, VolumeX, FastForward, Sparkles, Code2, Box, Film } from 'lucide-react';
import { audioEngine } from '../../audio/AudioEngine';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';

export type IntroPhase = 'gate' | 'eye' | 'reveal';
type IntroVisualMode = 'hybrid' | 'code' | 'cinema';

interface IntroSceneProps {
  onComplete: () => void;
}

const EYE_FRAMES = 24; // Pure pink collage eye frames (before waterfall/mountain)
const FPS = 24;
const CODE_CHARS = ' .:-=+*<>/01{}[]#♡@';

function getFrameUrl(index: number): string {
  const num = String(Math.min(EYE_FRAMES, Math.max(1, index))).padStart(3, '0');
  return `./images/intro-frames/frame_${num}.jpg`;
}

/**
 * Transparent 3D Three.js overlay:
 * - Renders rotating cyber-iris lock-on rings during the eye dive
 * - Drifts 3D pink sakura sparks & stardust toward the camera in parallax
 */
const IntroOverlay3D: React.FC<{
  phase: IntroPhase;
  mouse: { x: number; y: number };
}> = ({ phase, mouse }) => {
  const ringsRef = useRef<THREE.Group>(null);
  const sparksRef = useRef<THREE.Points>(null);

  const sparkCount = 160;
  const sparkPositions = useMemo(() => {
    const arr = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, mouse.x * 0.45, Math.min(1, delta * 3));
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, -mouse.y * 0.3, Math.min(1, delta * 3));
    state.camera.lookAt(0, 0, 0);

    if (ringsRef.current) {
      const targetScale = phase === 'eye' ? 2.45 : phase === 'gate' ? 1.0 : 3.4;
      const curScale = ringsRef.current.scale.x;
      const nextScale = THREE.MathUtils.lerp(curScale, targetScale, Math.min(1, delta * 2.4));
      ringsRef.current.scale.setScalar(nextScale);
      ringsRef.current.visible = phase !== 'reveal' || nextScale < 3.2;
      ringsRef.current.rotation.z += delta * (phase === 'eye' ? 1.5 : 0.35);
      ringsRef.current.rotation.x = Math.sin(t * 0.8) * 0.18 + mouse.y * 0.15;
      ringsRef.current.rotation.y = Math.cos(t * 0.7) * 0.18 + mouse.x * 0.15;
    }

    if (sparksRef.current) {
      const attr = sparksRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const speedMult = phase === 'eye' ? 2.6 : 0.9;
      for (let i = 0; i < sparkCount; i++) {
        let px = attr.getX(i);
        let py = attr.getY(i);
        let pz = attr.getZ(i);

        py -= delta * 0.35;
        px += Math.sin(t * 1.1 + i) * delta * 0.3;
        pz += delta * 0.9 * speedMult;

        if (pz > 6.5 || py < -5.5) {
          px = (Math.random() - 0.5) * 16;
          py = Math.random() * 6 + 1;
          pz = -6 - Math.random() * 5;
        }
        attr.setXYZ(i, px, py, pz);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group>
      <ambientLight intensity={0.8} color="#FFC5DF" />
      <pointLight position={[2, 2, 4]} intensity={5} color="#FF3D9A" />

      <group ref={ringsRef}>
        <mesh>
          <torusGeometry args={[1.65, 0.018, 12, 64]} />
          <meshStandardMaterial color="#FF3D9A" emissive="#FF3D9A" emissiveIntensity={2.2} transparent opacity={0.75} />
        </mesh>
        <mesh rotation={[0.25, 0.35, 0]}>
          <torusGeometry args={[1.98, 0.014, 12, 64]} />
          <meshStandardMaterial color="#9EFF6E" emissive="#9EFF6E" emissiveIntensity={1.8} transparent opacity={0.65} />
        </mesh>
        <mesh rotation={[-0.3, 0.2, 0.5]}>
          <torusGeometry args={[1.32, 0.012, 10, 48]} />
          <meshStandardMaterial color="#D9B8FF" emissive="#D9B8FF" emissiveIntensity={2.0} transparent opacity={0.65} />
        </mesh>
      </group>

      <points ref={sparksRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[sparkPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#FFC5DF" size={0.11} transparent opacity={0.84} sizeAttenuation />
      </points>
    </group>
  );
};

/**
 * Intro Scene:
 * 1. Pure animated pink collage eye (with 3D+Coding-Format ASCII shader)
 * 2. Transitions directly into a cute Pinkish Japanese Editorial Magazine reveal
 *    inspired by the Tokyo Night poster layout — with zero waterfall/mountain phase.
 */
export const IntroScene: React.FC<IntroSceneProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<IntroPhase>('gate');
  const [visualMode, setVisualMode] = useState<IntroVisualMode>('hybrid');
  const [framesLoaded, setFramesLoaded] = useState(0);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const asciiCanvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const phaseRef = useRef<IntroPhase>('gate');
  const visualModeRef = useRef<IntroVisualMode>('hybrid');
  const mouseRef = useRef({ x: 0, y: 0 });
  const currentFrameRef = useRef<number>(1);
  const loopDirectionRef = useRef<1 | -1>(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    visualModeRef.current = visualMode;
  }, [visualMode]);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl2') && !c.getContext('webgl')) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }
  }, []);

  // Preload only the 24 pure eye frames
  useEffect(() => {
    let cancelled = false;
    const loadedArr: HTMLImageElement[] = new Array(EYE_FRAMES + 1);
    imagesRef.current = loadedArr;

    let count = 0;
    for (let i = 1; i <= EYE_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = () => {
        if (cancelled) return;
        count += 1;
        setFramesLoaded(count);
      };
      loadedArr[i] = img;
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Dual Canvas Loop: Pure Eye Canvas + Live Coding-Format ASCII Eye Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const asciiCanvas = asciiCanvasRef.current;
    const asciiCtx = asciiCanvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const sampleCanvas = document.createElement('canvas');
    const cols = 92;
    const rows = 44;
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTick = performance.now();
    const frameInterval = 1000 / FPS;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (asciiCanvas && asciiCtx) {
        asciiCanvas.width = window.innerWidth;
        asciiCanvas.height = window.innerHeight;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const drawCoverImage = (
      targetCtx: CanvasRenderingContext2D,
      img: HTMLImageElement,
      cw: number,
      ch: number,
      scaleBoost: number,
      panX: number,
      panY: number
    ) => {
      if (!img.complete || img.naturalWidth === 0) return;

      const imgRatio = img.naturalWidth / img.naturalHeight;
      const viewRatio = cw / ch;

      let drawW = cw;
      let drawH = ch;
      if (viewRatio > imgRatio) {
        drawW = cw;
        drawH = cw / imgRatio;
      } else {
        drawH = ch;
        drawW = ch * imgRatio;
      }

      drawW *= scaleBoost;
      drawH *= scaleBoost;
      const dx = (cw - drawW) / 2 + panX;
      const dy = (ch - drawH) / 2 + panY;

      targetCtx.clearRect(0, 0, cw, ch);
      targetCtx.drawImage(img, dx, dy, drawW, drawH);
    };

    const render = (now: number) => {
      const p = phaseRef.current;
      const mode = visualModeRef.current;

      if (!reducedMotion && now - lastTick >= frameInterval) {
        lastTick = now;
        if (p === 'gate') {
          currentFrameRef.current = 1;
        } else if (p === 'eye') {
          currentFrameRef.current += loopDirectionRef.current;
          if (currentFrameRef.current >= EYE_FRAMES) {
            currentFrameRef.current = EYE_FRAMES;
            loopDirectionRef.current = -1;
          } else if (currentFrameRef.current <= 1) {
            currentFrameRef.current = 1;
            loopDirectionRef.current = 1;
          }
        }
      }

      const idx = Math.min(EYE_FRAMES, Math.max(1, Math.round(currentFrameRef.current)));
      const img = imagesRef.current[idx] || imagesRef.current[1];

      if (img && p !== 'reveal') {
        const diveZoom = p === 'eye' ? 1.14 : 1.03;
        const breath = reducedMotion ? 1.0 : diveZoom + Math.sin(now * 0.0007) * 0.015;
        const panX = reducedMotion ? 0 : -mouseRef.current.x * 16;
        const panY = reducedMotion ? 0 : -mouseRef.current.y * 10;

        drawCoverImage(ctx, img, window.innerWidth, window.innerHeight, breath, panX, panY);

        const showAscii = mode === 'code' || (mode === 'hybrid' && (p === 'gate' || p === 'eye'));

        if (asciiCanvas && asciiCtx && sampleCtx && showAscii && img.complete && img.naturalWidth > 0) {
          const cw = asciiCanvas.width;
          const ch = asciiCanvas.height;
          asciiCtx.clearRect(0, 0, cw, ch);

          const asciiAlpha = mode === 'code' ? 1 : p === 'gate' ? 0.72 : 0.42;

          if (mode === 'code') {
            asciiCtx.fillStyle = '#071008';
            asciiCtx.fillRect(0, 0, cw, ch);
          } else {
            asciiCtx.fillStyle = `rgba(14, 7, 16, ${asciiAlpha * 0.65})`;
            asciiCtx.fillRect(0, 0, cw, ch);
          }

          drawCoverImage(sampleCtx, img, cols, rows, breath, 0, 0);
          const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;

          const cellW = cw / cols;
          const cellH = ch / rows;
          asciiCtx.font = `bold ${Math.max(9, Math.floor(cellH * 0.92))}px "JetBrains Mono", monospace`;
          asciiCtx.textBaseline = 'top';

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const pIdx = (r * cols + c) * 4;
              const red = pixels[pIdx];
              const green = pixels[pIdx + 1];
              const blue = pixels[pIdx + 2];
              const luma = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
              if (luma < 0.09) continue;

              const charIdx = Math.min(
                CODE_CHARS.length - 1,
                Math.floor(luma * (CODE_CHARS.length - 1))
              );
              const char = CODE_CHARS[charIdx];
              if (char === ' ') continue;

              const isPink = red > green + 24 && red > 105;
              asciiCtx.globalAlpha = asciiAlpha * (0.45 + luma * 0.55);
              if (luma > 0.88) {
                asciiCtx.fillStyle = '#FFF8FC';
              } else if (isPink) {
                asciiCtx.fillStyle = '#FF3D9A';
              } else if (blue > red + 22 && luma > 0.35) {
                asciiCtx.fillStyle = '#D9B8FF';
              } else {
                asciiCtx.fillStyle = '#9EFF6E';
              }
              asciiCtx.fillText(char, c * cellW, r * cellH);
            }
          }

          asciiCtx.globalAlpha = asciiAlpha * 0.22;
          const beamY = ((now * 0.12) % (ch + 24)) - 12;
          asciiCtx.fillStyle = '#FF76B7';
          asciiCtx.fillRect(0, beamY, cw, 5);
          asciiCtx.globalAlpha = 1;
        } else if (asciiCtx && asciiCanvas) {
          asciiCtx.clearRect(0, 0, asciiCanvas.width, asciiCanvas.height);
        }
      } else if (asciiCtx && asciiCanvas && p === 'reveal') {
        asciiCtx.clearRect(0, 0, asciiCanvas.width, asciiCanvas.height);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const beginSequence = (withSound: boolean) => {
    if (withSound) {
      void audioEngine.startWithSound();
    } else {
      audioEngine.startSilently();
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setPhase('reveal');
      return;
    }

    currentFrameRef.current = 1;
    loopDirectionRef.current = 1;
    setPhase('eye');

    timersRef.current.push(
      window.setTimeout(() => {
        audioEngine.playDoorSlide();
      }, 650),
      window.setTimeout(() => {
        setPhase('reveal');
        audioEngine.playCopySuccess();
      }, 2100)
    );
  };

  const handleSkip = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    if (!audioEngine.getState().initialized) {
      audioEngine.startSilently();
    }
    audioEngine.playClick();
    onComplete();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    mouseRef.current = { x: nx, y: ny };
    setMouse({ x: nx, y: ny });
  };

  const titleCaseWords = PORTFOLIO_CONFIG.identity.name
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .split(' ');
  const firstName = titleCaseWords[0] || 'Ayushi';
  const restWords = titleCaseWords.slice(1);
  const loadPct = Math.round((framesLoaded / EYE_FRAMES) * 100);

  return (
    <section
      aria-label="Animated Pink Eye to Tokyo Pink Editorial Cover"
      onPointerMove={handlePointerMove}
      className="fixed inset-0 z-50 overflow-hidden bg-[#140715]"
    >
      {/* Layer 1: Pure Pink Eye Canvas */}
      <canvas
        ref={canvasRef}
        className={`block h-full w-full transition-opacity duration-700 ${
          phase === 'reveal' ? 'opacity-15 blur-[2px]' : 'opacity-100'
        }`}
      />

      {/* Layer 2: Live Coding-Format ASCII Eye Overlay */}
      <canvas
        ref={asciiCanvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Layer 3: Transparent 3D Iris Rings & Pink Sakura Sparks */}
      {webglReady && visualMode !== 'cinema' && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <Canvas
            gl={{ alpha: true }}
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 5.2], fov: 48 }}
          >
            <IntroOverlay3D phase={phase} mouse={mouse} />
          </Canvas>
        </div>
      )}

      {/* Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 88% 82% at 50% 48%, rgba(28, 10, 26, 0.16) 0%, rgba(22, 8, 22, 0.62) 72%, rgba(16, 5, 16, 0.92) 100%)',
        }}
      />

      {/* Subtle Film Grain + Scanlines */}
      <div className="film-grain scanlines pointer-events-none absolute inset-0 z-20 opacity-60" />

      {/* Top-Left Visual Mode Switcher (hidden during reveal so editorial masthead shines) */}
      {phase !== 'reveal' && (
        <div className="fixed left-4 top-4 z-50 flex items-center gap-1 rounded-full border border-[#FF76B7]/55 bg-[#1b0b1b]/85 p-1 backdrop-blur-md sm:left-6 sm:top-6">
          {(
            [
              { id: 'hybrid' as const, label: '3D+CODE', icon: Box },
              { id: 'code' as const, label: 'ASCII', icon: Code2 },
              { id: 'cinema' as const, label: 'EYE_HD', icon: Film },
            ]
          ).map((m) => {
            const Icon = m.icon;
            const active = visualMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                data-cursor="button"
                onClick={() => {
                  audioEngine.playClick();
                  setVisualMode(m.id);
                }}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-pixel text-[9px] transition ${
                  active
                    ? 'bg-[#FF76B7] text-[#1b0b1b]'
                    : 'text-[#FFC5DF]/80 hover:text-[#FFF8FC]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Skip Intro Button */}
      <button
        type="button"
        data-cursor="button"
        onClick={handleSkip}
        className="fixed right-4 top-4 z-50 flex items-center gap-1.5 rounded-full border border-[#FFC5DF]/50 bg-[#241323]/85 px-4 py-2 font-mono-tech text-xs font-semibold tracking-wider text-[#FFC5DF] backdrop-blur-md transition hover:border-[#FF3D9A] hover:bg-[#FF3D9A] hover:text-[#FFF8FC] sm:right-6 sm:top-6"
      >
        <span>SKIP INTRO</span>
        <FastForward className="h-3.5 w-3.5" />
      </button>

      {/* PHASE 1: Sound / Entry Gate over the Coding-Format Eye */}
      <AnimatePresence>
        {phase === 'gate' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#140716]/40 p-4 backdrop-blur-[1.5px]"
          >
            <div className="y2k-window-dark relative w-full max-w-md rounded-2xl p-6 text-center sm:p-8">
              <div className="mb-5 flex items-center justify-between border-b border-[#FF76B7]/35 pb-2.5 text-left">
                <span className="font-pixel text-[11px] text-[#FFC5DF]">
                  ★ VISION_01 // EYE_PORTAL.SYS
                </span>
                <span className="font-mono-tech text-[10px] text-[#9EFF6E]">
                  {loadPct < 100 ? `${loadPct}%` : 'READY'}
                </span>
              </div>

              <p className="font-jp text-xs tracking-[0.25em] text-[#D9B8FF]">
                アユシの宇宙へようこそ
              </p>
              <h1 className="mt-2 font-girly-serif text-3xl font-bold italic tracking-wide text-[#FFF8FC] pink-dream-name sm:text-4xl">
                <span className="font-girly-script text-5xl not-italic text-[#FFC5DF] sm:text-6xl">
                  Ayushi&apos;s
                </span>{' '}
                Universe
              </h1>
              <p className="mt-2 font-mono-tech text-xs leading-relaxed text-[#FFC5DF]/85">
                Look through the coding-matrix eye into a pink Tokyo magazine cover. Choose your audio mood to begin.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  data-cursor="button"
                  data-magnetic
                  onClick={() => beginSequence(true)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF3D9A] via-[#FF76B7] to-[#8B4DFF] px-5 py-3.5 font-pixel text-xs text-[#FFF8FC] shadow-[0_0_25px_rgba(255,61,154,0.55)] transition hover:scale-[1.02] hover:brightness-110"
                >
                  <Volume2 className="h-4 w-4" />
                  <span>ENTER WITH SOUND ♪</span>
                </button>
                <button
                  type="button"
                  data-cursor="button"
                  onClick={() => beginSequence(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#FFC5DF]/40 bg-[#2c152b] px-5 py-3 font-mono-tech text-xs text-[#FFC5DF] transition hover:border-[#FF76B7] hover:text-[#FFF8FC]"
                >
                  <VolumeX className="h-4 w-4" />
                  <span>ENTER SILENTLY</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHASE 2: Pure Eye Gaze Dive */}
      <AnimatePresence>
        {phase === 'eye' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute bottom-10 left-0 right-0 z-30 flex flex-col items-center px-4 text-center"
          >
            <div className="rounded-full border border-[#FF76B7]/65 bg-[#1b0b1b]/85 px-5 py-2 backdrop-blur-md">
              <span className="font-mono-tech text-xs tracking-[0.2em] text-[#FFC5DF]">
                ▶ OPENING GAZE // LOCKING ONTO AYUSHI&apos;S WORLD...
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHASE 3: Cute Pinkish Tokyo-Night Editorial Magazine Name Reveal */}
      <AnimatePresence>
        {phase === 'reveal' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0 z-40 overflow-hidden bg-gradient-to-b from-[#2b0c29]/95 via-[#1c081c]/90 to-[#361133]/95 text-[#FFF8FC]"
          >
            {/* Pink-Themed Collage Backdrop */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <img
                src={PORTFOLIO_CONFIG.identity.portraitImage}
                alt=""
                aria-hidden="true"
                className="h-full w-full scale-105 object-cover opacity-40 mix-blend-screen"
              />
              <div className="halftone-pink absolute inset-0 opacity-70" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,_rgba(255,61,154,0.2)_0%,_rgba(28,8,28,0.84)_78%)]" />
            </div>

            {/* Editorial Magazine Layout Shell */}
            <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-between px-4 pb-6 pt-14 sm:px-8 sm:pb-8 sm:pt-14">
              {/* TOP MASTHEAD: Giant Pink Japanese Editorial Banner ("東京夜" Inspo) */}
              <motion.div
                initial={{ opacity: 0, y: -22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="text-center"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FF76B7]/40 pb-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#FFC5DF]">
                  <span>VOL.01 // PINK TOKYO EDITION</span>
                  <span className="hidden sm:inline">アユシの宇宙 • ISSUE 2026</span>
                  <span>MODE: CUTE_CYBER</span>
                </div>

                <div className="relative mt-1 flex items-center justify-center select-none">
                  <span
                    aria-hidden="true"
                    className="font-jp text-4xl font-black tracking-[0.14em] text-transparent sm:text-6xl md:text-7xl"
                    style={{
                      WebkitTextStroke: '1.5px #FF76B7',
                      textShadow: '0 0 28px rgba(255, 61, 154, 0.5)',
                    }}
                  >
                    東京夜・夢
                  </span>
                  <span className="ml-2 rounded-lg border border-[#FFC5DF] bg-[#FF3D9A] px-2 py-0.5 font-pixel text-[9px] text-[#FFF8FC] shadow-[3px_3px_0px_#241323] sm:ml-4 sm:text-[10px]">
                    特集 ♡
                  </span>
                </div>
              </motion.div>

              {/* MIDDLE ROW: Left Vertical Column + Center Cute Name + Right Vertical Column */}
              <div className="relative my-auto flex items-center justify-between gap-4 py-2">
                {/* Left Vertical Magazine Typography Column */}
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="hidden flex-col items-start gap-3 md:flex"
                >
                  <div className="rounded-md border border-[#FF76B7]/60 bg-[#241323]/80 px-2.5 py-1 font-pixel text-[9px] text-[#FFC5DF]">
                    CODE × DESIGN
                  </div>
                  <p
                    className="font-jp text-2xl font-black tracking-[0.25em] text-[#FFC5DF]/80"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    少女創造宇宙
                  </p>
                  <span className="font-mono-tech text-[9px] tracking-widest text-[#D9B8FF]/75">
                    01 // HELLO_WORLD
                  </span>
                </motion.div>

                {/* CENTERPIECE: Cute & Creative Pinkish Name Reveal */}
                <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85, rotate: -3 }}
                    animate={{ opacity: 1, scale: 1, rotate: -2 }}
                    transition={{ delay: 0.15, type: 'spring' }}
                    className="inline-flex items-center gap-2 rounded-full border-2 border-[#FFF8FC] bg-[#FF3D9A] px-4 py-1 font-pixel text-[10px] tracking-widest text-[#FFF8FC] shadow-[4px_4px_0px_#241323] sm:text-xs"
                  >
                    <span>HELLO, WORLD! ♡</span>
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-3 font-mono-tech text-[11px] font-semibold tracking-[0.28em] text-[#FFC5DF] sm:text-xs"
                  >
                    A LITTLE UNIVERSE BELONGING TO...
                  </motion.p>

                  {/* Feminine Calligraphic & Editorial Serif Name Typography */}
                  <div className="relative mt-2">
                    <span className="animate-float-slow pointer-events-none absolute -left-4 -top-5 font-handwritten text-2xl font-bold text-[#FFC5DF] -rotate-12 sm:-left-10 sm:text-3xl">
                      just a girl... &lt;3
                    </span>

                    <h1 className="flex flex-col items-center justify-center leading-none">
                      <motion.span
                        initial={{ opacity: 0, y: 24, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ delay: 0.35, type: 'spring', stiffness: 180, damping: 16 }}
                        className="font-girly-script pink-dream-name bg-gradient-to-r from-[#FFF8FC] via-[#FFC5DF] to-[#FF76B7] bg-clip-text px-5 py-1 text-7xl text-transparent sm:text-8xl md:text-9xl"
                      >
                        {firstName}
                      </motion.span>
                      <span className="-mt-1 flex flex-wrap justify-center gap-x-3 font-girly-serif text-3xl font-bold italic tracking-[0.12em] text-[#FFC5DF] drop-shadow-[0_3px_14px_rgba(255,61,154,0.7)] sm:gap-x-5 sm:text-5xl md:text-6xl">
                        {restWords.map((word, wIdx) => (
                          <motion.span
                            key={wIdx}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.65 + wIdx * 0.14, duration: 0.55 }}
                            className="inline-block whitespace-nowrap"
                          >
                            {word}
                          </motion.span>
                        ))}
                      </span>
                    </h1>
                  </div>

                  {/* Education Badge */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.05 }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border-2 border-[#FFC5DF] bg-[#241323]/85 px-4 py-1.5 font-mono-tech text-xs font-bold text-[#FFF8FC] shadow-[4px_4px_0px_#FF76B7] sm:text-sm"
                  >
                    <Sparkles className="h-4 w-4 text-[#FF76B7]" />
                    <span>{PORTFOLIO_CONFIG.identity.education}</span>
                  </motion.div>

                  {/* Quote */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.25 }}
                    className="mt-4 max-w-xl font-serif-italic text-lg italic text-[#FFC5DF] drop-shadow sm:text-2xl"
                  >
                    &ldquo;{PORTFOLIO_CONFIG.identity.tagline}&rdquo;
                  </motion.p>

                  {/* Cute Pink CTA */}
                  <motion.button
                    type="button"
                    data-cursor="button"
                    data-magnetic
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.45 }}
                    onClick={() => {
                      audioEngine.playDoorSlide();
                      onComplete();
                    }}
                    className="mt-6 rounded-full border-2 border-[#241323] bg-gradient-to-r from-[#FF3D9A] via-[#FF76B7] to-[#FFC5DF] px-8 py-3.5 font-pixel text-xs tracking-wider text-[#241323] shadow-[5px_5px_0px_#FFF8FC] transition hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
                  >
                    [ ENTER MY WORLD ♡ ]
                  </motion.button>
                </div>

                {/* Right Vertical Magazine Typography Column */}
                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 }}
                  className="hidden flex-col items-end gap-3 md:flex"
                >
                  {/* Circular Stamp Seal (like the poster's right stamp) */}
                  <div className="flex h-14 w-14 animate-spin items-center justify-center rounded-full border-2 border-dashed border-[#FF76B7] text-center font-pixel text-[8px] text-[#FFC5DF]" style={{ animationDuration: '14s' }}>
                    AYUSHI★26
                  </div>
                  <p
                    className="font-jp text-2xl font-black tracking-[0.25em] text-[#FF76B7]/85"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    桃色伝説
                  </p>
                  {/* Minimal Pink/White Barcode */}
                  <div className="flex h-7 items-end gap-[2px] rounded bg-[#FFF8FC] px-1.5 py-1">
                    {[2, 1, 3, 1, 2, 3, 1, 2, 1, 3].map((w, i) => (
                      <span key={i} style={{ width: `${w}px` }} className="h-full bg-[#241323]" />
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* BOTTOM CHUNKY MAGAZINE GRAPHIC BLOCKS ("Tokyo Night" Bottom Badges in Pinkish!) */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FF76B7]/35 pt-3"
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-md border-2 border-[#FFF8FC] bg-[#FF3D9A] px-3 py-1 font-pixel text-[10px] text-[#FFF8FC] shadow-[3px_3px_0px_#FFC5DF]">
                    アユシ // 2026
                  </span>
                  <span className="rounded-md border border-[#FFC5DF] bg-[#FFC5DF] px-2.5 py-1 font-mono-tech text-[10px] font-bold text-[#241323]">
                    PINK EDITION
                  </span>
                </div>

                <div className="flex items-center gap-2 font-mono-tech text-[10px] text-[#FFC5DF]/85">
                  <span className="rounded border border-[#D9B8FF]/60 bg-[#8B4DFF]/30 px-2.5 py-1 text-[#FFF8FC]">
                    ANIME × TECH × DESIGN ♡
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
