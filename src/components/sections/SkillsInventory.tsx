import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { Box, Cpu, Layers, Sparkles, X } from 'lucide-react';
import { PORTFOLIO_CONFIG, type SkillItem } from '../../config/portfolioConfig';
import { audioEngine } from '../../audio/AudioEngine';

type FilterCategory = 'all' | 'technical' | 'creative';

const InventoryArtifactMesh: React.FC<{
  shape: SkillItem['shape'];
  color: string;
  position: [number, number, number];
  highlighted: boolean;
}> = ({ shape, color, position, highlighted }) => {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * (highlighted ? 1.8 : 0.45);
    ref.current.rotation.x += delta * (highlighted ? 0.9 : 0.2);
    const targetScale = highlighted ? 1.38 : 1;
    ref.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), Math.min(1, delta * 5));
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.8}>
      <mesh ref={ref} position={position}>
        {shape === 'crystal' && <octahedronGeometry args={[0.7, 0]} />}
        {shape === 'cube' && <boxGeometry args={[0.95, 0.95, 0.95]} />}
        {shape === 'prism' && <dodecahedronGeometry args={[0.65, 0]} />}
        {shape === 'orbit' && <torusKnotGeometry args={[0.45, 0.14, 64, 12]} />}
        {shape === 'ribbon' && <torusGeometry args={[0.58, 0.18, 16, 36]} />}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={highlighted ? 1.1 : 0.35}
          metalness={0.55}
          roughness={0.22}
          wireframe={!highlighted && shape === 'cube'}
        />
      </mesh>
    </Float>
  );
};

const InventoryRoom3D: React.FC<{ activeSkill: SkillItem | null }> = ({ activeSkill }) => {
  const artifacts: { pos: [number, number, number]; shape: SkillItem['shape']; color: string; id: string }[] = [
    { pos: [-4.2, 1.8, -4], shape: 'crystal', color: '#FF76B7', id: 'python' },
    { pos: [4.4, 2.1, -5], shape: 'cube', color: '#FFC5DF', id: 'html' },
    { pos: [-3.4, -1.3, -3.5], shape: 'prism', color: '#FF3D9A', id: 'css' },
    { pos: [3.6, -1.2, -3.8], shape: 'orbit', color: '#D9B8FF', id: 'git' },
    { pos: [0, 2.4, -6], shape: 'crystal', color: '#9EFF6E', id: 'ai' },
    { pos: [-5.4, 0.2, -6], shape: 'ribbon', color: '#8B4DFF', id: 'creative-thinking' },
    { pos: [5.4, 0.3, -6], shape: 'prism', color: '#FF76B7', id: 'design' },
  ];

  return (
    <group>
      <ambientLight intensity={0.6} color="#FFC5DF" />
      <pointLight position={[0, 4, 3]} intensity={6} color="#FF3D9A" distance={20} />
      <pointLight position={[-5, -2, 2]} intensity={4} color="#8B4DFF" distance={16} />

      {/* Subtle Neon Perspective Grid Floor */}
      <gridHelper args={[28, 28, '#FF3D9A', '#4b2349']} position={[0, -3.2, -4]} />

      {artifacts.map((art) => (
        <InventoryArtifactMesh
          key={art.id}
          shape={art.shape}
          color={art.color}
          position={art.pos}
          highlighted={activeSkill?.id === art.id}
        />
      ))}
    </group>
  );
};

const SkillCollectibleCard: React.FC<{
  skill: SkillItem;
  isSelected: boolean;
  onHover: (s: SkillItem | null) => void;
  onSelect: (s: SkillItem) => void;
}> = ({ skill, isSelected, onHover, onSelect }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 14, ry: x * 16 });
  };

  return (
    <motion.button
      type="button"
      layout
      data-cursor="card"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        onHover(skill);
      }}
      onMouseLeave={() => {
        setTilt({ rx: 0, ry: 0 });
        onHover(null);
      }}
      onClick={() => {
        audioEngine.playPopup();
        onSelect(skill);
      }}
      style={{
        transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className={`group relative flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all duration-200 ${
        isSelected
          ? 'border-[#FF3D9A] bg-[#361935]/95 shadow-[0_0_28px_rgba(255,61,154,0.55)]'
          : 'border-[#FFC5DF]/30 bg-[#241323]/80 hover:border-[#FF76B7] hover:bg-[#311730]/95 hover:shadow-[0_0_24px_rgba(255,118,183,0.38)]'
      } backdrop-blur-md`}
    >
      {/* Top Row: Rarity + Animated Emblem */}
      <div className="flex items-start justify-between gap-2">
        <span
          style={{ borderColor: skill.accent, color: skill.accent }}
          className="rounded-md border bg-[#190b18] px-2 py-0.5 font-pixel text-[9px] tracking-wider"
        >
          {skill.rarity}
        </span>

        {/* 3D Animated Badge Icon */}
        <div
          style={{
            background: `linear-gradient(135deg, ${skill.accent}, #8B4DFF)`,
          }}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#FFF8FC]/50 text-[#241323] shadow-[0_0_16px_rgba(255,118,183,0.45)] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
        >
          {skill.category === 'technical' ? (
            <Cpu className="h-5 w-5 text-[#FFF8FC]" />
          ) : (
            <Sparkles className="h-5 w-5 text-[#FFF8FC]" />
          )}
        </div>
      </div>

      {/* Name + JP Subtitle */}
      <div className="mt-4">
        <p className="font-mono-tech text-[10px] tracking-wider text-[#D9B8FF]/85">{skill.jpTag}</p>
        <h3 className="mt-1 font-editorial text-lg font-extrabold text-[#FFF8FC] group-hover:text-[#FFC5DF]">
          {skill.name}
        </h3>
      </div>

      {/* Hover Description Reveal */}
      <p className="mt-2.5 font-mono-tech text-xs leading-relaxed text-[#FFC5DF]/80">
        {skill.description}
      </p>

      {/* Bottom Collectible Strip */}
      <div className="mt-4 flex items-center justify-between border-t border-[#FFC5DF]/15 pt-2.5 text-[10px] font-mono-tech text-[#FFC5DF]/70">
        <span className="uppercase">{skill.category}</span>
        <span className="text-[#FF76B7] opacity-75 transition group-hover:opacity-100">
          [ INSPECT ✦ ]
        </span>
      </div>
    </motion.button>
  );
};

