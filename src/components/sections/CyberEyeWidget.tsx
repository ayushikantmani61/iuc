import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Code2, Box, Film } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';
import { audioEngine } from '../../audio/AudioEngine';

type EyeMode = 'code' | '3d' | 'video';

const CODE_CHARS = ' .:-=+*<>/01{}[]#♡@';

/**
 * Interactive 3D Cyber Eyeball that tracks pointer movement and pulses with neon rings.
 */
const CyberEye3D: React.FC<{ mouse: { x: number; y: number } }> = ({ mouse }) => {
  const eyeGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const pupilRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (eyeGroupRef.current) {
      const targetRotY = mouse.x * 0.55 + Math.sin(t * 0.9) * 0.08;
      const targetRotX = -mouse.y * 0.4 + Math.cos(t * 0.7) * 0.06;
      eyeGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        eyeGroupRef.current.rotation.y,
        targetRotY,
        Math.min(1, delta * 6)
      );
      eyeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        eyeGroupRef.current.rotation.x,
        targetRotX,
        Math.min(1, delta * 6)
      );
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.9;
      outerRingRef.current.rotation.x = Math.sin(t * 1.1) * 0.35;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 1.4;
      innerRingRef.current.rotation.y = Math.cos(t * 1.3) * 0.35;
    }
    if (pupilRef.current) {
      const pulse = 1 + Math.sin(t * 3.5) * 0.14;
      pupilRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <group>
      <ambientLight intensity={0.7} color="#9EFF6E" />
      <pointLight position={[3, 3, 4]} intensity={6} color="#FF3D9A" />
      <pointLight position={[-3, -2, 3]} intensity={5} color="#9EFF6E" />

      {/* Tracking Eyeball Core */}
      <group ref={eyeGroupRef}>
        {/* Sclera Shell (Wireframe + Solid Inner) */}
        <mesh>
          <sphereGeometry args={[1.05, 24, 24]} />
          <meshStandardMaterial color="#0f1d10" roughness={0.25} metalness={0.5} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.07, 16, 16]} />
          <meshBasicMaterial color="#9EFF6E" wireframe transparent opacity={0.24} />
        </mesh>

        {/* Glowing Cyber Iris */}
        <mesh position={[0, 0, 0.98]}>
          <ringGeometry args={[0.28, 0.56, 36]} />
          <meshStandardMaterial
            color="#9EFF6E"
            emissive="#9EFF6E"
            emissiveIntensity={1.6}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Pink Cyber Accent Ring */}
        <mesh position={[0, 0, 1.0]}>
          <ringGeometry args={[0.56, 0.62, 36]} />
          <meshStandardMaterial
            color="#FF3D9A"
            emissive="#FF3D9A"
            emissiveIntensity={2.2}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Dilating Pupil */}
        <mesh ref={pupilRef} position={[0, 0, 1.01]}>
          <circleGeometry args={[0.26, 32]} />
          <meshBasicMaterial color="#050a05" />
        </mesh>
      </group>

      {/* Orbiting HUD Scanner Rings */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[1.55, 0.028, 12, 48]} />
        <meshStandardMaterial color="#9EFF6E" emissive="#9EFF6E" emissiveIntensity={1.8} />
      </mesh>
      <mesh ref={innerRingRef}>
        <torusGeometry args={[1.34, 0.022, 12, 48]} />
        <meshStandardMaterial color="#FF3D9A" emissive="#FF3D9A" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
};

