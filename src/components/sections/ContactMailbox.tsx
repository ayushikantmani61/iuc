import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import { Check, Copy, Heart, Mail, Send, Sparkles, ExternalLink } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';
import { audioEngine } from '../../audio/AudioEngine';

const FloatingEnvelope3D: React.FC<{ hovered: boolean }> = ({ hovered }) => {
  const groupRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Mesh>(null);
  const letterRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        hovered ? Math.sin(t * 2) * 0.25 : Math.sin(t * 0.7) * 0.35,
        Math.min(1, delta * 3)
      );
      groupRef.current.rotation.x = Math.sin(t * 1.1) * 0.08;
    }
    if (flapRef.current) {
      flapRef.current.rotation.x = THREE.MathUtils.lerp(
        flapRef.current.rotation.x,
        hovered ? -1.15 : -0.05,
        Math.min(1, delta * 5)
      );
    }
    if (letterRef.current) {
      letterRef.current.position.y = THREE.MathUtils.lerp(
        letterRef.current.position.y,
        hovered ? 0.52 : 0.02,
        Math.min(1, delta * 5)
      );
    }
  });

  return (
    <group>
      <ambientLight intensity={0.8} color="#FFF8FC" />
      <pointLight position={[3, 4, 4]} intensity={5} color="#FF76B7" />
      <pointLight position={[-3, -2, 3]} intensity={3} color="#D9B8FF" />

      <Float speed={2.2} rotationIntensity={0.25} floatIntensity={0.65}>
        <group ref={groupRef}>
          {/* Envelope Body */}
          <mesh>
            <boxGeometry args={[2.5, 1.55, 0.14]} />
            <meshPhysicalMaterial color="#FFC5DF" roughness={0.25} metalness={0.1} clearcoat={0.5} />
          </mesh>

          {/* Animated Pink Letter Rising Inside */}
          <mesh ref={letterRef} position={[0, 0.02, 0.02]}>
            <boxGeometry args={[2.18, 1.32, 0.04]} />
            <meshStandardMaterial color="#FFF8FC" emissive="#FF76B7" emissiveIntensity={0.22} />
          </mesh>

          {/* Top Flap */}
          <mesh ref={flapRef} position={[0, 0.76, 0.08]}>
            <boxGeometry args={[2.46, 0.85, 0.05]} />
            <meshStandardMaterial color="#FF76B7" roughness={0.3} />
          </mesh>

          {/* Glowing Heart Wax Seal */}
          <mesh position={[0, 0.12, 0.14]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#FF3D9A" emissive="#FF3D9A" emissiveIntensity={1.6} />
          </mesh>
        </group>
      </Float>
    </group>
  );
};