export const SkillsInventory: React.FC = () => {
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [hoveredSkill, setHoveredSkill] = useState<SkillItem | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('webgl2')) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  const filteredSkills =
    filter === 'all'
      ? PORTFOLIO_CONFIG.skills
      : PORTFOLIO_CONFIG.skills.filter((s) => s.category === filter);

  const active3DSkill = hoveredSkill ?? selectedSkill;

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-[#1a0b1a] px-4 py-24 text-[#FFF8FC] sm:px-8 lg:py-28"
    >
      {/* Floating Pink 3D Inventory Room Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-85">
        {webglOk ? (
          <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.4, 7.5], fov: 48 }}>
            <color attach="background" args={['#1a0b1a']} />
            <fog attach="fog" args={['#1a0b1a', 7, 19]} />
            <InventoryRoom3D activeSkill={active3DSkill} />
          </Canvas>
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_top,_rgba(255,61,154,0.22),_#1a0b1a_70%)]" />
        )}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Header + Filter Bar */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FF76B7]/60 bg-[#2c152b]/90 px-4 py-1.5 backdrop-blur-md">
              <Box className="h-3.5 w-3.5 text-[#FF3D9A]" />
              <span className="font-pixel text-[10px] tracking-widest text-[#FFC5DF]">
                SCENE 02 // 3D INVENTORY ROOM
              </span>
            </div>
            <h2 className="mt-4 font-editorial text-4xl font-extrabold tracking-tight text-[#FFF8FC] sm:text-5xl">
              MY <span className="text-[#FF76B7]">INVENTORY</span>
            </h2>
            <p className="mt-2 max-w-xl font-mono-tech text-xs leading-relaxed text-[#FFC5DF]/80 sm:text-sm">
              Every skill is a collectible artifact in my toolkit—hover to rotate in 3D or click to inspect.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'ALL ITEMS (10)' },
                { id: 'technical', label: 'TECHNICAL (5)' },
                { id: 'creative', label: 'CREATIVE (5)' },
              ] as const
            ).map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  data-cursor="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setFilter(btn.id);
                  }}
                  className={`rounded-full border-2 px-4 py-2 font-pixel text-[10px] tracking-wider transition ${
                    active
                      ? 'border-[#FFF8FC] bg-[#FF3D9A] text-[#FFF8FC] shadow-[0_0_20px_rgba(255,61,154,0.6)]'
                      : 'border-[#FF76B7]/40 bg-[#241323]/80 text-[#FFC5DF] hover:border-[#FF76B7]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collectible Cards Grid */}
        <motion.div layout className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill) => (
              <SkillCollectibleCard
                key={skill.id}
                skill={skill}
                isSelected={selectedSkill?.id === skill.id}
                onHover={setHoveredSkill}
                onSelect={setSelectedSkill}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Active Item Inspector Drawer */}
        <AnimatePresence>
          {selectedSkill && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              className="mt-8 rounded-2xl border-2 border-[#FF76B7] bg-[#241323]/95 p-5 shadow-[0_12px_40px_rgba(255,61,154,0.3)] backdrop-blur-md sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF3D9A] to-[#8B4DFF] text-[#FFF8FC]">
                    <Layers className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="font-pixel text-[10px] tracking-widest text-[#9EFF6E]">
                      EQUIPPED // {selectedSkill.jpTag}
                    </span>
                    <h3 className="mt-0.5 font-editorial text-2xl font-extrabold text-[#FFF8FC]">
                      {selectedSkill.name}
                    </h3>
                    <p className="mt-1.5 font-mono-tech text-xs text-[#FFC5DF] sm:text-sm">
                      {selectedSkill.description}
                    </p>
                    <p className="mt-2 font-handwritten text-xl text-[#D9B8FF]">
                      ✦ &ldquo;{selectedSkill.flavor}&rdquo;
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-cursor="button"
                  aria-label="Close skill inspector"
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedSkill(null);
                  }}
                  className="rounded-lg border border-[#FFC5DF]/30 p-1.5 text-[#FFC5DF] hover:border-[#FF3D9A] hover:text-[#FFF8FC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
