import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Shuffle, Trash2, X } from 'lucide-react';
import {
  NOTE_COLORS,
  type GratitudeNote,
  type NoteColorId,
} from '../lib/types';
import { audioEngine } from '../lib/audio';

const STORAGE_KEY = 'pause_gratitude_notes_v1';
const VALID_COLORS = new Set<NoteColorId>(NOTE_COLORS.map((c) => c.id));

function getColorMeta(id: NoteColorId) {
  return NOTE_COLORS.find((c) => c.id === id) || NOTE_COLORS[0];
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function loadSavedNotes(): GratitudeNote[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is GratitudeNote =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.text === 'string' &&
          typeof item.createdAt === 'string'
      )
      .map((item) => ({
        id: item.id,
        text: item.text.slice(0, 220),
        color: VALID_COLORS.has(item.color) ? item.color : 'cream',
        createdAt: item.createdAt,
      }));
  } catch {
    return [];
  }
}

export function GratitudeJar({ onBackHome }: { onBackHome: () => void }) {
  const [notes, setNotes] = useState<GratitudeNote[]>(loadSavedNotes);
  const [noteText, setNoteText] = useState('');
  const [selectedColor, setSelectedColor] = useState<NoteColorId>('blush');
  const [droppingColor, setDroppingColor] = useState<NoteColorId | null>(null);
  const [droppingNoteId, setDroppingNoteId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<GratitudeNote | null>(null);
  const [showList, setShowList] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const dropTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      setErrorMsg('Could not save locally. Your browser storage may be full.');
    }
  }, [notes]);

  useEffect(() => {
    return () => {
      if (dropTimerRef.current !== null) {
        window.clearTimeout(dropTimerRef.current);
      }
    };
  }, []);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!trimmed) {
      setErrorMsg('Write even one small thing before folding your note.');
      return;
    }
    setErrorMsg('');
    const newNote: GratitudeNote = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      color: selectedColor,
      createdAt: new Date().toISOString(),
    };

    // Persist immediately so navigating away mid-animation never loses a note
    setNotes((prev) => [newNote, ...prev]);
    setDroppingColor(selectedColor);
    setDroppingNoteId(newNote.id);
    setConfirmDeleteId(null);
    audioEngine.playPaperRustle();
    setNoteText('');

    if (dropTimerRef.current !== null) {
      window.clearTimeout(dropTimerRef.current);
    }
    dropTimerRef.current = window.setTimeout(() => {
      setDroppingColor(null);
      setDroppingNoteId(null);
      dropTimerRef.current = null;
    }, 1050);
  };

  const handlePickRandom = () => {
    if (notes.length === 0) return;
    audioEngine.playChime(659.25);
    const pool =
      selectedNote && notes.length > 1
        ? notes.filter((n) => n.id !== selectedNote.id)
        : notes;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setSelectedNote(pick);
    setConfirmDeleteId(null);
  };

  const handleDeleteNote = (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }
    audioEngine.playChime(329.63);
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedNote?.id === id) setSelectedNote(null);
    setConfirmDeleteId(null);
  };

  const visibleJarNotes = notes
    .filter((note) => note.id !== droppingNoteId)
    .slice(0, 18);

  return (
    <section className="animate-scene-enter mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="world-signpost inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-[#cbbcf6]" />
          Back to sanctuary
        </button>
        <span className="font-pixel text-xs text-[#cbbcf6]">Moonlit Shelf</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Cozy moonlit conservatory windowsill jar scene */}
        <div className="cozy-panel-warm flex flex-col justify-between rounded-xl p-5 sm:p-6 lg:col-span-6">
          <div>
            <h1 className="font-pixel text-lg text-[#fce8a8]">
              Gratitude Jar
            </h1>
            <p className="mt-1 text-sm text-[#e8d8b7]/85">
              Every note rests privately on this device in local storage.
            </p>
          </div>

          <div className="relative mx-auto my-5 w-full max-w-md overflow-hidden rounded-lg border-2 border-[#755059] bg-[#181330]">
            <svg viewBox="0 0 280 236" className="pixel-art block h-auto w-full">
              <defs>
                <linearGradient id="shelfWinSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#17122e" />
                  <stop offset="42%" stopColor="#3c2b66" />
                  <stop offset="76%" stopColor="#9e6480" />
                  <stop offset="100%" stopColor="#ebb098" />
                </linearGradient>
                <radialGradient id="jarShelfGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fce8a8" stopOpacity="0.45" />
                  <stop offset="60%" stopColor="#8ec5eb" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#26184f" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Timber window frame */}
              <rect x="0" y="0" width="280" height="190" fill="#3a2736" />
              <rect x="16" y="14" width="248" height="168" fill="url(#shelfWinSky)" />
              {/* Distant peach-purple hills outside */}
              <path
                d="M16 154 L58 134 L104 148 L156 130 L214 148 L264 132 L264 182 L16 182 Z"
                fill="#2e234e"
              />
              {/* Window mullions */}
              <rect x="138" y="14" width="4" height="168" fill="#462e3e" />
              <rect x="16" y="96" width="248" height="4" fill="#462e3e" />

              {/* Moon & stars outside */}
              <circle cx="212" cy="48" r="24" fill="#fce8a8" opacity="0.2" />
              <rect x="206" y="38" width="12" height="4" fill="#fbf2dc" />
              <rect x="202" y="42" width="20" height="12" fill="#f6cf70" />
              <rect x="206" y="54" width="12" height="4" fill="#e5b860" />
              <g className="animate-twinkle" fill="#fbf2dc">
                <rect x="46" y="32" width="2" height="2" />
                <rect x="86" y="54" width="2" height="2" />
                <rect x="164" y="36" width="2" height="2" />
                <rect x="64" y="80" width="2" height="2" />
                <rect x="236" y="78" width="2" height="2" />
              </g>

              {/* Soft string fairy lights across window top */}
              <path d="M16 20 Q78 32 140 20 Q202 32 264 20" fill="none" stroke="#4d3544" strokeWidth="1.2" />
              {[48, 86, 118, 168, 200, 238].map((lx, i) => (
                <g key={lx} className="animate-lamp" style={{ animationDelay: `${i * 0.4}s` }}>
                  <circle cx={lx} cy={25} r="5" fill="#fce8a8" opacity="0.3" />
                  <rect x={lx - 1} y={24} width="2" height="2" fill="#fce8a8" />
                </g>
              ))}

              {/* Warm cedar windowsill shelf */}
              <rect x="0" y="182" width="280" height="54" fill="#462f3e" />
              <rect x="0" y="182" width="280" height="6" fill="#755059" />
              <rect x="0" y="182" width="280" height="2" fill="#9c706f" />
              <rect x="0" y="206" width="280" height="4" fill="#32202d" />

              {/* Terracotta potted sprout on left */}
              <g>
                <rect x="26" y="164" width="28" height="24" fill="#8f5c6c" />
                <rect x="22" y="160" width="36" height="6" fill="#ab6e7b" />
                <rect x="38" y="140" width="4" height="20" fill="#5b9482" />
                <rect x="30" y="142" width="10" height="6" fill="#81bf9e" />
                <rect x="40" y="138" width="10" height="6" fill="#96c7a7" />
                <rect x="36" y="132" width="8" height="8" fill="#e8a2be" />
                <rect x="38" y="134" width="4" height="4" fill="#fce8a8" />
              </g>

              {/* Flickering beeswax candle on right */}
              <g>
                <circle cx="238" cy="152" r="18" fill="#f6cf70" opacity="0.24" className="animate-lamp" />
                <rect x="230" y="164" width="16" height="24" fill="#fbf2dc" />
                <rect x="237" y="156" width="2" height="8" fill="#4f3e2e" />
                <rect x="235" y="148" width="6" height="8" fill="#f6cf70" />
                <rect x="237" y="150" width="2" height="4" fill="#fff9e8" />
              </g>

              {/* Tiny stacked pocket journals */}
              <rect x="196" y="180" width="28" height="6" fill="#9e88dc" />
              <rect x="198" y="174" width="24" height="6" fill="#e8a2be" />

              {/* Corked Magical Glass Gratitude Jar */}
              <g>
                <circle cx="136" cy="136" r="56" fill="url(#jarShelfGlow)" />
                {/* Cork lid */}
                <rect x="104" y="54" width="64" height="10" fill="#c79e6b" />
                <rect x="108" y="50" width="56" height="4" fill="#dfb57e" />
                {/* Glass rim & neck */}
                <rect x="100" y="64" width="72" height="8" fill="#c7e5f7" opacity="0.65" />
                <rect x="106" y="72" width="60" height="8" fill="#cbbcf6" opacity="0.28" />
                {/* Jar body fill */}
                <rect x="84" y="80" width="104" height="108" fill="#8ec5eb" opacity="0.16" />
                {/* Crisp jar glass outline */}
                <rect x="80" y="80" width="4" height="108" fill="#e7ddfb" opacity="0.72" />
                <rect x="188" y="80" width="4" height="108" fill="#e7ddfb" opacity="0.72" />
                <rect x="84" y="186" width="104" height="6" fill="#fbf2dc" opacity="0.78" />
                <rect x="84" y="80" width="22" height="4" fill="#e7ddfb" opacity="0.62" />
                <rect x="166" y="80" width="22" height="4" fill="#e7ddfb" opacity="0.62" />

                {/* Folded pastel paper notes stacked inside jar */}
                {visibleJarNotes.map((note, idx) => {
                  const meta = getColorMeta(note.color);
                  const row = Math.floor(idx / 3);
                  const col = idx % 3;
                  const x = 92 + col * 29 + (row % 2 === 0 ? 0 : 3);
                  const y = 166 - row * 16;
                  const rotate = ((idx * 17) % 14) - 7;
                  return (
                    <g
                      key={note.id}
                      transform={`rotate(${rotate} ${x + 12} ${y + 7})`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Open gratitude note from ${formatDate(note.createdAt)}`}
                      className="cursor-pointer transition-opacity hover:opacity-85 focus-visible:opacity-100"
                      onClick={() => {
                        setSelectedNote(note);
                        setConfirmDeleteId(null);
                        audioEngine.playChime(587.33);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedNote(note);
                          setConfirmDeleteId(null);
                          audioEngine.playChime(587.33);
                        }
                      }}
                    >
                      <rect
                        x={x}
                        y={y}
                        width="24"
                        height="13"
                        fill={meta.bg}
                        stroke={meta.border}
                        strokeWidth="1.5"
                      />
                      <path
                        d={`M${x} ${y} L${x + 12} ${y + 7} L${x + 24} ${y}`}
                        fill={meta.fold}
                        stroke={meta.border}
                        strokeWidth="1"
                      />
                    </g>
                  );
                })}

                {/* Glass reflection highlight */}
                <rect x="90" y="92" width="4" height="40" fill="#fbf2dc" opacity="0.48" />
                <rect x="90" y="138" width="4" height="12" fill="#fbf2dc" opacity="0.3" />

                {/* Floating tiny fireflies */}
                <g className="animate-firefly" fill="#fce8a8">
                  <rect x="70" y="68" width="2" height="2" />
                  <rect x="200" y="76" width="2" height="2" />
                </g>
              </g>
            </svg>

            {droppingColor && (
              <div
                aria-hidden="true"
                className="animate-note-drop pointer-events-none absolute left-1/2 top-[34%] h-7 w-12 rounded-[2px] border-2 shadow-lg"
                style={{
                  backgroundColor: getColorMeta(droppingColor).bg,
                  borderColor: getColorMeta(droppingColor).border,
                }}
              >
                <div
                  className="mx-auto h-0 w-0 border-l-[22px] border-r-[22px] border-t-[11px] border-l-transparent border-r-transparent"
                  style={{ borderTopColor: getColorMeta(droppingColor).fold }}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-[#e8d8b7]/85 tabular-nums">
              {notes.length === 0
                ? 'Empty jar — ready when you are'
                : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'} tucked inside`}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handlePickRandom}
                disabled={notes.length === 0}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium disabled:opacity-45 cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#f6cf70]" />
                Revisit random
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowList((s) => !s);
                  audioEngine.playChime(440);
                }}
                className="pixel-btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#f5b89a]" />
                {showList ? 'Hide notes' : 'View all'}
              </button>
            </div>
          </div>
        </div>

        {/* Right: Write a gratitude note + unfolded paper card */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <form onSubmit={handleAddNote} className="cozy-panel rounded-xl p-5 sm:p-6">
            <h2 className="font-pixel text-base text-[#fce8a8]">
              Write one small good thing
            </h2>
            <p className="mt-1 text-sm text-[#e8d8b7]/85">
              It can be tiny: warm tea, finishing one slide, a quiet walk, or a funny text.
            </p>

            <label htmlFor="gratitude-input" className="sr-only">
              Gratitude note text
            </label>
            <textarea
              id="gratitude-input"
              rows={3}
              maxLength={220}
              value={noteText}
              onChange={(e) => {
                setNoteText(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Today I'm grateful for..."
              className="mt-4 w-full resize-none rounded-lg border-2 border-[#5c436b] bg-[#161028] px-4 py-3 text-sm text-[#fbf2dc] placeholder:text-[#8b7aa3] focus:border-[#f6cf70] focus:outline-none"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs text-[#cbb8d4]">
              <span className="text-[#f5b89a]">{errorMsg}</span>
              <span className="tabular-nums">{noteText.length}/220</span>
            </div>

            <div className="mt-4">
              <span className="mb-2 block text-xs font-medium text-[#e8d8b7]">
                Paper colour
              </span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choose note paper colour">
                {NOTE_COLORS.map((swatch) => {
                  const active = selectedColor === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => {
                        setSelectedColor(swatch.id);
                        audioEngine.playChime(523.25);
                      }}
                      aria-label={swatch.label}
                      aria-pressed={active}
                      title={swatch.label}
                      className={`h-8 w-8 rounded-md border-2 transition-transform cursor-pointer ${
                        active
                          ? 'scale-110 ring-2 ring-[#f6cf70]/60'
                          : 'opacity-85 hover:opacity-100 hover:scale-105'
                      }`}
                      style={{
                        backgroundColor: swatch.bg,
                        borderColor: active ? '#f6cf70' : swatch.border,
                      }}
                    />
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={droppingColor !== null}
              className="pixel-btn-primary mt-5 w-full rounded-md px-5 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {droppingColor ? 'Folding into jar...' : 'Fold & drop in jar'}
            </button>
          </form>

          {selectedNote && (
            <div
              className="rounded-lg border-2 p-5 shadow-lg transition-all"
              style={{
                backgroundColor: getColorMeta(selectedNote.color).bg,
                borderColor: getColorMeta(selectedNote.color).border,
                color: getColorMeta(selectedNote.color).text,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium opacity-70">
                  {formatDate(selectedNote.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedNote(null);
                    setConfirmDeleteId(null);
                  }}
                  aria-label="Close note"
                  className="rounded p-1 opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-base leading-relaxed font-medium">
                {selectedNote.text}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleDeleteNote(selectedNote.id)}
                  className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {confirmDeleteId === selectedNote.id ? 'Confirm delete' : 'Delete'}
                </button>
              </div>
            </div>
          )}

          {showList && (
            <div className="cozy-panel-soft rounded-xl p-5">
              <h3 className="font-pixel text-sm text-[#fce8a8]">Saved notes</h3>
              {notes.length === 0 ? (
                <p className="mt-3 text-sm text-[#cbb8d4]">
                  No notes yet. Fold your first small gratitude note whenever you feel ready.
                </p>
              ) : (
                <ul className="mt-3 max-h-64 space-y-2.5 overflow-y-auto pr-1">
                  {notes.map((note) => {
                    const meta = getColorMeta(note.color);
                    return (
                      <li
                        key={note.id}
                        className="flex items-start justify-between gap-3 rounded-md border border-[#4f3d78] bg-[#1a1330] px-3.5 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedNote(note);
                            setConfirmDeleteId(null);
                            audioEngine.playChime(523.25);
                          }}
                          className="flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2 text-[11px] text-[#cbb8d4]">
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-[2px] border"
                              style={{
                                backgroundColor: meta.bg,
                                borderColor: meta.border,
                              }}
                              aria-hidden="true"
                            />
                            <span>{formatDate(note.createdAt)}</span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-sm text-[#fbf2dc]">
                            {note.text}
                          </p>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteNote(note.id)}
                          aria-label="Delete note"
                          className="shrink-0 rounded px-2 py-1 text-xs text-[#e8d8b7] hover:bg-[#342657] hover:text-[#f5b89a] cursor-pointer"
                        >
                          {confirmDeleteId === note.id ? (
                            'Confirm'
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