export const ContactMailbox: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [envHovered, setEnvHovered] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      if (!c.getContext('webgl') && !c.getContext('webgl2')) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_CONFIG.identity.email);
    } catch {
      // Fallback copy if clipboard API blocked
      const input = document.createElement('input');
      input.value = PORTFOLIO_CONFIG.identity.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    audioEngine.playCopySuccess();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2800);
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFF8FC] via-[#FFC5DF]/55 to-[#FF76B7]/40 px-4 pt-24 pb-32 text-[#241323] sm:px-8 lg:pt-28 lg:pb-32"
    >
      <div className="halftone-pink pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Cute Pink Digital Mailbox Frame */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
          className="rounded-[32px] border-2 border-[#241323] bg-[#FFF8FC]/95 p-6 shadow-[10px_10px_0px_#FF3D9A] sm:p-10"
        >
          {/* Mailbox Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#FFC5DF] pb-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#FF3D9A]" />
              <span className="font-pixel text-[11px] text-[#241323]">
                DIGITAL_MAILBOX // NEW_MESSAGE.EML
              </span>
            </div>
            <span className="rounded-full bg-[#9EFF6E] px-3 py-0.5 font-pixel text-[9px] text-[#241323] border border-[#241323]">
              INBOX OPEN ♡
            </span>
          </div>

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            {/* Left: Interactive 3D Floating Envelope */}
            <div
              onMouseEnter={() => setEnvHovered(true)}
              onMouseLeave={() => setEnvHovered(false)}
              className="relative h-64 min-w-0 rounded-3xl border-2 border-[#241323] bg-gradient-to-br from-[#241323] via-[#3a1638] to-[#8B4DFF]/60 p-2 shadow-[5px_5px_0px_#D9B8FF] lg:col-span-5"
            >
              {webglOk ? (
                <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.6], fov: 45 }}>
                  <FloatingEnvelope3D hovered={envHovered} />
                </Canvas>
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Mail className="h-20 w-20 text-[#FFC5DF]" />
                </div>
              )}

              <div className="pointer-events-none absolute bottom-3 left-0 right-0 text-center">
                <span className="rounded-full bg-[#FFF8FC]/90 px-3 py-1 font-pixel text-[9px] text-[#FF3D9A]">
                  {envHovered ? '✦ LETTER UNSEALED! ♡' : 'HOVER TO OPEN ENVELOPE'}
                </span>
              </div>
            </div>

            {/* Right: Headline, Email Copy + Mailto + Placeholders */}
            <div className="min-w-0 lg:col-span-7">
              <p className="font-pixel text-xs tracking-widest text-[#FF3D9A]">
                SCENE 06 // SEND ME A LITTLE HELLO ♡
              </p>
              <h2 className="mt-2 font-editorial text-3xl font-extrabold tracking-tight text-[#241323] sm:text-5xl">
                YOU MADE IT TO THE END!
              </h2>
              <p className="mt-2 font-serif-italic text-xl italic text-[#8B4DFF] sm:text-2xl">
                Maybe this is where our next story begins?
              </p>

              {/* Interactive Email Box */}
              <div className="mt-6 min-w-0">
                <p className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#241323]/70">
                  Click email to copy or launch mail app:
                </p>
                <div className="mt-2 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-stretch">
                  <button
                    type="button"
                    data-cursor="button"
                    data-magnetic
                    onClick={copyEmail}
                    className="group flex min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl border-2 border-[#241323] bg-[#FFC5DF]/50 px-3.5 py-3 text-left transition hover:bg-[#FFC5DF] sm:px-4"
                  >
                    <span className="min-w-0 truncate font-mono-tech text-[11px] font-bold text-[#241323] sm:text-sm">
                      {PORTFOLIO_CONFIG.identity.email}
                    </span>
                    <span className="flex shrink-0 items-center gap-1 rounded-lg bg-[#241323] px-2.5 py-1 font-pixel text-[9px] text-[#FFC5DF] group-hover:bg-[#FF3D9A] group-hover:text-[#FFF8FC]">
                      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copied ? 'COPIED' : 'COPY'}</span>
                    </span>
                  </button>

                  <a
                    href={`mailto:${PORTFOLIO_CONFIG.identity.email}?subject=Hello%20Ayushi!`}
                    data-cursor="button"
                    onClick={() => audioEngine.playClick()}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#241323] bg-[#FF3D9A] px-5 py-3 font-pixel text-[11px] text-[#FFF8FC] shadow-[4px_4px_0px_#241323] transition hover:-translate-y-0.5 hover:bg-[#241323] hover:text-[#FFC5DF]"
                  >
                    <Send className="h-4 w-4" />
                    <span>OPEN MAIL APP</span>
                  </a>
                </div>

                {/* Toast Notification */}
                <AnimatePresence>
                  {copied && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-[#241323] bg-[#9EFF6E] px-4 py-1.5 font-pixel text-[10px] text-[#241323] shadow-[3px_3px_0px_#241323]"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FF3D9A]" />
                      <span>EMAIL COPIED! ♡</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Editable Social Media Placeholders */}
              <div className="mt-7 border-t-2 border-dashed border-[#FF76B7]/45 pt-5">
                <p className="font-mono-tech text-[11px] font-bold text-[#241323]/65">
                  SOCIAL LINKS // EDITABLE PLACEHOLDERS IN CONFIG:
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {PORTFOLIO_CONFIG.socialPlaceholders.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      data-cursor="button"
                      onClick={(e) => {
                        if (soc.isPlaceholder) {
                          e.preventDefault();
                          audioEngine.playPopup();
                        }
                      }}
                      title="Placeholder link — update URL in src/config/portfolioConfig.ts"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#241323]/30 bg-[#FFF8FC] px-3.5 py-1.5 font-mono-tech text-xs font-semibold text-[#241323]/80 transition hover:border-[#FF3D9A] hover:bg-[#FFC5DF]/40 hover:text-[#241323]"
                    >
                      <span>{soc.label}</span>
                      <ExternalLink className="h-3 w-3 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sign-off Footer */}
        <footer className="mt-14 text-center">
          <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-bold tracking-widest text-[#241323]">
            <Heart className="h-4 w-4 fill-[#FF3D9A] text-[#FF3D9A]" />
            <span>MADE WITH CURIOSITY, COFFEE &amp; A LITTLE BIT OF MAGIC.</span>
          </div>
          <p className="mt-2 font-pixel text-[11px] tracking-widest text-[#241323]/80">
            © {PORTFOLIO_CONFIG.identity.name}
          </p>
        </footer>
      </div>
    </section>
  );
};
