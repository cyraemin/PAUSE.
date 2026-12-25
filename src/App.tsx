/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  MOOD_OPTIONS,
  type AiRecommendation,
  type MoodId,
  type PlayGameId,
  type SanctuaryView,
  type SoundTrackId,
} from './lib/types';
import { audioEngine } from './lib/audio';
import { fetchMoodRecommendation } from './lib/aiClient';
import { NightSkyBackdrop } from './components/NightSkyBackdrop';
import { PixelMoodIcon } from './components/PixelArt';
import { SanctuaryWorld } from './components/world/SanctuaryWorld';
import { SoundPlayerBar } from './components/SoundPlayerBar';
import { LetItFade } from './components/LetItFade';
import { PlayUnwind } from './components/PlayUnwind';
import { GratitudeJar } from './components/GratitudeJar';

const PREFS_KEY = 'pause_preferences_v1';
const NOTES_STORAGE_KEY = 'pause_gratitude_notes_v1';

interface SavedPrefs {
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
}

function loadPrefs(): SavedPrefs {
  const osReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { muted: false, volume: 0.55, reducedMotion: osReduced };
    const parsed = JSON.parse(raw);
    return {
      muted: Boolean(parsed.muted),
      volume: typeof parsed.volume === 'number' ? parsed.volume : 0.55,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean'
          ? parsed.reducedMotion
          : osReduced,
    };
  } catch {
    return { muted: false, volume: 0.55, reducedMotion: osReduced };
  }
}

