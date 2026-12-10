import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import {
  CEREMONY_ORDER,
  STAGE_UI_THEMES,
  ceremonyChapters,
  type SceneStage,
} from '../data/weddingData';

interface SceneControlsDockProps {
  activeStage: SceneStage;
  isMuted: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleMute: () => void;
}

export function SceneControlsDock({
  activeStage,
  isMuted,
  onPrev,
  onNext,
  onToggleMute,
}: SceneControlsDockProps) {
  const activeIndex = CEREMONY_ORDER.indexOf(
    activeStage as (typeof CEREMONY_ORDER)[number]
  );
  const canGoPrev = activeIndex > 0;
  const activeChapter = ceremonyChapters.find((c) => c.id === activeStage);
  const uiTheme = STAGE_UI_THEMES[activeStage];

  const stepLabel =
    activeStage === 'welcome'
      ? 'Namaste Welcome'
      : activeChapter
      ? `${activeChapter.number} / 05 · ${activeChapter.shortLabel}`
      : 'Celebration';

  return (
    <nav
      aria-label="Ceremony navigation"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4"
    >
      <div
        className={`pointer-events-auto rounded-2xl border p-1 transition-colors duration-300 ${uiTheme.surfaceClass}`}
      >
        <div
          className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 sm:gap-3 ${uiTheme.innerRingClass}`}
        >
          <button
            type="button"
            onClick={onPrev}
            disabled={!canGoPrev}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#f2b844] whitespace-nowrap shrink-0 ${
              canGoPrev
                ? `${uiTheme.prevButtonClass} cursor-pointer`
                : 'border-white/15 bg-white/10 text-white/45 opacity-55 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <span
            className={`px-2 text-xs font-semibold tracking-wide tabular-nums whitespace-nowrap shrink-0 ${uiTheme.accentTextClass}`}
          >
            {stepLabel}
          </span>

          <button
            type="button"
            onClick={onNext}
            className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#f2b844] whitespace-nowrap shrink-0 cursor-pointer ${uiTheme.nextButtonClass}`}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="h-5 w-px bg-white/25" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute wedding music' : 'Mute wedding music'}
            title={isMuted ? 'Unmute music' : 'Mute music'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-[#f2b844] shrink-0 cursor-pointer ${uiTheme.prevButtonClass}`}
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className={`h-4 w-4 ${uiTheme.accentTextClass}`} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}
