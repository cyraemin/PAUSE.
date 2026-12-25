import { useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  Paintbrush,
  Redo2,
  RefreshCw,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { PASTEL_PALETTE, type MoodId } from '../../lib/types';
import { fetchDoodlePrompt } from '../../lib/aiClient';
import { getFallbackDoodlePrompt } from '../../lib/fallbacks';
import { audioEngine } from '../../lib/audio';

type BrushMode = 'round' | 'pixel' | 'glow' | 'eraser';

const CANVAS_BG = '#1a1236';

export function DoodleAway({ mood }: { mood: MoodId }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const undoStackRef = useRef<ImageData[]>([]);
  const redoStackRef = useRef<ImageData[]>([]);

  const [brushMode, setBrushMode] = useState<BrushMode>('round');
  const [brushSize, setBrushSize] = useState(8);
  const [color, setColor] = useState(PASTEL_PALETTE[1].hex);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [savedNote, setSavedNote] = useState('');

  const [promptData, setPromptData] = useState(() => getFallbackDoodlePrompt(mood));
  const [loadingPrompt, setLoadingPrompt] = useState(false);
  const promptRequestIdRef = useRef(0);

  const loadPrompt = async (previousPrompt?: string) => {
    const reqId = ++promptRequestIdRef.current;
    setLoadingPrompt(true);
    const next = await fetchDoodlePrompt(mood, previousPrompt);
    if (promptRequestIdRef.current === reqId) {
      setPromptData(next);
      setLoadingPrompt(false);
    }
  };

  useEffect(() => {
    loadPrompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mood]);

  const fillBackground = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowBlur = 0;
    ctx.fillStyle = CANVAS_BG;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 960;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      fillBackground(ctx, canvas.width, canvas.height);
    }
  }, []);

  const syncHistoryFlags = () => {
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  };

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStackRef.current = [...undoStackRef.current.slice(-24), snap];
    redoStackRef.current = [];
    syncHistoryFlags();
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawStroke = (x1: number, y1: number, x2: number, y2: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.save();
    const activeColor = brushMode === 'eraser' ? CANVAS_BG : color;

    if (brushMode === 'pixel') {
      const cell = Math.max(6, Math.round(brushSize * 1.4));
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(1, Math.ceil(dist / (cell * 0.45)));
      ctx.fillStyle = activeColor;
      ctx.shadowBlur = 0;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.floor((x1 + (x2 - x1) * t) / cell) * cell;
        const py = Math.floor((y1 + (y2 - y1) * t) / cell) * cell;
        ctx.fillRect(px, py, cell, cell);
      }
    } else {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = brushMode === 'eraser' ? brushSize * 2.2 : brushSize;
      if (brushMode === 'glow') {
        ctx.shadowColor = color;
        ctx.shadowBlur = brushSize * 1.9;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pushSnapshot();
    const pt = getCoords(e);
    isDrawingRef.current = true;
    lastPointRef.current = pt;
    drawStroke(pt.x, pt.y, pt.x + 0.1, pt.y + 0.1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const pt = getCoords(e);
    drawStroke(lastPointRef.current.x, lastPointRef.current.y, pt.x, pt.y);
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || undoStackRef.current.length === 0) return;
    audioEngine.playChime(392.0);
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    redoStackRef.current = [...redoStackRef.current, current];
    const previous = undoStackRef.current.pop()!;
    ctx.putImageData(previous, 0, 0);
    syncHistoryFlags();
  };

  const handleRedo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || redoStackRef.current.length === 0) return;
    audioEngine.playChime(493.88);
    const current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    undoStackRef.current = [...undoStackRef.current, current];
    const next = redoStackRef.current.pop()!;
    ctx.putImageData(next, 0, 0);
    syncHistoryFlags();
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    fillBackground(ctx, canvas.width, canvas.height);
    audioEngine.playChime(329.63);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    audioEngine.playChime(659.25);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'pause-doodle.png';
    a.click();
    setSavedNote('Saved as PNG');
    window.setTimeout(() => setSavedNote(''), 2500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-pixel text-lg text-[#fbe4a4]">Doodle Away</h2>
          <p className="text-sm text-[#c8bde6]">
            Draw anything imperfectly. Or use the gentle mood prompt below if you want a spark.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            audioEngine.playChime(587.33);
            loadPrompt(promptData.prompt);
          }}
          disabled={loadingPrompt}
          className="pixel-btn-secondary inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium self-start shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loadingPrompt ? 'animate-spin' : ''}`} />
          New prompt
        </button>
      </div>

      {/* Gentle doodle prompt banner */}
      <div
        className="rounded-lg border border-[#49387e] bg-[#1b1338] px-4 py-3"
        aria-live="polite"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#fbe4a4]">
              Prompt: {promptData.prompt}
            </p>
            <p className="mt-0.5 text-xs text-[#cbbcf6]">{promptData.tip}</p>
          </div>
          <span className="text-[11px] text-[#a295cc] whitespace-nowrap shrink-0">
            {promptData.source === 'gemini' ? 'AI idea' : 'Offline idea'}
          </span>
        </div>
      </div>

      {/* Drawing toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Brush tools">
          {(
            [
              { id: 'round', label: 'Brush', icon: Paintbrush },
              { id: 'pixel', label: 'Pixel', icon: Sparkles },
              { id: 'glow', label: 'Glow', icon: Sparkles },
              { id: 'eraser', label: 'Eraser', icon: Eraser },
            ] as const
          ).map((tool) => {
            const Icon = tool.icon;
            const active = brushMode === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setBrushMode(tool.id);
                  audioEngine.playChime(440);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#f6d27a] text-[#1c1333]'
                    : 'bg-[#2a2050] text-[#dcd3f3] hover:bg-[#382b69]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tool.label}
              </button>
            );
          })}

          <div className="ml-2 flex items-center gap-2 text-xs text-[#cbbcf6]">
            <label htmlFor="brush-size">Size</label>
            <input
              id="brush-size"
              type="range"
              min={3}
              max={24}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="pause-slider w-20"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {savedNote && <span className="mr-1 text-xs text-[#a7f3d0]">{savedNote}</span>}
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            aria-label="Undo stroke"
            className="pixel-btn-secondary inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs disabled:opacity-45 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!canRedo}
            aria-label="Redo stroke"
            className="pixel-btn-secondary inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs disabled:opacity-45 cursor-pointer"
          >
            <Redo2 className="h-3.5 w-3.5" />
            Redo
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="pixel-btn-secondary inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="pixel-btn-primary inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="overflow-hidden rounded-lg border-2 border-[#49387e] bg-[#1a1236]">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          aria-label="Freeform drawing canvas"
          className="block aspect-[960/500] w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Colours */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Brush colours">
        {PASTEL_PALETTE.map((swatch) => {
          const active = brushMode !== 'eraser' && color === swatch.hex;
          return (
            <button
              key={swatch.hex}
              type="button"
              title={swatch.name}
              aria-label={swatch.name}
              aria-pressed={active}
              onClick={() => {
                setColor(swatch.hex);
                if (brushMode === 'eraser') setBrushMode('round');
                audioEngine.playChime(523.25);
              }}
              className={`h-7 w-7 rounded-md border-2 transition-transform cursor-pointer ${
                active
                  ? 'scale-110 border-[#fbe4a4] ring-2 ring-[#fbe4a4]/40'
                  : 'border-[#5a4a8f] hover:scale-105'
              }`}
              style={{ backgroundColor: swatch.hex }}
            />
          );
        })}
      </div>
    </div>
  );
}
