import { MailOpen } from 'lucide-react';
import { weddingData } from '../data/weddingData';

interface DoorOpenSealProps {
  onOpenDoors: () => void;
}

export function DoorOpenSeal({ onOpenDoors }: DoorOpenSealProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-8">
      {/* Subtle top title above the closed modern archway */}
      <div className="text-center">
        <p className="text-xs font-medium tracking-[0.22em] text-[#e6b868] uppercase">
          {weddingData.wedding.date} · {weddingData.wedding.venue}
        </p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-[#fff8eb] sm:text-4xl">
          {weddingData.groom.name} &amp; {weddingData.bride.name}
        </h1>
      </div>

      {/* Royal Red Button centered directly between the closed double doors */}
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={onOpenDoors}
          aria-label="Open wedding doors and view invitation"
          className="pointer-events-auto group flex h-24 w-24 flex-col items-center justify-center rounded-full border-2 border-[#f2b844] bg-[#a81031] text-[#fff8eb] shadow-[0_14px_40px_rgba(0,0,0,0.65)] transition-transform duration-150 hover:scale-105 hover:bg-[#c2143a] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f2b844] cursor-pointer sm:h-28 sm:w-28"
        >
          <MailOpen className="h-6 w-6 text-[#f2b844] transition-transform duration-150 group-hover:scale-110" aria-hidden="true" />
          <span className="mt-1.5 text-xs font-semibold tracking-wider uppercase">
            Open
          </span>
        </button>
      </div>

      <p className="text-xs text-[#e6d6c3]">
        Tap the red seal between the doors to open your invitation
      </p>
    </div>
  );
}