function readNoteCount(): number {
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const initialPrefs = loadPrefs();
  const [view, setView] = useState<SanctuaryView>('home');
  const [playGame, setPlayGame] = useState<PlayGameId>('bubbles');
  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [recommendation, setRecommendation] = useState<AiRecommendation | null>(
    null
  );
  const [loadingRec, setLoadingRec] = useState(false);
  const recRequestIdRef = useRef(0);
  const [noteCount, setNoteCount] = useState(readNoteCount);

  const [activeTrack, setActiveTrack] = useState<SoundTrackId>('silence');
  const [muted, setMuted] = useState(initialPrefs.muted);
  const [volume, setVolume] = useState(initialPrefs.volume);
  const [reducedMotion, setReducedMotion] = useState(initialPrefs.reducedMotion);

  useEffect(() => {
    audioEngine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reducedMotion);
    try {
      window.localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ muted, volume, reducedMotion })
      );
    } catch {
      // ignore storage errors
    }
  }, [muted, volume, reducedMotion]);

  // Refresh jar count whenever returning to the sanctuary overlook
  useEffect(() => {
    if (view === 'home') {
      setNoteCount(readNoteCount());
    }
  }, [view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && view !== 'home') {
        setView('home');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view]);

  const navigate = (nextView: SanctuaryView, targetGame?: PlayGameId) => {
    audioEngine.playChime(nextView === 'home' ? 440 : 523.25);
    if (targetGame) setPlayGame(targetGame);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleSelectTrack = (track: SoundTrackId) => {
    setActiveTrack(track);
    if (track === 'silence') {
      audioEngine.stopAmbient();
    } else {
      if (muted) {
        setMuted(false);
        audioEngine.setMuted(false);
      }
      audioEngine.playAmbient(track);
    }
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    if (nextVol > 0 && muted) {
      setMuted(false);
      audioEngine.setMuted(false);
    }
  };

  const handleSelectMood = async (mood: MoodId) => {
    audioEngine.playChime(587.33);
    if (selectedMood === mood && recommendation && !loadingRec) {
      return;
    }
    setSelectedMood(mood);
    const reqId = ++recRequestIdRef.current;
    setLoadingRec(true);
    const rec = await fetchMoodRecommendation(mood);
    if (recRequestIdRef.current === reqId) {
      setRecommendation(rec);
      setLoadingRec(false);
    }
  };

  const openRecommendedActivity = (rec: AiRecommendation) => {
    if (rec.activityId === 'fade') navigate('fade');
    else if (rec.activityId === 'jar') navigate('jar');
    else navigate('play', rec.activityId);
  };

  const activeMood: MoodId = selectedMood || 'overwhelmed';

  return (
    <NightSkyBackdrop>
      {/* Minimal quiet game navigation bar */}
      <header className="sticky top-0 z-30 border-b border-[#4f3a59]/80 bg-[#181330]/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-pixel text-base text-[#fce8a8] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#fff7df] transition-colors sm:text-lg"
          >
            PAUSE.
          </button>

          <nav
            className="flex items-center gap-2.5 overflow-x-auto text-[11px] font-medium text-[#e8d8b7] sm:gap-6 sm:text-sm"
            aria-label="Sanctuary areas"
          >
            {(
              [
                { id: 'home', label: 'Sanctuary' },
                { id: 'fade', label: 'Let It Fade' },
                { id: 'play', label: 'Play' },
                { id: 'jar', label: 'Gratitude Jar' },
              ] as const
            ).map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                    active
                      ? 'border-b-2 border-[#f6cf70] text-[#fce8a8]'
                      : 'border-b-2 border-transparent hover:text-[#fbf2dc]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#5f4769] bg-[#2f2036] text-[#fbf2dc] transition-colors hover:bg-[#3f2c47] shrink-0 cursor-pointer"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#e8a2be]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#f6cf70]" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1">
        {view === 'home' && (
          <div className="animate-scene-enter mx-auto max-w-5xl space-y-5 px-4 pb-12 pt-5 sm:space-y-6 sm:px-6 sm:pt-7">
            {/* Playable Rooftop Conservatory Scene (centerpiece, no generic cards) */}
            <SanctuaryWorld
              noteCount={noteCount}
              reducedMotion={reducedMotion}
              onEnterView={navigate}
            />

            {/* Compact Timber Companion Dock: Optional Mood Check-In + Ambient Audio */}
            <section
              className="cozy-panel-soft rounded-xl p-4 sm:p-5"
              aria-labelledby="mood-heading"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h2
                  id="mood-heading"
                  className="font-pixel text-xs text-[#fce8a8] sm:text-sm"
                >
                  How does tonight feel?
                </h2>
                <span className="text-xs text-[#cbb8d4]">
                  Optional check-in · only the mood word is shared for ideas
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-2.5">
                {MOOD_OPTIONS.map((option) => {
                  const active = selectedMood === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleSelectMood(option.id)}
                      aria-pressed={active}
                      className={`flex flex-col items-center gap-1.5 rounded-lg border-2 px-2 py-2.5 text-center transition-all cursor-pointer ${
                        active
                          ? 'border-[#f6cf70] bg-[#3a284e] -translate-y-0.5'
                          : 'border-[#4a3769] bg-[#1e1638] hover:border-[#856db5] hover:bg-[#2a1f4a]'
                      }`}
                    >
                      <PixelMoodIcon mood={option.id} />
                      <span className="text-[11px] font-medium text-[#fbf2dc] whitespace-nowrap">
                        {option.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {loadingRec && (
                <p className="mt-3.5 text-xs text-[#e8d8b7]">
                  Finding a gentle spot for you...
                </p>
              )}

              {!loadingRec && recommendation && (
                <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#6e527a] bg-[#2a1d3b] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#fce8a8]">
                      {recommendation.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#f0e3d6] sm:text-sm">
                      {recommendation.message}
                    </p>
                    <p className="mt-1 text-[11px] text-[#cbb8d4]">
                      {recommendation.source === 'gemini'
                        ? 'AI-suggested spot'
                        : 'Offline suggestion'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openRecommendedActivity(recommendation)}
                    className="pixel-btn-primary rounded-md px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Step inside
                  </button>
                </div>
              )}
            </section>

            {/* Ambient Sound Player */}
            <SoundPlayerBar
              activeTrack={activeTrack}
              muted={muted}
              volume={volume}
              onSelectTrack={handleSelectTrack}
              onToggleMute={() => setMuted((m) => !m)}
              onVolumeChange={handleVolumeChange}
            />
          </div>
        )}

        {view === 'fade' && (
          <LetItFade
            mood={activeMood}
            activeTrack={activeTrack}
            muted={muted}
            volume={volume}
            reducedMotion={reducedMotion}
            onSelectTrack={handleSelectTrack}
            onToggleMute={() => setMuted((m) => !m)}
            onVolumeChange={handleVolumeChange}
            onBackHome={() => navigate('home')}
          />
        )}

        {view === 'play' && (
          <PlayUnwind
            mood={activeMood}
            activeGame={playGame}
            reducedMotion={reducedMotion}
            onSelectGame={setPlayGame}
            onBackHome={() => navigate('home')}
          />
        )}

        {view === 'jar' && <GratitudeJar onBackHome={() => navigate('home')} />}
      </main>

      {/* Quiet minimal footer */}
      <footer className="border-t border-[#3b2c4e] bg-[#140f26]/85">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-5 text-xs text-[#cbb8d4] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            PAUSE. is a casual student break space, not a clinical mental health service. Gratitude notes stay on your device.
          </p>
          <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#f6cf70]"
            />
            <span>Reduce motion</span>
          </label>
        </div>
      </footer>
    </NightSkyBackdrop>
  );
}
