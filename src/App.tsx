import { Suspense, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { MusicPlayer } from './components/MusicPlayer';
import { Navigation } from './components/Navigation';
import { IntroScene } from './components/intro/IntroScene';
import { AboutProfile } from './components/sections/AboutProfile';
import { SkillsInventory } from './components/sections/SkillsInventory';
import { CreativeMindCollage } from './components/sections/CreativeMindCollage';
import { JourneyTimeline } from './components/sections/JourneyTimeline';
import { FinalChapter } from './components/sections/FinalChapter';
import { ContactMailbox } from './components/sections/ContactMailbox';

export function App() {
  const [showIntro, setShowIntro] = useState(true);

  const handleIntroComplete = () => {
    setShowIntro(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleReplayIntro = () => {
    setShowIntro(true);
  };

  return (
    <div className="relative min-h-screen bg-[#241323] text-[#FFF8FC]">
      {/* Feminine Anime Star/Heart Custom Cursor (Desktop Pointer-Fine) */}
      <CustomCursor />

      {/* Cinematic 3D Pink Bus Opening Scene */}
      {showIntro && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#150816] font-pixel text-xs text-[#FFC5DF]">
              LOADING AYUSHI&apos;S UNIVERSE...
            </div>
          }
        >
          <IntroScene onComplete={handleIntroComplete} />
        </Suspense>
      )}

      {/* Main Story Portfolio */}
      {!showIntro && (
        <>
          <Navigation onReplayIntro={handleReplayIntro} />
          <main>
            <AboutProfile />
            <SkillsInventory />
            <CreativeMindCollage />
            <JourneyTimeline />
            <FinalChapter />
            <ContactMailbox />
          </main>
        </>
      )}

      {/* Floating Anime OST Music Player */}
      <MusicPlayer />
    </div>
  );
}

export default App;
