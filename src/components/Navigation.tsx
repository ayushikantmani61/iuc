import React, { useEffect, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { audioEngine } from '../audio/AudioEngine';

interface NavigationProps {
  onReplayIntro: () => void;
}

const NAV_ITEMS = [
  { id: 'about', label: 'PROFILE', jp: '01' },
  { id: 'skills', label: 'INVENTORY', jp: '02' },
  { id: 'collage', label: 'BRAIN.EXE', jp: '03' },
  { id: 'journey', label: 'STORY', jp: '04' },
  { id: 'finale', label: 'FINALE', jp: '05' },
  { id: 'contact', label: 'MAILBOX', jp: '06' },
];

export const Navigation: React.FC<NavigationProps> = ({ onReplayIntro }) => {
  const [activeId, setActiveId] = useState('about');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px' }
    );

    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    audioEngine.playClick();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="fixed left-0 right-0 top-3 z-40 flex justify-center px-3 sm:top-4 sm:px-6 pointer-events-none">
      <nav
        aria-label="Primary portfolio navigation"
        className="pointer-events-auto flex items-center gap-1.5 rounded-full border-2 border-[#FF76B7]/70 bg-[#241323]/85 px-2.5 py-1.5 shadow-[0_8px_32px_rgba(255,61,154,0.28)] backdrop-blur-md sm:gap-2 sm:px-4"
      >
        {/* Brand Badge */}
        <button
          type="button"
          data-cursor="button"
          onClick={() => scrollTo('about')}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF3D9A] to-[#8B4DFF] px-3 py-1 text-xs font-bold tracking-wider text-[#FFF8FC] transition hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="font-pixel text-[10px] sm:text-[11px]">AYUSHI♡</span>
        </button>

        {/* Links */}
        <div className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-cursor="button"
                onClick={() => scrollTo(item.id)}
                className={`rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold tracking-wider transition ${
                  active
                    ? 'bg-[#FFC5DF] text-[#241323] shadow-[0_0_12px_rgba(255,197,223,0.6)]'
                    : 'text-[#FFC5DF]/80 hover:bg-[#FF76B7]/20 hover:text-[#FFF8FC]'
                }`}
              >
                <span className="mr-1 opacity-60">{item.jp}</span>
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Mobile compact select */}
        <div className="flex items-center gap-1 overflow-x-auto max-w-[46vw] md:hidden no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`shrink-0 rounded-full px-2 py-0.5 font-mono-tech text-[10px] transition ${
                  active ? 'bg-[#FFC5DF] text-[#241323] font-bold' : 'text-[#FFC5DF]/80'
                }`}
              >
                {item.jp}
              </button>
            );
          })}
        </div>

        {/* Replay Bus Intro */}
        <button
          type="button"
          data-cursor="button"
          onClick={() => {
            audioEngine.playClick();
            onReplayIntro();
          }}
          title="Replay Intro Scene"
          className="flex items-center gap-1 rounded-full border border-[#FFC5DF]/35 bg-[#361c34] px-2.5 py-1 font-mono-tech text-[10px] text-[#FFC5DF] transition hover:border-[#FF3D9A] hover:text-[#FFF8FC]"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">INTRO</span>
        </button>
      </nav>
    </header>
  );
};
