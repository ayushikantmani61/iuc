import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { motion, useInView } from 'framer-motion';
import * as THREE from 'three';
import { ChevronDown } from 'lucide-react';
import { audioEngine } from '../../audio/AudioEngine';

const SkyDoorwayScene: React.FC<{ active: boolean }> = ({ active }) => {
  const portalRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Points>(null);
  const cityLightsRef = useRef<THREE.Group>(null);

  const starData = useMemo(() => {
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = -Math.random() * 34 + 4;
    }
    return positions;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetZ = active ? 3.8 : 7.8;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, Math.min(1, delta * 0.55));
    state.camera.position.y = Math.sin(t * 0.35) * 0.14;
    state.camera.lookAt(0, 0.2, -6);

    if (portalRef.current) {
      portalRef.current.position.y = Math.sin(t * 0.8) * 0.12;
    }
    if (starsRef.current) {
      starsRef.current.rotation.z += delta * 0.018;
    }
    if (cityLightsRef.current) {
      // Distant pink city lights slowly dim when active
      cityLightsRef.current.position.y = THREE.MathUtils.lerp(
        cityLightsRef.current.position.y,
        active ? -3.4 : -2.2,
        Math.min(1, delta * 0.6)
      );
    }
  });

  return (
    <group>
      <ambientLight intensity={0.35} color="#D9B8FF" />
      <pointLight position={[0, 1.2, -4.5]} intensity={7} color="#FF3D9A" distance={18} />

      {/* Drifting Starry Anime Sky */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starData, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#FFC5DF" size={0.09} transparent opacity={0.9} sizeAttenuation />
      </points>

      {/* Distant Fading Pink City Silhouette Lights */}
      <group ref={cityLightsRef} position={[0, -2.4, -14]}>
        {[-7, -4.5, -2.5, 2.5, 4.8, 7.2].map((x, idx) => (
          <mesh key={idx} position={[x, 0, 0]}>
            <boxGeometry args={[1.1, 2.2 + (idx % 3) * 0.9, 1]} />
            <meshStandardMaterial
              color="#140815"
              emissive="#FF3D9A"
              emissiveIntensity={active ? 0.08 : 0.45}
            />
          </mesh>
        ))}
      </group>

      {/* Radiant Anime Sky Doorway / Portal */}
      <group ref={portalRef} position={[0, 0.2, -6]}>
        {/* Outer Glowing Frame */}
        <mesh position={[-1.25, 0, 0]}>
          <boxGeometry args={[0.14, 3.4, 0.18]} />
          <meshStandardMaterial color="#FFF8FC" emissive="#FF76B7" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[1.25, 0, 0]}>
          <boxGeometry args={[0.14, 3.4, 0.18]} />
          <meshStandardMaterial color="#FFF8FC" emissive="#FF76B7" emissiveIntensity={2.2} />
        </mesh>
        <mesh position={[0, 1.72, 0]}>
          <boxGeometry args={[3.1, 0.16, 0.22]} />
          <meshStandardMaterial color="#FFF8FC" emissive="#FF3D9A" emissiveIntensity={2.6} />
        </mesh>
        <mesh position={[0, 1.38, 0]}>
          <boxGeometry args={[2.65, 0.08, 0.16]} />
          <meshStandardMaterial color="#D9B8FF" emissive="#8B4DFF" emissiveIntensity={2.2} />
        </mesh>

        {/* Inner Luminous Dream Sky Plane */}
        <mesh position={[0, -0.05, -0.05]}>
          <planeGeometry args={[2.35, 3.2]} />
          <meshBasicMaterial color="#FFC5DF" transparent opacity={0.32} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.05, -0.08]}>
          <ringGeometry args={[0.65, 0.72, 48]} />
          <meshBasicMaterial color="#FFF8FC" transparent opacity={0.7} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};

export const FinalChapter: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35, once: false });
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('webgl2')) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  const line1 = 'THE WORLD MAY END...'.split(' ');
  const line2 = "BUT THIS ISN'T MY FINAL CHAPTER.".split(' ');

  return (
    <section
      id="finale"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#241323] via-[#130714] to-[#0a030c] px-5 py-24 text-[#FFF8FC]"
    >
      {/* Cinematic Letterbox Bars */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-20 h-8 bg-black/70 sm:h-11" />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 h-8 bg-black/70 sm:h-11" />

      {/* 3D Starry Doorway Canvas */}
      <div className="absolute inset-0 z-0">
        {webglOk ? (
          <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 7.8], fov: 48 }}>
            <color attach="background" args={['#0d0410']} />
            <fog attach="fog" args={['#0d0410', 8, 28]} />
            <SkyDoorwayScene active={inView} />
          </Canvas>
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_center,_rgba(255,61,154,0.28),_#0a030c_70%)]" />
        )}
      </div>

      {/* Film Grain Overlay */}
      <div className="film-grain scanlines pointer-events-none absolute inset-0 z-10" />

      {/* Quote Content */}
      <div className="relative z-20 mx-auto max-w-4xl text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0.25 }}
          transition={{ duration: 0.7 }}
          className="font-mono-tech text-xs tracking-[0.35em] text-[#D9B8FF]"
        >
          FINALE // 終章・光の扉
        </motion.p>

        {/* Word-by-word Quote Line 1 */}
        <h2 className="mt-8 flex flex-wrap justify-center gap-x-3 gap-y-2 font-editorial text-3xl font-extrabold tracking-tight text-[#FFF8FC] sm:text-5xl md:text-6xl">
          {line1.map((word, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
              animate={
                inView
                  ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, y: 20, filter: 'blur(6px)' }
              }
              transition={{ delay: 0.2 + idx * 0.14, duration: 0.55 }}
            >
              {word}
            </motion.span>
          ))}
        </h2>

        {/* Word-by-word Quote Line 2 */}
        <p className="mt-4 flex flex-wrap justify-center gap-x-2.5 gap-y-2 font-editorial text-2xl font-bold tracking-tight text-[#FFC5DF] sm:text-4xl md:text-5xl">
          {line2.map((word, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
              animate={
                inView
                  ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                  : { opacity: 0, y: 18, filter: 'blur(6px)' }
              }
              transition={{ delay: 0.95 + idx * 0.14, duration: 0.55 }}
              className={word === 'FINAL' || word === 'CHAPTER.' ? 'text-[#FF3D9A] drop-shadow-[0_0_16px_rgba(255,61,154,0.85)]' : ''}
            >
              {word}
            </motion.span>
          ))}
        </p>

        {/* TO BE CONTINUED... */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
          transition={{ delay: 2.0, duration: 0.8 }}
          className="mt-14 inline-flex flex-col items-center gap-5"
        >
          <div className="rounded-full border border-[#FF3D9A]/70 bg-[#241323]/75 px-7 py-2.5 shadow-[0_0_32px_rgba(255,61,154,0.5)] backdrop-blur-md">
            <span className="font-pixel text-sm tracking-[0.28em] text-[#FFC5DF] sm:text-base">
              TO BE CONTINUED...
            </span>
          </div>

          <button
            type="button"
            data-cursor="button"
            onClick={() => {
              audioEngine.playClick();
              document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="group mt-4 flex items-center gap-2 font-mono-tech text-xs tracking-widest text-[#FFC5DF]/80 transition hover:text-[#FF76B7]"
          >
            <span>POST-CREDITS: SEND A HELLO</span>
            <ChevronDown className="h-4 w-4 transition-transform group-hover:translate-y-1" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};
