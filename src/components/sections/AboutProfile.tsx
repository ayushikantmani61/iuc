import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Heart, Pause, Play, Search, Sparkles, Star, Terminal, User, Cpu } from 'lucide-react';
import { PORTFOLIO_CONFIG } from '../../config/portfolioConfig';
import { audioEngine } from '../../audio/AudioEngine';

type ProfileTab = 'story' | 'traits' | 'system';

export const AboutProfile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('story');
  const [liked, setLiked] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const iconMap = {
    sparkles: Sparkles,
    heart: Heart,
    gamepad: Gamepad2,
    star: Star,
  };

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-gradient-to-br from-[#FFF8FC] via-[#FFC5DF]/55 to-[#D9B8FF]/45 px-4 py-24 text-[#241323] sm:px-8 lg:py-28"
    >
      {/* Pink-Themed Portrait Collage Backdrop + Halftone */}
      <img
        src={PORTFOLIO_CONFIG.identity.portraitImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 mix-blend-multiply"
      />
      <div className="halftone-pink pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -right-10 top-14 select-none font-jp text-[110px] font-black leading-none text-[#FF76B7]/12 sm:text-[170px]">
        少女宇宙
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Section Editorial Eyebrow */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#241323] bg-[#FFF8FC] px-4 py-1.5 shadow-[3px_3px_0px_#FF3D9A]">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#FF3D9A]" />
            <span className="font-pixel text-[11px] tracking-wider text-[#241323]">
              SCENE 01 // CHARACTER PROFILE
            </span>
          </div>
          <span className="font-mono-tech text-xs font-semibold tracking-widest text-[#241323]/70">
            {PORTFOLIO_CONFIG.about.osLabel}
          </span>
        </div>

        {/* Main Anime Game OS Profile Frame */}
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-stretch">
          {/* OS Main Dashboard Card */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="flex-1 rounded-[28px] border-2 border-[#241323] bg-[#FFF8FC]/92 p-5 shadow-[8px_8px_0px_#FF76B7] backdrop-blur-md sm:p-8"
          >
            {/* Browser / OS Top Bar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#FFC5DF] pb-4">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full border border-[#241323] bg-[#FF3D9A]" />
                <span className="h-3 w-3 rounded-full border border-[#241323] bg-[#FFC5DF]" />
                <span className="h-3 w-3 rounded-full border border-[#241323] bg-[#9EFF6E]" />
                <span className="ml-2 font-pixel text-xs text-[#241323]">
                  PLAYER_PROFILE.SYS
                </span>
              </div>

              {/* Fake Search Pill (inspired by Yae Miko / Sunakku UI) */}
              <div className="flex items-center gap-2 rounded-full border border-[#FF76B7]/60 bg-[#FFC5DF]/25 px-3.5 py-1 text-xs text-[#241323]/75">
                <Search className="h-3.5 w-3.5 text-[#FF3D9A]" />
                <span className="font-mono-tech text-[11px]">ayushi_universe // ready</span>
              </div>
            </div>

            <div className="grid gap-7 lg:grid-cols-12 lg:items-center">
              {/* LEFT: Anime Portrait Card + Waveform */}
              <div className="min-w-0 lg:col-span-5">
                <div className="group relative mx-auto w-full min-w-0 max-w-sm">
                  {/* Floating Sticker Tag */}
                  <div className="animate-float-slow absolute -left-2 -top-3 z-20 rounded-xl border-2 border-[#241323] bg-[#9EFF6E] px-3 py-1 font-pixel text-[10px] text-[#241323] shadow-[3px_3px_0px_#241323] sm:-left-3">
                    ★ PLAYABLE CHARACTER
                  </div>

                  {/* Character Video Container */}
                  <div className="relative min-w-0 overflow-hidden rounded-3xl border-2 border-[#241323] bg-[#160918] shadow-[6px_6px_0px_#241323]">
                    <video
                      ref={videoRef}
                      src={PORTFOLIO_CONFIG.identity.portraitVideo}
                      poster={PORTFOLIO_CONFIG.identity.portraitImage}
                      autoPlay
                      loop
                      muted
                      playsInline
                      aria-label={`${PORTFOLIO_CONFIG.identity.name} animated character video`}
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                    {/* Subtle overlay scanline + caption bar */}
                    <div className="scanlines pointer-events-none absolute inset-0 opacity-30" />
                    <div className="flex min-w-0 items-center justify-between gap-2 border-t-2 border-[#241323] bg-[#FFF8FC]/95 px-3.5 py-2">
                      <span className="min-w-0 truncate font-mono-tech text-[10px] font-bold tracking-wider text-[#241323]">
                        {PORTFOLIO_CONFIG.identity.portraitCaption}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          data-cursor="button"
                          onClick={() => {
                            audioEngine.playClick();
                            const v = videoRef.current;
                            if (!v) return;
                            if (v.paused) {
                              void v.play();
                              setVideoPlaying(true);
                            } else {
                              v.pause();
                              setVideoPlaying(false);
                            }
                          }}
                          aria-label={videoPlaying ? 'Pause character video' : 'Play character video'}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#241323]/25 bg-[#FFC5DF]/50 text-[#241323] transition hover:bg-[#FF76B7] hover:text-[#FFF8FC]"
                        >
                          {videoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 translate-x-[0.5px]" />}
                        </button>
                        <button
                          type="button"
                          data-cursor="button"
                          onClick={() => {
                            audioEngine.playClick();
                            setLiked((v) => !v);
                          }}
                          aria-label="Send heart to profile"
                          className="flex items-center gap-1 rounded-full bg-[#FFC5DF]/50 px-2 py-0.5 text-xs font-bold text-[#FF3D9A] transition hover:scale-110"
                        >
                          <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-[#FF3D9A]' : ''}`} />
                          <span className="font-pixel text-[10px]">{liked ? '♡+' : '♡'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Decorative Audio Waveform Pill */}
                  <div className="mt-3 flex items-center justify-between rounded-2xl border-2 border-[#241323] bg-[#241323] px-4 py-2 text-[#FFF8FC] shadow-[4px_4px_0px_#FF76B7]">
                    <span className="font-pixel text-[10px] text-[#FFC5DF]">VOICE // DREAM_MODE</span>
                    <div className="flex items-center gap-1" aria-hidden="true">
                      {[10, 20, 14, 24, 16, 22, 12, 18, 10].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}px` }}
                          className="w-1 rounded-full bg-gradient-to-t from-[#FF3D9A] to-[#D9B8FF]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Character Name, Title & Interactive OS Windows */}
              <div className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#241323] px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#FFC5DF]">
                    {PORTFOLIO_CONFIG.identity.education}
                  </span>
                  <span className="rounded-md border border-[#FF3D9A] bg-[#FFC5DF]/40 px-2.5 py-1 font-jp text-[11px] font-bold text-[#241323]">
                    アユシ // 創造者
                  </span>
                </div>

                <h2 className="mt-3 flex flex-wrap items-baseline gap-x-3 leading-none text-[#241323]">
                  <span className="font-girly-script text-5xl text-[#FF3D9A] sm:text-6xl">
                    Ayushi
                  </span>
                  <span className="font-girly-serif text-3xl font-bold italic tracking-wide text-[#241323] sm:text-4xl">
                    Kant Mani
                  </span>
                </h2>
                <p className="mt-1 font-handwritten text-2xl font-bold text-[#FF3D9A]">
                  &ldquo;{PORTFOLIO_CONFIG.identity.tagline}&rdquo;
                </p>

                {/* Tab Switcher */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'story', label: 'ABOUT_ME.TXT', icon: User },
                      { id: 'traits', label: 'CHAR_INFO.UI', icon: Sparkles },
                      { id: 'system', label: 'OS_STATUS.LOG', icon: Terminal },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        data-cursor="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setActiveTab(tab.id);
                        }}
                        className={`flex items-center gap-1.5 rounded-xl border-2 border-[#241323] px-3.5 py-1.5 font-pixel text-[10px] transition ${
                          active
                            ? 'bg-[#FF3D9A] text-[#FFF8FC] shadow-[3px_3px_0px_#241323]'
                            : 'bg-[#FFF8FC] text-[#241323] hover:bg-[#FFC5DF]/50'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content */}
                <div className="mt-4 rounded-2xl border-2 border-[#241323] bg-[#FFF8FC] p-5 shadow-[4px_4px_0px_#D9B8FF]">
                  {activeTab === 'story' && (
                    <div className="space-y-3 font-mono-tech text-sm leading-relaxed text-[#241323]/90">
                      {PORTFOLIO_CONFIG.about.paragraphs.map((p, idx) => (
                        <p key={idx}>{p}</p>
                      ))}
                    </div>
                  )}

                  {activeTab === 'traits' && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {PORTFOLIO_CONFIG.about.attributes.map((attr) => {
                        const Icon = iconMap[attr.icon];
                        return (
                          <div
                            key={attr.label}
                            className="flex items-start gap-3 rounded-xl border border-[#FF76B7]/50 bg-[#FFC5DF]/20 p-3"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF3D9A] text-[#FFF8FC]">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-pixel text-[10px] text-[#8B4DFF]">{attr.label}</p>
                              <p className="font-mono-tech text-xs font-bold text-[#241323]">{attr.value}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === 'system' && (
                    <div className="space-y-2.5 font-mono-tech text-xs text-[#241323]">
                      <div className="flex items-center justify-between border-b border-[#FFC5DF] pb-1.5">
                        <span className="font-bold">KERNEL</span>
                        <span className="text-[#8B4DFF]">B.Tech CS // Learning Mode</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#FFC5DF] pb-1.5">
                        <span className="font-bold">PRIMARY FOCUS</span>
                        <span className="text-[#FF3D9A]">Visual & Interactive Worlds</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#FFC5DF] pb-1.5">
                        <span className="font-bold">CURIOSITY ENGINE</span>
                        <span className="rounded bg-[#9EFF6E] px-2 py-0.5 font-bold text-[#241323]">RUNNING</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold">NEXT OBJECTIVE</span>
                        <span>Keep exploring & creating ✦</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick 4-Card Floating Strip */}
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PORTFOLIO_CONFIG.about.attributes.map((attr) => (
                    <div
                      key={attr.label}
                      className="rounded-xl border border-[#241323]/20 bg-[#FFC5DF]/30 px-3 py-2 text-center"
                    >
                      <p className="font-pixel text-[9px] text-[#FF3D9A]">{attr.label}</p>
                      <p className="mt-0.5 truncate font-mono-tech text-[11px] font-bold text-[#241323]">
                        {attr.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Vertical Floating OS Dock (Inspired by Pink Anime Character UI) */}
          <div className="flex flex-row justify-center gap-3 rounded-full border-2 border-[#241323] bg-[#FFF8FC] p-2.5 shadow-[5px_5px_0px_#8B4DFF] lg:flex-col lg:justify-between lg:py-5">
            {(
              [
                { tab: 'story' as const, icon: User, label: 'Bio' },
                { tab: 'traits' as const, icon: Heart, label: 'Traits' },
                { tab: 'system' as const, icon: Cpu, label: 'OS' },
              ]
            ).map((btn) => {
              const Icon = btn.icon;
              const isSelected = activeTab === btn.tab;
              return (
                <button
                  key={btn.tab}
                  type="button"
                  data-cursor="button"
                  aria-label={`View ${btn.label}`}
                  onClick={() => {
                    audioEngine.playClick();
                    setActiveTab(btn.tab);
                  }}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition ${
                    isSelected
                      ? 'border-[#241323] bg-[#FF3D9A] text-[#FFF8FC] shadow-[2px_2px_0px_#241323]'
                      : 'border-transparent bg-[#FFC5DF]/35 text-[#241323] hover:border-[#FF3D9A]'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </button>
              );
            })}
            <button
              type="button"
              data-cursor="button"
              aria-label="Jump to Skills Inventory"
              onClick={() => {
                audioEngine.playClick();
                document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#241323] bg-[#9EFF6E] text-[#241323] transition hover:scale-105"
            >
              <Gamepad2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
