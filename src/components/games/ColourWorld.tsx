import { useRef, useState } from 'react';
import { Download, RotateCcw, Undo2 } from 'lucide-react';
import { PASTEL_PALETTE } from '../../lib/types';
import { audioEngine } from '../../lib/audio';

interface ColorShape {
  id: string;
  tag: 'path' | 'circle' | 'rect' | 'ellipse';
  attrs: Record<string, string | number>;
  defaultFill: string;
  label: string;
}

interface IllustrationScene {
  id: string;
  title: string;
  shapes: ColorShape[];
}

const SCENES: IllustrationScene[] = [
  {
    id: 'window-cat',
    title: 'Moonlit Cat',
    shapes: [
      { id: 'sky', tag: 'rect', attrs: { x: 20, y: 20, width: 320, height: 190, rx: 8 }, defaultFill: '#241948', label: 'Night sky' },
      { id: 'moon', tag: 'circle', attrs: { cx: 268, cy: 74, r: 30 }, defaultFill: '#3b2e6b', label: 'Moon' },
      { id: 'cloud1', tag: 'path', attrs: { d: 'M54 96 C54 80, 74 74, 88 84 C98 70, 126 74, 130 92 C144 92, 150 106, 138 112 L62 112 C48 112, 46 98, 54 96 Z' }, defaultFill: '#352861', label: 'Left cloud' },
      { id: 'star1', tag: 'path', attrs: { d: 'M172 48 L176 60 L188 64 L176 68 L172 80 L168 68 L156 64 L168 60 Z' }, defaultFill: '#453578', label: 'Star' },
      { id: 'star2', tag: 'path', attrs: { d: 'M216 98 L219 107 L228 110 L219 113 L216 122 L213 113 L204 110 L213 107 Z' }, defaultFill: '#453578', label: 'Small star' },
      { id: 'curtainL', tag: 'path', attrs: { d: 'M20 20 L82 20 Q60 110 38 210 L20 210 Z' }, defaultFill: '#3a2c69', label: 'Left curtain' },
      { id: 'curtainR', tag: 'path', attrs: { d: 'M340 20 L278 20 Q300 110 322 210 L340 210 Z' }, defaultFill: '#3a2c69', label: 'Right curtain' },
      { id: 'sill', tag: 'rect', attrs: { x: 10, y: 205, width: 340, height: 35, rx: 4 }, defaultFill: '#362757', label: 'Windowsill' },
      { id: 'catTail', tag: 'path', attrs: { d: 'M198 198 C240 204, 258 178, 240 162 C230 154, 224 166, 232 174 C238 180, 224 188, 198 186 Z' }, defaultFill: '#4a3d7a', label: 'Cat tail' },
      { id: 'catBody', tag: 'ellipse', attrs: { cx: 162, cy: 176, rx: 44, ry: 30 }, defaultFill: '#4a3d7a', label: 'Cat body' },
      { id: 'catHead', tag: 'circle', attrs: { cx: 152, cy: 132, r: 28 }, defaultFill: '#544687', label: 'Cat head' },
      { id: 'earL', tag: 'path', attrs: { d: 'M128 118 L132 92 L148 108 Z' }, defaultFill: '#544687', label: 'Left ear' },
      { id: 'earR', tag: 'path', attrs: { d: 'M158 108 L174 92 L178 118 Z' }, defaultFill: '#544687', label: 'Right ear' },
      { id: 'scarf', tag: 'path', attrs: { d: 'M128 152 Q152 164 178 152 L182 164 Q152 178 124 164 Z' }, defaultFill: '#5f3b6e', label: 'Scarf' },
      { id: 'pot', tag: 'path', attrs: { d: 'M62 178 L100 178 L94 205 L68 205 Z' }, defaultFill: '#543c69', label: 'Flower pot' },
      { id: 'leaf1', tag: 'ellipse', attrs: { cx: 70, cy: 166, rx: 12, ry: 18, transform: 'rotate(-28 70 166)' }, defaultFill: '#2f545c', label: 'Left leaf' },
      { id: 'leaf2', tag: 'ellipse', attrs: { cx: 92, cy: 164, rx: 12, ry: 18, transform: 'rotate(24 92 164)' }, defaultFill: '#2f545c', label: 'Right leaf' },
      { id: 'flower', tag: 'circle', attrs: { cx: 81, cy: 146, r: 12 }, defaultFill: '#61416f', label: 'Flower blossom' },
      { id: 'mug', tag: 'rect', attrs: { x: 266, y: 176, width: 32, height: 29, rx: 4 }, defaultFill: '#4f3d7a', label: 'Tea mug' },
    ],
  },
  {
    id: 'mushroom-house',
    title: 'Mushroom Cottage',
    shapes: [
      { id: 'bg', tag: 'rect', attrs: { x: 0, y: 0, width: 360, height: 240 }, defaultFill: '#1d143b', label: 'Sky background' },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 180, cy: 238, rx: 220, ry: 68 }, defaultFill: '#2b2452', label: 'Hill' },
      { id: 'moon', tag: 'circle', attrs: { cx: 68, cy: 54, r: 24 }, defaultFill: '#453578', label: 'Moon' },
      { id: 'stem', tag: 'path', attrs: { d: 'M132 132 L228 132 L240 212 L120 212 Z' }, defaultFill: '#473c70', label: 'Cottage wall' },
      { id: 'cap', tag: 'path', attrs: { d: 'M74 138 C78 62, 282 62, 286 138 Q180 154 74 138 Z' }, defaultFill: '#5c3c72', label: 'Mushroom roof' },
      { id: 'spot1', tag: 'circle', attrs: { cx: 126, cy: 112, r: 14 }, defaultFill: '#6f5187', label: 'Roof spot 1' },
      { id: 'spot2', tag: 'circle', attrs: { cx: 180, cy: 90, r: 18 }, defaultFill: '#6f5187', label: 'Roof spot 2' },
      { id: 'spot3', tag: 'circle', attrs: { cx: 236, cy: 112, r: 13 }, defaultFill: '#6f5187', label: 'Roof spot 3' },
      { id: 'door', tag: 'path', attrs: { d: 'M162 212 L162 172 Q180 154 198 172 L198 212 Z' }, defaultFill: '#543c69', label: 'Cottage door' },
      { id: 'winL', tag: 'circle', attrs: { cx: 142, cy: 170, r: 12 }, defaultFill: '#3b2e6b', label: 'Left window' },
      { id: 'winR', tag: 'circle', attrs: { cx: 218, cy: 170, r: 12 }, defaultFill: '#3b2e6b', label: 'Right window' },
      { id: 'chimney', tag: 'rect', attrs: { x: 222, y: 60, width: 22, height: 32, rx: 3 }, defaultFill: '#42336e', label: 'Chimney' },
      { id: 'puff1', tag: 'circle', attrs: { cx: 242, cy: 44, r: 10 }, defaultFill: '#34265c', label: 'Smoke puff 1' },
      { id: 'puff2', tag: 'circle', attrs: { cx: 262, cy: 32, r: 12 }, defaultFill: '#34265c', label: 'Smoke puff 2' },
      { id: 'bushL', tag: 'ellipse', attrs: { cx: 74, cy: 204, rx: 38, ry: 22 }, defaultFill: '#2c4652', label: 'Left bush' },
      { id: 'bushR', tag: 'ellipse', attrs: { cx: 288, cy: 204, rx: 38, ry: 22 }, defaultFill: '#2c4652', label: 'Right bush' },
      { id: 'miniCap', tag: 'path', attrs: { d: 'M36 196 C38 172, 86 172, 88 196 Z' }, defaultFill: '#5c3c72', label: 'Small mushroom' },
      { id: 'stone1', tag: 'ellipse', attrs: { cx: 178, cy: 226, rx: 22, ry: 7 }, defaultFill: '#3f3563', label: 'Stepping stone' },
    ],
  },
  {
    id: 'night-jar',
    title: 'Star Jar',
    shapes: [
      { id: 'bg', tag: 'rect', attrs: { x: 0, y: 0, width: 360, height: 240 }, defaultFill: '#181033', label: 'Background' },
      { id: 'table', tag: 'rect', attrs: { x: 0, y: 196, width: 360, height: 44 }, defaultFill: '#2e224f', label: 'Table' },
      { id: 'lid', tag: 'rect', attrs: { x: 132, y: 40, width: 96, height: 22, rx: 6 }, defaultFill: '#524082', label: 'Jar lid' },
      { id: 'neck', tag: 'rect', attrs: { x: 138, y: 60, width: 84, height: 18, rx: 4 }, defaultFill: '#36275f', label: 'Jar neck' },
      { id: 'glass', tag: 'rect', attrs: { x: 106, y: 74, width: 148, height: 132, rx: 30 }, defaultFill: '#261b4d', label: 'Glass body' },
      { id: 'insideMoon', tag: 'path', attrs: { d: 'M172 96 C150 96, 134 114, 134 134 C134 156, 152 172, 174 172 C188 172, 200 165, 206 154 C194 158, 178 152, 174 138 C170 124, 178 106, 192 100 C186 97, 179 96, 172 96 Z' }, defaultFill: '#4a3d7a', label: 'Jar moon' },
      { id: 'starA', tag: 'path', attrs: { d: 'M210 100 L214 112 L226 116 L214 120 L210 132 L206 120 L194 116 L206 112 Z' }, defaultFill: '#5c4685', label: 'Jar star 1' },
      { id: 'starB', tag: 'path', attrs: { d: 'M144 166 L147 174 L156 177 L147 180 L144 188 L141 180 L132 177 L141 174 Z' }, defaultFill: '#5c4685', label: 'Jar star 2' },
      { id: 'jarCloud', tag: 'path', attrs: { d: 'M158 190 C158 178, 174 174, 186 180 C196 170, 218 172, 224 184 C236 184, 240 198, 228 200 L166 200 C156 200, 154 194, 158 190 Z' }, defaultFill: '#3b2c69', label: 'Jar cloud' },
      { id: 'ribbon', tag: 'rect', attrs: { x: 134, y: 66, width: 92, height: 10, rx: 3 }, defaultFill: '#61416f', label: 'Ribbon' },
      { id: 'sparkL', tag: 'path', attrs: { d: 'M62 86 L67 100 L82 105 L67 110 L62 124 L57 110 L42 105 L57 100 Z' }, defaultFill: '#3d2f6e', label: 'Left sparkle' },
      { id: 'sparkR', tag: 'path', attrs: { d: 'M298 118 L303 132 L318 137 L303 142 L298 156 L293 142 L278 137 L293 132 Z' }, defaultFill: '#3d2f6e', label: 'Right sparkle' },
      { id: 'dot1', tag: 'circle', attrs: { cx: 80, cy: 158, r: 10 }, defaultFill: '#3a2b66', label: 'Floating orb 1' },
      { id: 'dot2', tag: 'circle', attrs: { cx: 282, cy: 76, r: 12 }, defaultFill: '#3a2b66', label: 'Floating orb 2' },
    ],
  },
  {
    id: 'cozy-teacup',
    title: 'Dreamy Teacup',
    shapes: [
      { id: 'bg', tag: 'rect', attrs: { x: 0, y: 0, width: 360, height: 240 }, defaultFill: '#1b1438', label: 'Sky background' },
      { id: 'cloudL', tag: 'ellipse', attrs: { cx: 82, cy: 194, rx: 74, ry: 30 }, defaultFill: '#34265e', label: 'Left cloud' },
      { id: 'cloudR', tag: 'ellipse', attrs: { cx: 278, cy: 196, rx: 76, ry: 28 }, defaultFill: '#34265e', label: 'Right cloud' },
      { id: 'saucer', tag: 'ellipse', attrs: { cx: 180, cy: 194, rx: 94, ry: 20 }, defaultFill: '#4d3b7d', label: 'Saucer' },
      { id: 'handle', tag: 'path', attrs: { d: 'M242 116 C284 116, 286 168, 236 170 L236 156 C268 156, 268 130, 242 130 Z' }, defaultFill: '#544187', label: 'Cup handle' },
      { id: 'cup', tag: 'path', attrs: { d: 'M106 106 L254 106 C250 172, 224 192, 180 192 C136 192, 110 172, 106 106 Z' }, defaultFill: '#4a3d7a', label: 'Teacup' },
      { id: 'teaSurface', tag: 'ellipse', attrs: { cx: 180, cy: 106, rx: 74, ry: 16 }, defaultFill: '#5a3f75', label: 'Tea surface' },
      { id: 'heartCup', tag: 'path', attrs: { d: 'M180 168 C166 156, 152 146, 152 134 C152 124, 166 120, 180 132 C194 120, 208 124, 208 134 C208 146, 194 156, 180 168 Z' }, defaultFill: '#6b477d', label: 'Heart emblem' },
      { id: 'steam1', tag: 'path', attrs: { d: 'M146 90 C130 74, 164 56, 148 34 C158 40, 174 58, 158 76 C152 82, 152 88, 146 90 Z' }, defaultFill: '#3b2e6b', label: 'Steam ribbon 1' },
      { id: 'steam2', tag: 'path', attrs: { d: 'M188 84 C172 68, 208 48, 190 24 C202 32, 220 50, 200 72 C194 78, 194 82, 188 84 Z' }, defaultFill: '#3b2e6b', label: 'Steam ribbon 2' },
      { id: 'planet', tag: 'circle', attrs: { cx: 70, cy: 70, r: 22 }, defaultFill: '#4d3b7d', label: 'Little planet' },
      { id: 'ring', tag: 'ellipse', attrs: { cx: 70, cy: 70, rx: 38, ry: 8, transform: 'rotate(-16 70 70)' }, defaultFill: '#5e4b91', label: 'Planet ring' },
      { id: 'starR', tag: 'path', attrs: { d: 'M294 50 L298 62 L310 66 L298 70 L294 82 L290 70 L278 66 L290 62 Z' }, defaultFill: '#4a3d7a', label: 'Star' },
    ],
  },
  {
    id: 'garden-snail',
    title: 'Lantern Snail',
    shapes: [
      { id: 'bg', tag: 'rect', attrs: { x: 0, y: 0, width: 360, height: 240 }, defaultFill: '#191234', label: 'Night backdrop' },
      { id: 'ground', tag: 'path', attrs: { d: 'M0 184 Q90 168 180 184 T360 184 L360 240 L0 240 Z' }, defaultFill: '#28224f', label: 'Garden path' },
      { id: 'shellOuter', tag: 'circle', attrs: { cx: 158, cy: 138, r: 48 }, defaultFill: '#553f7d', label: 'Snail shell' },
      { id: 'shellMid', tag: 'circle', attrs: { cx: 162, cy: 138, r: 32 }, defaultFill: '#644d8f', label: 'Shell swirl outer' },
      { id: 'shellInner', tag: 'circle', attrs: { cx: 160, cy: 138, r: 16 }, defaultFill: '#745b9e', label: 'Shell swirl center' },
      { id: 'snailBody', tag: 'path', attrs: { d: 'M102 184 C118 164, 212 162, 238 148 C252 140, 260 166, 240 184 Z' }, defaultFill: '#475275', label: 'Snail body' },
      { id: 'head', tag: 'circle', attrs: { cx: 242, cy: 146, r: 22 }, defaultFill: '#4f5d85', label: 'Snail head' },
      { id: 'lanternPole', tag: 'path', attrs: { d: 'M252 132 Q284 114 294 136' }, defaultFill: '#594694', label: 'Lantern hook' },
      { id: 'lanternGlow', tag: 'circle', attrs: { cx: 294, cy: 156, r: 20 }, defaultFill: '#5c4b75', label: 'Lantern halo' },
      { id: 'lanternGlass', tag: 'rect', attrs: { x: 282, y: 142, width: 24, height: 28, rx: 6 }, defaultFill: '#695585', label: 'Lantern glass' },
      { id: 'stemL', tag: 'rect', attrs: { x: 56, y: 132, width: 10, height: 54, rx: 4 }, defaultFill: '#2f545c', label: 'Flower stem' },
      { id: 'petalTop', tag: 'circle', attrs: { cx: 61, cy: 112, r: 16 }, defaultFill: '#61416f', label: 'Top petal' },
      { id: 'petalL', tag: 'circle', attrs: { cx: 43, cy: 126, r: 14 }, defaultFill: '#5a3a66', label: 'Left petal' },
      { id: 'petalR', tag: 'circle', attrs: { cx: 79, cy: 126, r: 14 }, defaultFill: '#5a3a66', label: 'Right petal' },
      { id: 'petalCore', tag: 'circle', attrs: { cx: 61, cy: 124, r: 10 }, defaultFill: '#4a3d7a', label: 'Flower center' },
      { id: 'crescent', tag: 'circle', attrs: { cx: 92, cy: 52, r: 20 }, defaultFill: '#42336e', label: 'Night moon' },
      { id: 'skyStar', tag: 'path', attrs: { d: 'M246 44 L250 56 L262 60 L250 64 L246 76 L242 64 L230 60 L242 56 Z' }, defaultFill: '#42336e', label: 'Star' },
    ],
  },
];

