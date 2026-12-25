import { ArrowLeft } from 'lucide-react';
import type { MoodId, PlayGameId } from '../lib/types';
import { audioEngine } from '../lib/audio';
import { BubblePop } from './games/BubblePop';
import { ColourWorld } from './games/ColourWorld';
import { DoodleAway } from './games/DoodleAway';

interface PlayUnwindProps {
  mood: MoodId;
  activeGame: PlayGameId;
  reducedMotion: boolean;
  onSelectGame: (game: PlayGameId) => void;
  onBackHome: () => void;
}

const GAME_TABS: Array<{ id: PlayGameId; label: string }> = [
  { id: 'bubbles', label: 'Bubble Pop' },
  { id: 'colour', label: 'Colour Your World' },
  { id: 'doodle', label: 'Doodle Away' },
];

/** Cozy timber & evening-sky windowsill strip framing the Art Desk */
function ArtDeskHeaderBanner() {
  return (
    <svg
      viewBox="0 0 320 34"
      className="pixel-art block h-auto w-full border-b-2 border-[#634250]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="deskWindowSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d173a" />
          <stop offset="65%" stopColor="#5c3e73" />
          <stop offset="100%" stopColor="#d9968c" />
        </linearGradient>
      </defs>
      {/* Window pane overlooking evening sky */}
      <rect x="0" y="0" width="320" height="24" fill="url(#deskWindowSky)" />
      <rect x="44" y="6" width="2" height="2" fill="#fce8a8" />
      <rect x="138" y="8" width="2" height="2" fill="#fbf2dc" />
      <rect x="230" y="5" width="2" height="2" fill="#fad6c2" />
      {/* Soft distant hills */}
      <path d="M0 24 L42 14 L88 22 L148 12 L212 20 L274 12 L320 20 L320 24 Z" fill="#2d234d" />
      {/* Wooden window frame & desk ledge */}
      <rect x="0" y="24" width="320" height="10" fill="#462e3d" />
      <rect x="0" y="24" width="320" height="2" fill="#755059" />
      {/* Left potted plant on sill */}
      <rect x="14" y="16" width="12" height="10" fill="#8f5c6c" />
      <rect x="18" y="10" width="4" height="6" fill="#669483" />
      <rect x="14" y="12" width="4" height="4" fill="#96c7a7" />
      <rect x="22" y="11" width="4" height="4" fill="#96c7a7" />
      {/* Ceramic paintbrush mug */}
      <rect x="268" y="14" width="10" height="12" fill="#8ec5eb" />
      <rect x="270" y="8" width="2" height="6" fill="#c99268" />
      <rect x="270" y="6" width="2" height="2" fill="#e8a2be" />
      <rect x="274" y="9" width="2" height="5" fill="#c99268" />
      <rect x="274" y="7" width="2" height="2" fill="#f6cf70" />
      {/* Warm brass lamp glow on right */}
      <circle cx="298" cy="18" r="14" fill="#fce8a8" opacity="0.28" className="animate-lamp" />
      <rect x="292" y="20" width="12" height="4" fill="#c9923a" />
      <rect x="297" y="10" width="2" height="10" fill="#e5b860" />
      <rect x="290" y="6" width="10" height="4" fill="#fce8a8" />
      {/* Tiny pastel paint swatches on desk edge */}
      <rect x="44" y="28" width="6" height="4" fill="#f5b89a" />
      <rect x="54" y="28" width="6" height="4" fill="#e8a2be" />
      <rect x="64" y="28" width="6" height="4" fill="#cbbcf6" />
      <rect x="74" y="28" width="6" height="4" fill="#96c7a7" />
      <rect x="84" y="28" width="6" height="4" fill="#fce8a8" />
    </svg>
  );
}

export function PlayUnwind({
  mood,
  activeGame,
  reducedMotion,
  onSelectGame,
  onBackHome,
}: PlayUnwindProps) {
  return (
    <section className="animate-scene-enter mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="world-signpost inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#f5b89a]" />
          Back to sanctuary
        </button>

        <div
          className="flex flex-wrap gap-1.5 rounded-lg border-2 border-[#6e527a] bg-[#2a1c2e] p-1"
          role="tablist"
          aria-label="Play and unwind activities"
        >
          {GAME_TABS.map((tab) => {
            const active = activeGame === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onSelectGame(tab.id);
                  audioEngine.playChime(523.25);
                }}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#f5b89a] text-[#291722]'
                    : 'text-[#e8d8b7] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="cozy-panel overflow-hidden rounded-xl">
        <ArtDeskHeaderBanner />
        <div className="p-5 sm:p-7">
          {activeGame === 'bubbles' && <BubblePop reducedMotion={reducedMotion} />}
          {activeGame === 'colour' && <ColourWorld />}
          {activeGame === 'doodle' && <DoodleAway mood={mood} />}
        </div>
      </div>
    </section>
  );
}
