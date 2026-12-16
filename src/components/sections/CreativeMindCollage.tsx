import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Minus, Square, X, AlertTriangle, Sparkles } from 'lucide-react';
import { PORTFOLIO_CONFIG, type CollageTab } from '../../config/portfolioConfig';
import { audioEngine } from '../../audio/AudioEngine';
import { CyberEyeWidget } from './CyberEyeWidget';

export const CreativeMindCollage: React.FC = () => {
  const [focusedId, setFocusedId] = useState<string>('tab-creative');
  const [popupReply, setPopupReply] = useState<string>('waiting for input...');
  const [tabOrder, setTabOrder] = useState<string[]>(PORTFOLIO_CONFIG.collageTabs.map((t) => t.id));

  const bringToFront = (id: string) => {
    audioEngine.playPopup();
    setFocusedId(id);
    setTabOrder((prev) => [...prev.filter((item) => item !== id), id]);
  };

  const getThemeClasses = (theme: CollageTab['theme']) => {
    switch (theme) {
      case 'green':
        return {
          frame: 'border-[#9EFF6E] bg-[#0f170e] text-[#9EFF6E] shadow-[6px_6px_0px_#9EFF6E]',
          bar: 'bg-[#9EFF6E] text-[#111910]',
          accent: 'text-[#FFF8FC]',
        };
      case 'lavender':
        return {
          frame: 'border-[#241323] bg-[#D9B8FF] text-[#241323] shadow-[6px_6px_0px_#8B4DFF]',
          bar: 'bg-[#8B4DFF] text-[#FFF8FC]',
          accent: 'text-[#241323]',
        };
      case 'dark':
        return {
          frame: 'border-[#FF76B7] bg-[#190b19] text-[#FFF8FC] shadow-[6px_6px_0px_#FF3D9A]',
          bar: 'bg-[#FF3D9A] text-[#FFF8FC]',
          accent: 'text-[#FFC5DF]',
        };
      case 'pink':
      default:
        return {
          frame: 'border-[#241323] bg-[#FFF8FC] text-[#241323] shadow-[6px_6px_0px_#FF3D9A]',
          bar: 'bg-gradient-to-r from-[#FF3D9A] to-[#FF76B7] text-[#FFF8FC]',
          accent: 'text-[#241323]/85',
        };
    }
  };

  return (
    <section
      id="collage"
      className="relative overflow-hidden bg-[#241323] px-4 py-24 text-[#FFF8FC] sm:px-8 lg:py-28"
    >
      {/* Experimental Grid + Halftone + Scanlines */}
      <div className="grid-paper pointer-events-none absolute inset-0 opacity-50" />
      <div className="scanlines pointer-events-none absolute inset-0" />

      {/* Decorative Editorial Japanese Background Stamps */}
      <div className="pointer-events-none absolute left-4 top-12 select-none font-jp text-7xl font-black text-[#9EFF6E]/10 sm:text-9xl">
        東京夜脳
      </div>
      <div className="pointer-events-none absolute bottom-10 right-6 select-none font-pixel text-6xl text-[#FF3D9A]/15 sm:text-8xl">
        ???
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Editorial Headline */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 border-2 border-[#9EFF6E] bg-[#101810] px-3.5 py-1 font-pixel text-[10px] tracking-widest text-[#9EFF6E]">
              <span>SCENE 03 // EXPERIMENTAL COLLAGE.EXE</span>
            </div>

            <h2 className="animate-glitch-soft mt-4 font-editorial text-4xl font-extrabold uppercase leading-[0.95] tracking-tight text-[#FFF8FC] sm:text-6xl">
              MY BRAIN HAS <br />
              <span className="text-[#FF76B7] pink-glow-outline">TOO MANY TABS</span> OPEN.
            </h2>
            <p className="mt-3 font-handwritten text-3xl font-bold text-[#9EFF6E]">
              And honestly, I love it. ♡
            </p>
          </div>

          {/* Retro Win95 Interactive Popup Card (Inspired by Reference Collage!) */}
          <motion.div
            whileHover={{ rotate: -1, scale: 1.02 }}
            className="y2k-window w-full max-w-xs shrink-0 p-1 text-[#241323]"
          >
            <div className="flex items-center justify-between bg-gradient-to-r from-[#FF3D9A] to-[#8B4DFF] px-2.5 py-1 text-[#FFF8FC]">
              <span className="font-pixel text-[10px]">dialog_box.exe</span>
              <span className="font-mono-tech text-xs font-bold">✕</span>
            </div>
            <div className="p-3.5">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-5 w-5 shrink-0 text-[#FF3D9A]" />
                <p className="font-mono-tech text-xs font-bold">are you sure you want to inspect all tabs?</p>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  data-cursor="button"
                  onClick={() => {
                    audioEngine.playCopySuccess();
                    setPopupReply('YES!! chaos mode unlocked ✦');
                  }}
                  className="y2k-btn flex-1 bg-[#FFC5DF] py-1 font-pixel text-[10px] font-bold hover:bg-[#FF76B7] hover:text-[#FFF8FC]"
                >
                  yes
                </button>
                <button
                  type="button"
                  data-cursor="button"
                  onClick={() => {
                    audioEngine.playPopup();
                    setPopupReply('too late, already opened 5 more ;)');
                  }}
                  className="y2k-btn flex-1 bg-[#FFF8FC] py-1 font-pixel text-[10px] font-bold hover:bg-[#D9B8FF]"
                >
                  no
                </button>
              </div>
              <p className="mt-2 font-mono-tech text-[10px] text-[#8B4DFF]">&gt; {popupReply}</p>
            </div>
          </motion.div>
        </div>

        {/* Collage Workspace: Chaotic Yet Clean & Readable */}
        <div className="mt-12 grid gap-6 lg:grid-cols-12">
          {/* Left Side: 3D + Live Coding Eye Portal + Stickers + Barcode */}
          <div className="flex flex-col gap-5 lg:col-span-4">
            <CyberEyeWidget />

            {/* Sticker Cutouts Strip */}
            <div className="relative flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed border-[#FF76B7]/60 bg-[#2d172d]/85 p-4">
              <span className="rotate-[-4deg] rounded-lg border-2 border-[#241323] bg-[#FFC5DF] px-3 py-1 font-handwritten text-lg font-bold text-[#241323] shadow-[3px_3px_0px_#FF3D9A]">
                just a girl... &lt;3
              </span>
              <span className="rotate-[3deg] rounded-lg border-2 border-[#241323] bg-[#9EFF6E] px-3 py-1 font-pixel text-[10px] text-[#241323]">
                025-UNIVERSE
              </span>
              <span className="flex h-10 w-10 rotate-[-8deg] items-center justify-center rounded-full border-2 border-[#FFF8FC] bg-[#FF3D9A] font-editorial text-xl font-black text-[#FFF8FC] shadow-lg">
                ?
              </span>
              <span className="flex h-9 w-9 rotate-[10deg] items-center justify-center rounded-lg border-2 border-[#D9B8FF] bg-[#1a0b1a] text-[#D9B8FF]">
                <HelpCircle className="h-5 w-5" />
              </span>
              {/* Minimalist Barcode */}
              <div className="ml-auto flex h-8 items-end gap-[2px] bg-[#FFF8FC] px-2 py-1">
                {[3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3].map((w, i) => (
                  <span key={i} style={{ width: `${w}px` }} className="h-full bg-[#241323]" />
                ))}
              </div>
            </div>
          </div>

          {/* Right Side: Interactive Floating Browser Windows Collage */}
          <div className="lg:col-span-8">
            <div className="grid gap-5 sm:grid-cols-2">
              {PORTFOLIO_CONFIG.collageTabs.map((tab, idx) => {
                const style = getThemeClasses(tab.theme);
                const isFocused = focusedId === tab.id;
                const zOrder = tabOrder.indexOf(tab.id);

                return (
                  <motion.div
                    key={tab.id}
                    style={{ zIndex: isFocused ? 20 : zOrder + 1 }}
                    initial={{ opacity: 0, y: 20, rotate: tab.initialPos.rotate }}
                    whileInView={{ opacity: 1, y: 0, rotate: tab.initialPos.rotate }}
                    whileHover={{ rotate: 0, scale: 1.03, y: -4 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 18 }}
                    onClick={() => bringToFront(tab.id)}
                    data-cursor="card"
                    className={`relative cursor-pointer rounded-xl border-2 transition-shadow ${style.frame} ${
                      isFocused ? 'ring-2 ring-[#FFF8FC] ring-offset-2 ring-offset-[#241323]' : ''
                    } ${idx === 4 ? 'sm:col-span-2 sm:mx-auto sm:w-4/5' : ''}`}
                  >
                    {/* Browser Window Title Bar */}
                    <div className={`flex items-center justify-between px-3 py-1.5 ${style.bar}`}>
                      <span className="truncate font-pixel text-[10px]">
                        TAB_0{idx + 1} // {tab.filename}
                      </span>
                      <div className="flex items-center gap-1 opacity-85">
                        <Minus className="h-3 w-3" />
                        <Square className="h-2.5 w-2.5" />
                        <X className="h-3 w-3" />
                      </div>
                    </div>

                    {/* Window Body */}
                    <div className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-jp text-[11px] font-bold opacity-70">{tab.jpLabel}</span>
                        <Sparkles className="h-4 w-4 text-[#FF3D9A]" />
                      </div>
                      <h3 className="mt-1.5 font-editorial text-xl font-extrabold tracking-tight">
                        {tab.trait}
                      </h3>
                      <p className={`mt-2 font-mono-tech text-xs leading-relaxed sm:text-sm ${style.accent}`}>
                        &mdash; {tab.line}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
