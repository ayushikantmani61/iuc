import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Disc3,
  Pause,
  Play,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { audioEngine, type AudioState } from '../audio/AudioEngine';
import { PORTFOLIO_CONFIG } from '../config/portfolioConfig';

export const MusicPlayer: React.FC = () => {
  const [audioState, setAudioState] = useState<AudioState>(audioEngine.getState());
  const [collapsed, setCollapsed] = useState(false);
  const [bars, setBars] = useState<number[]>([22, 48, 36, 70, 44, 62, 28, 52]);
  const freqBufferRef = useRef<Uint8Array<ArrayBuffer>>(new Uint8Array(new ArrayBuffer(32)));
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return audioEngine.subscribe(setAudioState);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let tick = 0;

    const updateBars = () => {
      tick += 0.08;
      if (audioState.isPlaying && !audioState.isMuted) {
        const hasFreq = audioEngine.getFrequencyData(freqBufferRef.current);
        if (hasFreq) {
          const next = Array.from({ length: 8 }, (_, i) => {
            const raw = freqBufferRef.current[i * 2] ?? 0;
            return Math.max(18, Math.min(100, Math.round((raw / 255) * 100 + Math.sin(tick + i) * 10)));
          });
          setBars(next);
        }
      } else {
        setBars([16, 20, 14, 24, 18, 22, 15, 19]);
      }
      rafId = requestAnimationFrame(updateBars);
    };

    rafId = requestAnimationFrame(updateBars);
    return () => cancelAnimationFrame(rafId);
  }, [audioState.isPlaying, audioState.isMuted]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void audioEngine.loadLocalFile(file);
    }
    e.target.value = '';
  };

  if (!audioState.initialized) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 w-[308px] max-w-[calc(100vw-2rem)] sm:bottom-6 sm:right-6 sm:w-[330px]">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Load local audio file"
      />

      <div className="rounded-2xl border-2 border-[#FF76B7]/75 bg-[#241323]/92 p-2.5 text-[#FFF8FC] shadow-[0_10px_35px_rgba(255,61,154,0.34)] backdrop-blur-md">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#FFC5DF]/40 bg-gradient-to-br from-[#FF3D9A] to-[#8B4DFF] ${
                audioState.isPlaying && !audioState.isMuted ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '5s' }}
            >
              <Disc3 className="h-4 w-4 text-[#FFF8FC]" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#9EFF6E]" />
                <span className="truncate font-mono-tech text-[10px] tracking-widest text-[#FFC5DF]">
                  {PORTFOLIO_CONFIG.music.artistLabel}
                </span>
              </div>
              <p className="truncate font-pixel text-[10px] text-[#FFF8FC]">
                {audioState.trackTitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              data-cursor="button"
              aria-label="Load local audio file"
              title="Load local .mp3 / audio file"
              onClick={() => {
                audioEngine.playClick();
                fileInputRef.current?.click();
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#FFC5DF]/30 bg-[#321b31] text-[#FFC5DF] transition hover:border-[#FF3D9A] hover:text-[#FFF8FC]"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              data-cursor="button"
              aria-label={audioState.isPlaying ? 'Pause music' : 'Play music'}
              onClick={() => {
                audioEngine.playClick();
                void audioEngine.togglePlay();
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FF3D9A] text-[#FFF8FC] transition hover:bg-[#FF76B7]"
            >
              {audioState.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
            </button>

            <button
              type="button"
              data-cursor="button"
              aria-label={collapsed ? 'Expand music player' : 'Collapse music player'}
              onClick={() => setCollapsed((c) => !c)}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#FFC5DF]/30 bg-[#321b31] text-[#FFC5DF] transition hover:border-[#FF76B7]"
            >
              {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Visualizer & Volume */}
        {!collapsed && (
          <div className="mt-2.5 flex items-center justify-between gap-3 border-t border-[#FFC5DF]/15 pt-2">
            <div className="flex h-5 items-end gap-1" aria-hidden="true">
              {bars.map((height, idx) => (
                <span
                  key={idx}
                  style={{ height: `${height}%` }}
                  className={`w-1 rounded-full transition-all duration-100 ${
                    audioState.isPlaying && !audioState.isMuted
                      ? idx % 2 === 0
                        ? 'bg-[#FF3D9A]'
                        : 'bg-[#D9B8FF]'
                      : 'bg-[#FFC5DF]/30'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                data-cursor="button"
                aria-label={audioState.isMuted ? 'Unmute audio' : 'Mute audio'}
                onClick={() => audioEngine.toggleMute()}
                className="text-[#FFC5DF] transition hover:text-[#FF3D9A]"
              >
                {audioState.isMuted || audioState.volume === 0 ? (
                  <VolumeX className="h-4 w-4 text-[#FF76B7]" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                aria-label="Music volume"
                value={audioState.isMuted ? 0 : audioState.volume}
                onChange={(e) => audioEngine.setVolume(parseFloat(e.target.value))}
                className="h-1.5 w-20 accent-[#FF3D9A]"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