export const CyberEyeWidget: React.FC = () => {
  const [mode, setMode] = useState<EyeMode>('code');
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [webglOk, setWebglOk] = useState(true);

  const displayCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('webgl2')) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  // Ensure the video starts playing when mounted in code or video mode
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (mode === 'code' || mode === 'video') {
      void v.play().catch(() => {
        // Autoplay fallback handled by procedural ASCII eye
      });
    }
  }, [mode]);

  // Real-time ASCII / Code-Format Video Renderer
  useEffect(() => {
    if (mode !== 'code') return;

    const canvas = displayCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const sampleCanvas = document.createElement('canvas');
    const cols = 64;
    const rows = 28;
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let rafId = 0;
    let tick = 0;

    const renderFrame = () => {
      tick += 0.05;
      const w = (canvas.width = canvas.offsetWidth || 340);
      const h = (canvas.height = canvas.offsetHeight || 190);

      ctx.fillStyle = '#071008';
      ctx.fillRect(0, 0, w, h);

      const cellW = w / cols;
      const cellH = h / rows;
      ctx.font = `bold ${Math.max(8, Math.floor(cellH * 0.95))}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'top';

      const vid = videoRef.current;
      const hasVideo = Boolean(vid && vid.readyState >= 2 && sampleCtx);

      if (hasVideo && vid && sampleCtx) {
        sampleCtx.drawImage(vid, 0, 0, cols, rows);
        const pixels = sampleCtx.getImageData(0, 0, cols, rows).data;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = (r * cols + c) * 4;
            const red = pixels[idx];
            const green = pixels[idx + 1];
            const blue = pixels[idx + 2];
            const luma = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;

            if (luma < 0.08) continue;

            const charIdx = Math.min(
              CODE_CHARS.length - 1,
              Math.floor(luma * (CODE_CHARS.length - 1))
            );
            const ch = CODE_CHARS[charIdx];
            if (ch === ' ') continue;

            // Highlight pink/magenta areas in Hot Pink, bright glints in Soft White, rest in CRT Green
            const isPinkish = red > green + 28 && red > 110;
            if (luma > 0.88) {
              ctx.fillStyle = '#FFF8FC';
            } else if (isPinkish) {
              ctx.fillStyle = '#FF3D9A';
            } else if (blue > red + 25 && luma > 0.35) {
              ctx.fillStyle = '#D9B8FF';
            } else {
              ctx.fillStyle = `rgba(158, 255, 110, ${0.42 + luma * 0.58})`;
            }

            ctx.fillText(ch, c * cellW, r * cellH);
          }
        }
      } else {
        // Procedural vibing coding-eye fallback while video buffers
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = (c / cols - 0.5) * 2;
            const ny = (r / rows - 0.5) * 2;
            const dist = Math.sqrt(nx * nx + ny * ny * 1.6);
            const wave = Math.sin(dist * 7 - tick * 3) * 0.5 + 0.5;
            if (dist < 0.92 && wave > 0.28) {
              const ch = CODE_CHARS[Math.floor(wave * (CODE_CHARS.length - 1))];
              ctx.fillStyle = dist < 0.28 ? '#FF3D9A' : '#9EFF6E';
              ctx.fillText(ch, c * cellW, r * cellH);
            }
          }
        }
      }

      // Subtle CRT scan beam
      const beamY = ((tick * 42) % (h + 24)) - 12;
      ctx.fillStyle = 'rgba(158, 255, 110, 0.14)';
      ctx.fillRect(0, beamY, w, 4);

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [mode]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouse({ x: nx, y: ny });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setMouse({ x: 0, y: 0 })}
      className="rounded-xl border-2 border-[#9EFF6E] bg-[#0c140c] p-4 text-[#9EFF6E] shadow-[6px_6px_0px_#9EFF6E] transition-transform duration-200"
      style={{
        transform: `perspective(800px) rotateX(${-mouse.y * 4}deg) rotateY(${mouse.x * 5}deg)`,
      }}
    >
      {/* Top CRT Header + Mode Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9EFF6E]/40 pb-2.5 font-mono-tech text-[10px]">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF3D9A]" />
          <span>&gt; EYE_PORTAL.SYS</span>
        </div>

        <div className="flex items-center gap-1">
          {(
            [
              { id: 'code' as const, label: 'CODE_EYE', icon: Code2 },
              { id: '3d' as const, label: '3D_GL', icon: Box },
              { id: 'video' as const, label: 'MP4', icon: Film },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-cursor="button"
                onClick={() => {
                  audioEngine.playClick();
                  setMode(tab.id);
                }}
                className={`flex items-center gap-1 rounded border px-1.5 py-0.5 font-pixel text-[8px] transition ${
                  active
                    ? 'border-[#9EFF6E] bg-[#9EFF6E] text-[#0c140c]'
                    : 'border-[#9EFF6E]/40 bg-[#122012] text-[#9EFF6E] hover:border-[#FF3D9A] hover:text-[#FF76B7]'
                }`}
              >
                <Icon className="h-2.5 w-2.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Hidden/Shared Video Source for CODE_EYE & MP4 modes */}
      <video
        ref={videoRef}
        src={PORTFOLIO_CONFIG.identity.eyePortalVideo}
        autoPlay
        loop
        muted
        playsInline
        className={
          mode === 'video'
            ? 'my-3 aspect-video w-full rounded-lg border border-[#9EFF6E]/50 object-cover'
            : 'pointer-events-none absolute h-px w-px opacity-0'
        }
        aria-label="Animated cyber eye diving into sakura waterfall world"
      />

      {/* Mode 1: Real-Time Coding-Format Video Canvas */}
      {mode === 'code' && (
        <div className="relative my-3 overflow-hidden rounded-lg border border-[#9EFF6E]/50 bg-[#071008]">
          <canvas
            ref={displayCanvasRef}
            className="block aspect-video w-full"
            aria-label="Live coding-format ASCII rendering of animated cyber eye video"
          />
          <span className="pointer-events-none absolute bottom-1.5 right-2 rounded bg-[#0c140c]/85 px-1.5 py-0.5 font-mono-tech text-[9px] text-[#FF76B7]">
            ASCII // LIVE_SHADER
          </span>
        </div>
      )}

      {/* Mode 2: Interactive 3D Animated Eyeball */}
      {mode === '3d' && (
        <div className="relative my-3 aspect-video w-full overflow-hidden rounded-lg border border-[#9EFF6E]/50 bg-[#071008]">
          {webglOk ? (
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 3.6], fov: 45 }}>
              <color attach="background" args={['#071008']} />
              <CyberEye3D mouse={mouse} />
            </Canvas>
          ) : (
            <div className="flex h-full items-center justify-center font-pixel text-xs text-[#9EFF6E]">
              3D EYE READY
            </div>
          )}
          <span className="pointer-events-none absolute bottom-1.5 right-2 rounded bg-[#0c140c]/85 px-1.5 py-0.5 font-mono-tech text-[9px] text-[#9EFF6E]">
            MOVE CURSOR TO TRACK
          </span>
        </div>
      )}

      {/* Status Readout */}
      <p className="font-mono-tech text-[11px] leading-relaxed">
        &gt; MODE: {mode === 'code' ? 'VIBING_CODE_MATRIX' : mode === '3d' ? '3D_CYBER_IRIS' : 'SAKURA_DIVE.MP4'} <br />
        &gt; STATUS: CURIOUS &amp; EXPERIMENTING._
      </p>
    </div>
  );
};
