import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  SOUND_TRACKS,
  type MoodId,
  type SoundTrackId,
} from '../lib/types';
import { fetchAffirmations } from '../lib/aiClient';
import { getFallbackAffirmations } from '../lib/fallbacks';
import { audioEngine } from '../lib/audio';
import { GlowingStarShape } from './PixelArt';

interface LetItFadeProps {
  mood: MoodId;
  activeTrack: SoundTrackId;
  muted: boolean;
  volume: number;
  reducedMotion: boolean;
  onSelectTrack: (track: SoundTrackId) => void;
  onToggleMute: () => void;
  onVolumeChange: (volume: number) => void;
  onBackHome: () => void;
}

type FadePhase = 'setup' | 'session' | 'complete';
type BreathingStyle = 'guided' | 'natural';

const DURATIONS = [
  { minutes: 1, label: '1 min' },
  { minutes: 2, label: '2 min' },
  { minutes: 5, label: '5 min' },
];

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/** Shared Starlight Balcony twilight backdrop matching the Rooftop Conservatory */
function BalconyTwilightBackdrop() {
  return (
    <svg
      viewBox="0 0 320 180"
      className="pixel-art pointer-events-none absolute inset-0 h-full w-full object-cover"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fadeSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#17122e" />
          <stop offset="32%" stopColor="#2c2254" />
          <stop offset="58%" stopColor="#583c75" />
          <stop offset="80%" stopColor="#a86d84" />
          <stop offset="100%" stopColor="#eab099" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="320" height="180" fill="url(#fadeSky)" />
      {/* Distant moon on upper right */}
      <circle cx="272" cy="36" r="22" fill="#fce8a8" opacity="0.2" />
      <rect x="266" y="28" width="12" height="16" fill="#fce8a8" />
      <rect x="264" y="30" width="16" height="12" fill="#f6cf70" />
      {/* Quiet twinkling stars */}
      <g className="animate-twinkle" fill="#fbf2dc">
        <rect x="34" y="22" width="2" height="2" />
        <rect x="78" y="38" width="2" height="2" />
        <rect x="132" y="18" width="2" height="2" />
        <rect x="218" y="26" width="2" height="2" />
        <rect x="294" y="54" width="2" height="2" />
      </g>
      {/* Drifting peach clouds */}
      <g className="animate-drift-slow" opacity="0.72">
        <rect x="22" y="114" width="56" height="6" fill="#c78b9c" />
        <rect x="32" y="108" width="34" height="6" fill="#e6b0a8" />
        <rect x="224" y="108" width="66" height="6" fill="#c78b9c" />
        <rect x="236" y="102" width="40" height="6" fill="#ecc0b2" />
      </g>
      {/* Valley ridge */}
      <path
        d="M0 148 L36 128 L76 140 L122 124 L172 142 L222 126 L274 140 L320 124 L320 180 L0 180 Z"
        fill="#2c224c"
      />
      {/* Balcony railing silhouette */}
      <rect x="0" y="158" width="320" height="4" fill="#634250" />
      <rect x="0" y="158" width="320" height="1" fill="#9c7374" />
      <rect x="0" y="162" width="320" height="18" fill="#2e1f2d" />
      <g fill="#452e3e">
        {[24, 56, 88, 120, 152, 184, 216, 248, 280].map((bx) => (
          <rect key={bx} x={bx} y="162" width="4" height="18" />
        ))}
      </g>
      {/* Warm fairy string across very top */}
      <path d="M0 8 Q80 20 160 8 Q240 20 320 8" fill="none" stroke="#422c3e" strokeWidth="1.2" />
      {[42, 82, 122, 198, 238, 278].map((lx, i) => (
        <g key={lx} className="animate-lamp" style={{ animationDelay: `${i * 0.4}s` }}>
          <circle cx={lx} cy={13} r="5" fill="#fce8a8" opacity="0.28" />
          <rect x={lx - 1} y={12} width="2" height="2" fill="#fce8a8" />
        </g>
      ))}
    </svg>
  );
}

