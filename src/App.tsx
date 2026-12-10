import { useEffect, useRef, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { WeddingAudioEngine } from './audio/WeddingAudioEngine';
import { DoorOpenSeal } from './components/DoorOpenSeal';
import { InvitationCard } from './components/InvitationCard';
import { SceneControlsDock } from './components/SceneControlsDock';
import { WeddingCanvas } from './components/WeddingCanvas';
import {
  CEREMONY_ORDER,
  STAGE_UI_THEMES,
  ceremonyChapters,
  weddingData,
  type CeremonyStage,
  type SceneStage,
} from './data/weddingData';

export default function App() {
  const [stage, setStage] = useState<SceneStage>('doors');
  const [isMuted, setIsMuted] = useState(false);
  const [isCardOpen, setIsCardOpen] = useState(false);
  const [welcomeSecondsLeft, setWelcomeSecondsLeft] = useState(6);

  const audioRef = useRef<WeddingAudioEngine | null>(null);
  const welcomeTimerRef = useRef<number | null>(null);
  const welcomeIntervalRef = useRef<number | null>(null);
  const vivahRevealTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (welcomeTimerRef.current !== null) {
      window.clearTimeout(welcomeTimerRef.current);
      welcomeTimerRef.current = null;
    }
    if (welcomeIntervalRef.current !== null) {
      window.clearInterval(welcomeIntervalRef.current);
      welcomeIntervalRef.current = null;
    }
    if (vivahRevealTimerRef.current !== null) {
      window.clearTimeout(vivahRevealTimerRef.current);
      vivahRevealTimerRef.current = null;
    }
  };

  useEffect(() => {
    const audio = new WeddingAudioEngine();
    audioRef.current = audio;
    return () => {
      clearTimers();
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setSceneMood(stage);
  }, [stage]);

  const enterCeremony = (ceremony: CeremonyStage) => {
    clearTimers();
    setIsCardOpen(false);
    setStage(ceremony);
    audioRef.current?.start(isMuted);
    audioRef.current?.playChime();

    // Automatically reveal Invitation Card at the end of Vivah & Saat Phere celebration
    if (ceremony === 'vivah') {
      vivahRevealTimerRef.current = window.setTimeout(() => {
        setIsCardOpen(true);
        audioRef.current?.playChime();
      }, 8500);
    }
  };

  const handleOpenDoors = () => {
    clearTimers();
    setIsMuted(false);
    setIsCardOpen(false);
    setWelcomeSecondsLeft(6);
    audioRef.current?.start(false);
    audioRef.current?.playChime();
    setStage('welcome');

    welcomeIntervalRef.current = window.setInterval(() => {
      setWelcomeSecondsLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    // Automatically begin Mehendi function 6 seconds after Namaste welcome
    welcomeTimerRef.current = window.setTimeout(() => {
      enterCeremony('mehendi');
    }, 6000);
  };

  const handlePrev = () => {
    const idx = CEREMONY_ORDER.indexOf(stage as CeremonyStage);
    if (idx > 0) {
      enterCeremony(CEREMONY_ORDER[idx - 1]);
    }
  };

  const handleNext = () => {
    if (stage === 'welcome') {
      enterCeremony('mehendi');
      return;
    }
    const idx = CEREMONY_ORDER.indexOf(stage as CeremonyStage);
    if (idx >= 0 && idx < CEREMONY_ORDER.length - 1) {
      enterCeremony(CEREMONY_ORDER[idx + 1]);
    } else if (stage === 'vivah') {
      clearTimers();
      setIsCardOpen(true);
      audioRef.current?.playChime();
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioRef.current?.start(nextMuted);
    audioRef.current?.setMuted(nextMuted);
  };

  const activeChapter = ceremonyChapters.find((c) => c.id === stage);
  const uiTheme = STAGE_UI_THEMES[stage];

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#120e24] select-none">
      {/* Unobstructed Full-Viewport 3D Wedding World */}
      <WeddingCanvas stage={stage} />

      {/* Initial Closed-Door State with Red Open Button Between Doors */}
      {stage === 'doors' && <DoorOpenSeal onOpenDoors={handleOpenDoors} />}

      {/* Royal Silk Namaste Welcome Banner (6 seconds before Mehendi begins) */}
      {stage === 'welcome' && !isCardOpen && (
        <header
          aria-label="Namaste Welcome"
          className="pointer-events-none fixed inset-x-0 top-4 z-10 flex justify-center px-4 sm:top-5"
        >
          <div
            className={`rounded-xl border p-1 transition-colors duration-300 ${uiTheme.surfaceClass}`}
          >
            <div
              className={`rounded-lg border px-5 py-2.5 text-center ${uiTheme.innerRingClass}`}
            >
              <p
                className={`text-[10px] font-semibold tracking-[0.2em] uppercase ${uiTheme.accentTextClass}`}
              >
                Namaste · Warm Welcome
              </p>
              <h1 className="font-display mt-0.5 text-xl font-semibold text-[#fff8eb] sm:text-2xl">
                Welcome to {weddingData.groom.name} &amp; {weddingData.bride.name}&rsquo;s Wedding
              </h1>
              <p className={`mt-0.5 text-[11px] tabular-nums ${uiTheme.subTextClass}`}>
                Mehendi ceremony begins in {welcomeSecondsLeft}s
              </p>
            </div>
          </div>
        </header>
      )}

      {/* Compact Royal Ceremony Strip showing Ceremony Name, Date & Time only */}
      {activeChapter && !isCardOpen && (
        <aside
          aria-label="Ceremony date and time"
          className="pointer-events-none fixed top-3.5 left-3.5 z-10 w-fit max-w-[calc(100vw-1.75rem)] sm:top-5 sm:left-5"
        >
          <div
            className={`rounded-xl border p-1 transition-colors duration-300 ${uiTheme.surfaceClass}`}
          >
            <div className={`rounded-lg border px-3.5 py-2 ${uiTheme.innerRingClass}`}>
              <h1 className="font-display text-lg leading-tight font-semibold text-[#fff8eb] sm:text-xl whitespace-nowrap">
                {activeChapter.title}
              </h1>

              <div
                className={`mt-1 flex items-center gap-1.5 text-[11px] font-medium tabular-nums sm:text-xs ${uiTheme.accentTextClass} whitespace-nowrap`}
              >
                <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{activeChapter.date}</span>
                <span aria-hidden="true">·</span>
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{activeChapter.time}</span>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* Royal Ceremony-Themed Previous, Next & Music Toggle Bar */}
      {stage !== 'doors' && !isCardOpen && (
        <SceneControlsDock
          activeStage={stage}
          isMuted={isMuted}
          onPrev={handlePrev}
          onNext={handleNext}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Embossed Invitation Card & RSVP (Revealed at end of Vivah & Saat Phere) */}
      {isCardOpen && (
        <InvitationCard
          onCloseToScene={() => {
            setIsCardOpen(false);
          }}
          onJumpToCeremony={enterCeremony}
        />
      )}
    </main>
  );
}
