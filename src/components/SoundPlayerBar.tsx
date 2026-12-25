import { Volume2, VolumeX } from 'lucide-react';
import { SOUND_TRACKS, type SoundTrackId } from '../lib/types';

interface SoundPlayerBarProps {
  activeTrack: SoundTrackId;
  muted: boolean;
  volume: number;
  onSelectTrack: (track: SoundTrackId) => void;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
  compact?: boolean;
}

export function SoundPlayerBar({
  activeTrack,
  muted,
  volume,
  onSelectTrack,
  onToggleMute,
  onVolumeChange,
  compact = false,
}: SoundPlayerBarProps) {
  return (
    <div
      className={`cozy-panel-warm rounded-lg ${
        compact ? 'px-3 py-2.5' : 'px-4 py-3 sm:px-5'
      }`}
      aria-label="Ambient sound player"
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Choose ambient sound"
        >
          <span className="mr-1.5 font-pixel text-[10px] text-[#f5b89a] whitespace-nowrap">
            Audio
          </span>
          {SOUND_TRACKS.map((track) => {
            const isActive = activeTrack === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(track.id)}
                aria-pressed={isActive}
                title={track.subtitle}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#f6cf70] text-[#24182e]'
                    : 'bg-[#3b283a] text-[#efe0d2] hover:bg-[#4e354c] hover:text-[#fbf2dc]'
                }`}
              >
                {track.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            aria-pressed={muted}
            className="flex h-8 w-8 items-center justify-center rounded-md bg-[#3b283a] text-[#fbf2dc] transition-colors hover:bg-[#4e354c] cursor-pointer"
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-4 w-4 text-[#e8a2be]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#f6cf70]" />
            )}
          </button>
          <label className="sr-only" htmlFor={compact ? 'compact-volume' : 'ambient-volume'}>
            Audio volume
          </label>
          <input
            id={compact ? 'compact-volume' : 'ambient-volume'}
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="pause-slider w-24 sm:w-28"
          />
        </div>
      </div>
    </div>
  );
}