export function LetItFade({
  mood,
  activeTrack,
  muted,
  volume,
  reducedMotion,
  onSelectTrack,
  onToggleMute,
  onVolumeChange,
  onBackHome,
}: LetItFadeProps) {
  const [phase, setPhase] = useState<FadePhase>('setup');
  const [worryInput, setWorryInput] = useState('');
  const [displayedWorry, setDisplayedWorry] = useState('');
  const [allowWorryContext, setAllowWorryContext] = useState(false);
  const [durationMinutes, setDurationMinutes] = useState(1);
  const [breathingStyle, setBreathingStyle] = useState<BreathingStyle>('guided');

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [affirmations, setAffirmations] = useState<string[]>(
    () => getFallbackAffirmations(mood).affirmations
  );
  const [affirmationSource, setAffirmationSource] = useState<'gemini' | 'fallback'>(
    'fallback'
  );
  const [loadingAffirmations, setLoadingAffirmations] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sessionTokenRef = useRef(0);
  const totalSeconds = durationMinutes * 60;

  useEffect(() => {
    setAffirmations(getFallbackAffirmations(mood).affirmations);
  }, [mood]);

  useEffect(() => {
    if (phase !== 'session' || paused) return;

    const startedAt = performance.now() - elapsedSeconds * 1000;
    const interval = window.setInterval(() => {
      const nextElapsed = (performance.now() - startedAt) / 1000;
      if (nextElapsed >= totalSeconds) {
        setElapsedSeconds(totalSeconds);
        setPhase('complete');
        audioEngine.playStarShimmer();
        window.clearInterval(interval);
      } else {
        setElapsedSeconds(nextElapsed);
      }
    }, 100);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, paused, totalSeconds]);

  useEffect(() => {
    if (phase !== 'complete') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 640;
    const height = canvas.clientHeight || 360;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const colors = ['#f6cf70', '#fce8a8', '#f5b89a', '#e8a2be', '#cbbcf6', '#fbf2dc'];
    const count = reducedMotion ? 16 : 64;
    const particles = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = reducedMotion ? 0.25 : 0.6 + Math.random() * 1.9;
      return {
        x: width / 2,
        y: height * 0.44,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.3,
        size: 3 + Math.floor(Math.random() * 4),
        life: 1,
        decay: reducedMotion ? 0.004 : 0.005 + Math.random() * 0.006,
        color: colors[i % colors.length],
      };
    });

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = 0;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.008;
        p.life = Math.max(0, p.life - p.decay);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
      if (alive > 0) rafId = window.requestAnimationFrame(draw);
    };
    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, reducedMotion]);

  const startSession = async (skipWorry = false) => {
    audioEngine.playChime(587.33);
    const cleanWorry = skipWorry ? '' : worryInput.trim();
    setDisplayedWorry(cleanWorry);
    setElapsedSeconds(0);
    setPaused(false);
    setPhase('session');

    if (activeTrack !== 'silence') {
      audioEngine.playAmbient(activeTrack);
    }

    setLoadingAffirmations(true);
    const token = ++sessionTokenRef.current;
    const res = await fetchAffirmations(
      mood,
      cleanWorry,
      !skipWorry && allowWorryContext && cleanWorry.length > 0
    );
    if (sessionTokenRef.current === token) {
      setAffirmations(res.affirmations);
      setAffirmationSource(res.source);
      setLoadingAffirmations(false);
    }
  };

  const handleStop = () => {
    sessionTokenRef.current += 1;
    audioEngine.playChime(392.0);
    setPhase('setup');
    setPaused(false);
    setElapsedSeconds(0);
    setLoadingAffirmations(false);
  };

  const progress = Math.min(1, elapsedSeconds / Math.max(1, totalSeconds));
  const starFadeOpacity = Math.max(0.08, 1 - progress * 0.92);
  const textFadeOpacity = Math.max(0, 1 - progress * 1.12);

  const cyclePos = elapsedSeconds % 10;
  let breathLabel = 'Breathe at your own pace';
  let breathScale = 1;
  if (breathingStyle === 'guided') {
    if (cyclePos < 4) {
      breathLabel = 'Breathe in gently...';
      breathScale = reducedMotion ? 1 : 0.92 + (cyclePos / 4) * 0.2;
    } else if (cyclePos < 6) {
      breathLabel = 'Hold softly...';
      breathScale = reducedMotion ? 1 : 1.12;
    } else {
      breathLabel = 'Let it go...';
      breathScale = reducedMotion ? 1 : 1.12 - ((cyclePos - 6) / 4) * 0.2;
    }
  }

  const affirmationIndex =
    Math.floor(
      elapsedSeconds / Math.max(12, totalSeconds / Math.max(1, affirmations.length))
    ) % affirmations.length;
  const currentAffirmation = affirmations[affirmationIndex] || affirmations[0];

  return (
    <section className="animate-scene-enter mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="world-signpost inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#f6cf70]" />
          Back to sanctuary
        </button>
        <span className="font-pixel text-xs text-[#fce8a8]">
          Starlight Balcony
        </span>
      </div>

      {phase === 'setup' && (
        <div className="overflow-hidden rounded-xl border-2 border-[#6e527a] shadow-[0_20px_50px_rgba(9,6,22,0.5)]">
          {/* Scenic Balcony Sky Stage */}
          <div className="relative px-6 py-10 text-center sm:py-12">
            <BalconyTwilightBackdrop />
            <div className="relative z-10 mx-auto max-w-2xl">
              <div className="mx-auto mb-3 h-20 w-20 animate-float-slow">
                <GlowingStarShape opacity={0.96} />
              </div>
              <h1 className="font-pixel text-xl text-[#fbf2dc] drop-shadow-[0_2px_10px_rgba(16,11,32,0.85)] sm:text-3xl">
                What&apos;s on your mind?
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#fae8d2] drop-shadow-[0_2px_8px_rgba(16,11,32,0.9)] sm:text-base">
                Place one thought inside the wishing star and watch it fade across the evening sky—or skip writing and simply breathe.
              </p>
            </div>
          </div>

          {/* Warm Timber Setup Tray */}
          <div className="bg-[#231836] border-t-2 border-[#634250] px-6 py-6 sm:px-8 sm:py-7">
            <div className="mx-auto max-w-xl space-y-5">
              <div>
                <label
                  htmlFor="worry-input"
                  className="mb-2 block text-xs font-medium text-[#e8d8b7]"
                >
                  Optional thought to set aside
                </label>
                <textarea
                  id="worry-input"
                  rows={2}
                  maxLength={180}
                  value={worryInput}
                  onChange={(e) => setWorryInput(e.target.value)}
                  placeholder="e.g., My lab report feels huge tonight..."
                  className="w-full resize-none rounded-lg border-2 border-[#5c436b] bg-[#161028] px-4 py-3 text-sm text-[#fbf2dc] placeholder:text-[#8b7aa3] focus:border-[#f6cf70] focus:outline-none"
                />
                <div className="mt-2 flex items-start justify-between gap-4 text-xs text-[#cbb8d4]">
                  <label className="flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={allowWorryContext}
                      onChange={(e) => setAllowWorryContext(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#f6cf70]"
                    />
                    <span>
                      Allow AI to tailor affirmations to this note (off by default for privacy; never stored).
                    </span>
                  </label>
                  <span className="tabular-nums shrink-0">{worryInput.length}/180</span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="mb-2 block text-xs font-medium text-[#e8d8b7]">
                    Session length
                  </span>
                  <div className="flex gap-2" role="group" aria-label="Session duration">
                    {DURATIONS.map((opt) => (
                      <button
                        key={opt.minutes}
                        type="button"
                        onClick={() => {
                          setDurationMinutes(opt.minutes);
                          audioEngine.playChime(440);
                        }}
                        aria-pressed={durationMinutes === opt.minutes}
                        className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          durationMinutes === opt.minutes
                            ? 'bg-[#f6cf70] text-[#24182e]'
                            : 'bg-[#31234a] text-[#e7ddfb] hover:bg-[#3f2e5e]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-medium text-[#e8d8b7]">
                    Breathing pace
                  </span>
                  <div className="flex gap-2" role="group" aria-label="Breathing style">
                    <button
                      type="button"
                      onClick={() => {
                        setBreathingStyle('guided');
                        audioEngine.playChime(493.88);
                      }}
                      aria-pressed={breathingStyle === 'guided'}
                      className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        breathingStyle === 'guided'
                          ? 'bg-[#f5b89a] text-[#2b1a24]'
                          : 'bg-[#31234a] text-[#e7ddfb] hover:bg-[#3f2e5e]'
                      }`}
                    >
                      Guided rhythm
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBreathingStyle('natural');
                        audioEngine.playChime(493.88);
                      }}
                      aria-pressed={breathingStyle === 'natural'}
                      className={`flex-1 rounded-md px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        breathingStyle === 'natural'
                          ? 'bg-[#f5b89a] text-[#2b1a24]'
                          : 'bg-[#31234a] text-[#e7ddfb] hover:bg-[#3f2e5e]'
                      }`}
                    >
                      Own pace
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <span className="mb-2 block text-xs font-medium text-[#e8d8b7]">
                  Background sound
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Background sound">
                  {SOUND_TRACKS.map((track) => (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onSelectTrack(track.id)}
                      aria-pressed={activeTrack === track.id}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        activeTrack === track.id
                          ? 'bg-[#cbbcf6] text-[#1e1535]'
                          : 'bg-[#31234a] text-[#e7ddfb] hover:bg-[#3f2e5e]'
                      }`}
                    >
                      {track.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => startSession(false)}
                  className="pixel-btn-primary inline-flex items-center gap-2 rounded-md px-6 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  Begin pause
                </button>
                <button
                  type="button"
                  onClick={() => startSession(true)}
                  className="pixel-btn-secondary inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium cursor-pointer"
                >
                  Skip writing &amp; begin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {phase === 'session' && (
        <div className="relative overflow-hidden rounded-xl border-2 border-[#6e527a] shadow-[0_22px_58px_rgba(9,6,22,0.58)]">
          <div className="relative px-6 py-8 text-center sm:px-10 sm:py-10">
            <BalconyTwilightBackdrop />

            <div className="relative z-10">
              <div className="flex items-center justify-between text-xs text-[#fbf2dc]/90 drop-shadow">
                <span>{breathingStyle === 'guided' ? 'Guided breath' : 'Natural breath'}</span>
                <span className="tabular-nums font-semibold text-[#fce8a8]">
                  {formatClock(totalSeconds - elapsedSeconds)} left
                </span>
              </div>

              <div className="relative mx-auto my-8 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div
                  className="relative flex h-full w-full items-center justify-center transition-transform duration-300 ease-out"
                  style={{ transform: `scale(${breathScale})` }}
                >
                  <GlowingStarShape opacity={starFadeOpacity} />
                  <div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center px-12 text-center transition-opacity duration-500"
                    style={{ opacity: textFadeOpacity }}
                  >
                    <p className="line-clamp-4 text-sm font-semibold leading-snug text-[#332210]">
                      {displayedWorry || 'Just breathing'}
                    </p>
                  </div>
                </div>
              </div>

              <p
                className="font-pixel text-sm text-[#fce8a8] drop-shadow-[0_2px_6px_rgba(16,11,32,0.9)] sm:text-base"
                aria-live="polite"
              >
                {paused ? 'Paused' : breathLabel}
              </p>

              <div className="mx-auto mt-5 min-h-[3.5rem] max-w-lg rounded-lg bg-[#1c1433]/65 px-5 py-3">
                <p className="text-base leading-relaxed text-[#fbf2dc]">
                  {currentAffirmation}
                </p>
                <p className="mt-1 text-xs text-[#e8d8b7]/80">
                  {loadingAffirmations
                    ? 'Finding a gentle note...'
                    : affirmationSource === 'gemini'
                      ? 'Tailored affirmation'
                      : 'Gentle reminder'}
                </p>
              </div>
            </div>
          </div>

          {/* Slim timber control ribbon */}
          <div className="border-t-2 border-[#634250] bg-[#24182e] px-5 py-4">
            <div className="mx-auto mb-3 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-[#3a2a4d]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#cbbcf6] via-[#f5b89a] to-[#f6cf70] transition-[width] duration-150"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPaused((p) => !p);
                  audioEngine.playChime(paused ? 523.25 : 392.0);
                }}
                className="pixel-btn-primary inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-semibold cursor-pointer"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {paused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="pixel-btn-secondary inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium cursor-pointer"
              >
                <Square className="h-3.5 w-3.5" />
                Stop
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                className="pixel-btn-secondary inline-flex h-10 w-10 items-center justify-center rounded-md cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="h-4 w-4 text-[#e8a2be]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#f6cf70]" />
                )}
              </button>
              <input
                type="range"
                aria-label="Session volume"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => onVolumeChange(Number(e.target.value))}
                className="pause-slider w-24"
              />
            </div>
          </div>
        </div>
      )}

      {phase === 'complete' && (
        <div className="relative overflow-hidden rounded-xl border-2 border-[#6e527a] px-6 py-16 text-center shadow-[0_22px_58px_rgba(9,6,22,0.58)] sm:px-10">
          <BalconyTwilightBackdrop />
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            aria-hidden="true"
          />
          <div className="relative z-20 mx-auto max-w-lg rounded-xl bg-[#1c1433]/72 px-6 py-8">
            <div className="mx-auto mb-5 h-20 w-20 animate-float-slow">
              <GlowingStarShape opacity={0.96} />
            </div>
            <h2 className="font-pixel text-xl leading-relaxed text-[#fce8a8] sm:text-2xl">
              You took a pause.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#fbf2dc] sm:text-lg">
              The sky has room for more than your worries. So does your day.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setPhase('setup');
                  setWorryInput('');
                  setDisplayedWorry('');
                  setElapsedSeconds(0);
                }}
                className="pixel-btn-primary inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Start another pause
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="pixel-btn-secondary inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium cursor-pointer"
              >
                Return to sanctuary
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