function getInitialFills(scene: IllustrationScene): Record<string, string> {
  const fills: Record<string, string> = {};
  for (const s of scene.shapes) fills[s.id] = s.defaultFill;
  return fills;
}

export function ColourWorld() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(PASTEL_PALETTE[4].hex); // Dusty Pink
  const [fillsByScene, setFillsByScene] = useState<Record<string, Record<string, string>>>(() => {
    const init: Record<string, Record<string, string>> = {};
    for (const s of SCENES) init[s.id] = getInitialFills(s);
    return init;
  });
  const [historyByScene, setHistoryByScene] = useState<Record<string, Array<Record<string, string>>>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const scene = SCENES[sceneIndex];
  const fills = fillsByScene[scene.id] || getInitialFills(scene);
  const history = historyByScene[scene.id] || [];

  const applyColor = (shapeId: string) => {
    if (fills[shapeId] === selectedColor) return;
    audioEngine.playChime(523.25 + (shapeId.length % 5) * 44);
    setConfirmReset(false);
    setSavedMessage('');
    setHistoryByScene((prev) => ({
      ...prev,
      [scene.id]: [...(prev[scene.id] || []), { ...fills }],
    }));
    setFillsByScene((prev) => ({
      ...prev,
      [scene.id]: { ...fills, [shapeId]: selectedColor },
    }));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    audioEngine.playChime(392.0);
    setFillsByScene((prev) => ({ ...prev, [scene.id]: previous }));
    setHistoryByScene((prev) => ({
      ...prev,
      [scene.id]: history.slice(0, -1),
    }));
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    audioEngine.playChime(329.63);
    setHistoryByScene((prev) => ({
      ...prev,
      [scene.id]: [...(prev[scene.id] || []), { ...fills }],
    }));
    setFillsByScene((prev) => ({ ...prev, [scene.id]: getInitialFills(scene) }));
    setConfirmReset(false);
  };

  const handleSave = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    audioEngine.playChime(659.25);
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgEl);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onerror = () => {
      setSavedMessage('Could not export image');
      URL.revokeObjectURL(url);
      window.setTimeout(() => setSavedMessage(''), 2500);
    };
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#160f2e';
        ctx.fillRect(0, 0, 1080, 720);
        ctx.drawImage(img, 0, 0, 1080, 720);
        const pngUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = pngUrl;
        a.download = `pause-${scene.id}.png`;
        a.click();
        setSavedMessage('Saved as PNG');
        window.setTimeout(() => setSavedMessage(''), 2500);
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-pixel text-lg text-[#fbe4a4]">Colour Your World</h2>
          <p className="text-sm text-[#c8bde6]">
            Pick a pastel shade and tap any part of the illustration to fill it with colour.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Choose illustration">
          {SCENES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === sceneIndex}
              onClick={() => {
                setSceneIndex(idx);
                setConfirmReset(false);
                setSavedMessage('');
                audioEngine.playChime(440 + idx * 35);
              }}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                idx === sceneIndex
                  ? 'bg-[#f6d27a] text-[#1c1333]'
                  : 'bg-[#2a2050] text-[#dcd3f3] hover:bg-[#382b69]'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive SVG Canvas */}
      <div className="overflow-hidden rounded-lg border-2 border-[#49387e] bg-[#160f2e] p-3 sm:p-4">
        <svg
          ref={svgRef}
          viewBox="0 0 360 240"
          className="mx-auto block h-auto max-h-[380px] w-full rounded-md"
          role="group"
          aria-label={`${scene.title} colouring illustration`}
        >
          {scene.shapes.map((shape) => {
            const commonProps = {
              fill: fills[shape.id] ?? shape.defaultFill,
              stroke: '#e9dffa',
              strokeOpacity: 0.48,
              strokeWidth: 1.8,
              className: 'cursor-pointer transition-[fill] duration-150 hover:stroke-[#fbe4a4] hover:stroke-opacity-100',
              role: 'button',
              tabIndex: 0,
              'aria-label': `Colour ${shape.label}`,
              onClick: () => applyColor(shape.id),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  applyColor(shape.id);
                }
              },
            };

            if (shape.tag === 'path') {
              return <path key={shape.id} {...commonProps} {...shape.attrs} />;
            }
            if (shape.tag === 'circle') {
              return <circle key={shape.id} {...commonProps} {...shape.attrs} />;
            }
            if (shape.tag === 'ellipse') {
              return <ellipse key={shape.id} {...commonProps} {...shape.attrs} />;
            }
            return <rect key={shape.id} {...commonProps} {...shape.attrs} />;
          })}
        </svg>
      </div>

      {/* Palette & Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Pastel colour palette">
          {PASTEL_PALETTE.map((swatch) => {
            const active = selectedColor === swatch.hex;
            return (
              <button
                key={swatch.hex}
                type="button"
                title={swatch.name}
                aria-label={swatch.name}
                aria-pressed={active}
                onClick={() => {
                  setSelectedColor(swatch.hex);
                  audioEngine.playChime(587.33);
                }}
                className={`h-8 w-8 rounded-md border-2 transition-transform cursor-pointer ${
                  active
                    ? 'scale-110 border-[#fbe4a4] ring-2 ring-[#fbe4a4]/40'
                    : 'border-[#5a4a8f] hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {savedMessage && (
            <span className="text-xs text-[#a7f3d0]">{savedMessage}</span>
          )}
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="pixel-btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium disabled:opacity-45 cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="pixel-btn-secondary inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {confirmReset ? 'Confirm reset' : 'Reset'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="pixel-btn-primary inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Save PNG
          </button>
        </div>
      </div>
    </div>
  );
}
