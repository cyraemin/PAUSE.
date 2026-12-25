import { useState } from 'react';
import type { PlayGameId, SanctuaryView } from '../../lib/types';
import { audioEngine } from '../../lib/audio';

interface SanctuaryWorldProps {
  noteCount: number;
  reducedMotion: boolean;
  onEnterView: (view: SanctuaryView, targetGame?: PlayGameId) => void;
}

/**
 * Handcrafted 320x180 pixel-art Rooftop Conservatory overlooking a twilight valley.
 * Three interactive world objects (Glowing Star, Creative Art Desk, Gratitude Jar)
 * sit seamlessly inside the environment with diegetic signposts and subtle parallax.
 */
export function SanctuaryWorld({
  noteCount,
  reducedMotion,
  onEnterView,
}: SanctuaryWorldProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState<'fade' | 'play' | 'jar' | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const resetParallax = () => {
    setParallax({ x: 0, y: 0 });
    setHovered(null);
  };

  const skyShiftX = reducedMotion ? 0 : Math.round(parallax.x * -3);
  const skyShiftY = reducedMotion ? 0 : Math.round(parallax.y * -1.5);
  const hillShiftX = reducedMotion ? 0 : Math.round(parallax.x * -1.5);

  const hoverCue =
    hovered === 'fade'
      ? 'Set one thought inside the wishing star and breathe it gently away.'
      : hovered === 'play'
        ? 'Sit at the desk for Bubble Pop, Colour Your World, or Doodle Away.'
        : hovered === 'jar'
          ? noteCount === 0
            ? 'Tuck your first small good moment into the moonlit jar.'
            : `${noteCount} private ${noteCount === 1 ? 'note' : 'notes'} resting safely inside.`
          : 'Choose an object in the room to step inside.';

  return (
    <div className="space-y-4">
      <div
        className="relative mx-auto w-full overflow-hidden rounded-xl border-2 border-[#6e527a] bg-[#191330] shadow-[0_22px_58px_rgba(9,6,22,0.58)]"
        onMouseMove={handleMouseMove}
        onMouseLeave={resetParallax}
      >
        {/* Main unified 320x180 pixel-art scene */}
        <svg
          viewBox="0 0 320 180"
          className="pixel-art block h-auto w-full select-none"
          role="img"
          aria-label="Cozy pixel-art rooftop sanctuary overlooking a dreamy peach and lavender evening sky with a glowing star, a creative art desk, a sleeping cat, and a magical glass gratitude jar"
        >
          <defs>
            <linearGradient id="worldSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#181330" />
              <stop offset="28%" stopColor="#2c2254" />
              <stop offset="52%" stopColor="#523b73" />
              <stop offset="72%" stopColor="#996480" />
              <stop offset="88%" stopColor="#d9968c" />
              <stop offset="100%" stopColor="#f5c09e" />
            </linearGradient>
            <radialGradient id="moonWarmHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fce8a8" stopOpacity="0.52" />
              <stop offset="55%" stopColor="#f5b89a" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#2c2254" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="starPortalHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fce8a8" stopOpacity="0.78" />
              <stop offset="48%" stopColor="#cbbcf6" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2c2254" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="deskLampPool" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f6cf70" stopOpacity="0.62" />
              <stop offset="52%" stopColor="#f5b89a" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#291f4f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="jarWarmHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fce8a8" stopOpacity="0.58" />
              <stop offset="52%" stopColor="#8ec5eb" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#291f4f" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="fairyGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fce8a8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#f6cf70" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* LAYER 1: Evening Sky */}
          <rect x="0" y="0" width="320" height="122" fill="url(#worldSky)" />

          {/* Subtle pixel dither horizon bands */}
          <rect x="0" y="88" width="320" height="2" fill="#e8a48f" opacity="0.28" />
          <rect x="0" y="96" width="320" height="2" fill="#f5c09e" opacity="0.32" />

          {/* LAYER 2: Parallax Stars, Moon & Clouds */}
          <g
            style={{
              transform: `translate(${skyShiftX}px, ${skyShiftY}px)`,
              transition: 'transform 380ms cubic-bezier(0.16,1,0.3,1)',
            }}
          >
            {/* Soft crescent moon */}
            <circle cx="242" cy="36" r="28" fill="url(#moonWarmHalo)" />
            <rect x="236" y="24" width="12" height="2" fill="#fbf2dc" />
            <rect x="232" y="26" width="20" height="4" fill="#fce8a8" />
            <rect x="230" y="30" width="24" height="10" fill="#f6cf70" />
            <rect x="232" y="40" width="20" height="4" fill="#f6cf70" />
            <rect x="236" y="44" width="12" height="2" fill="#e2b15a" />
            {/* Moon shading craters */}
            <rect x="234" y="30" width="4" height="4" fill="#e5b860" />
            <rect x="246" y="36" width="4" height="4" fill="#d9a64c" />

            {/* Subtle twinkling pixel stars */}
            <g className="animate-twinkle">
              <rect x="92" y="16" width="2" height="6" fill="#fce8a8" />
              <rect x="90" y="18" width="6" height="2" fill="#fce8a8" />
              <rect x="196" y="18" width="2" height="6" fill="#fbf2dc" />
              <rect x="194" y="20" width="6" height="2" fill="#fbf2dc" />
              <rect x="282" y="24" width="2" height="6" fill="#fad6c2" />
              <rect x="280" y="26" width="6" height="2" fill="#fad6c2" />
            </g>
            <g fill="#fbf2dc" opacity="0.82">
              <rect x="34" y="20" width="2" height="2" />
              <rect x="128" y="28" width="2" height="2" />
              <rect x="164" y="14" width="2" height="2" />
              <rect x="218" y="34" width="2" height="2" />
              <rect x="266" y="16" width="2" height="2" />
              <rect x="298" y="42" width="2" height="2" />
              <rect x="148" y="42" width="2" height="2" />
              <rect x="78" y="36" width="2" height="2" />
            </g>

            {/* Dreamy pastel twilight clouds */}
            <g className="animate-drift-slow">
              <rect x="108" y="56" width="54" height="6" fill="#b47f96" />
              <rect x="118" y="50" width="32" height="6" fill="#cf95a3" />
              <rect x="126" y="46" width="16" height="4" fill="#f0c1b4" />
              <rect x="112" y="60" width="46" height="4" fill="#82567d" />
            </g>
            <g className="animate-drift-slow" style={{ animationDelay: '-9s' }}>
              <rect x="198" y="62" width="62" height="6" fill="#b47f96" />
              <rect x="208" y="56" width="40" height="6" fill="#d99da6" />
              <rect x="220" y="52" width="18" height="4" fill="#f5c6b3" />
              <rect x="202" y="66" width="54" height="4" fill="#7c527a" />
            </g>
          </g>

          {/* LAYER 3: Distant Mountains & Valley Lights */}
          <g
            style={{
              transform: `translateX(${hillShiftX}px)`,
              transition: 'transform 380ms cubic-bezier(0.16,1,0.3,1)',
            }}
          >
            {/* Far peach-mist mountain range */}
            <path
              d="M-8 106 L18 82 L44 92 L78 72 L114 90 L148 76 L182 88 L224 70 L264 88 L296 74 L330 90 L330 120 L-8 120 Z"
              fill="#463566"
            />
            <path
              d="M78 72 L94 80 L78 84 L66 80 Z"
              fill="#7c587f"
              opacity="0.65"
            />
            <path
              d="M224 70 L242 78 L224 82 L210 78 Z"
              fill="#8f6282"
              opacity="0.65"
            />
            {/* Closer pine valley hills */}
            <path
              d="M-8 110 L26 94 L62 100 L102 88 L142 98 L190 90 L238 100 L282 88 L330 100 L330 124 L-8 124 Z"
              fill="#292147"
            />
            {/* Warm distant cottage windows twinkling below */}
            <g className="animate-lamp" fill="#fce8a8">
              <rect x="96" y="96" width="2" height="2" />
              <rect x="100" y="98" width="2" height="2" />
              <rect x="148" y="100" width="2" height="2" />
              <rect x="182" y="98" width="2" height="2" />
              <rect x="242" y="102" width="2" height="2" />
              <rect x="278" y="96" width="2" height="2" />
            </g>
            {/* Tiny pine silhouettes along ridge */}
            <g fill="#21193b">
              <rect x="30" y="90" width="4" height="6" />
              <rect x="31" y="87" width="2" height="3" />
              <rect x="128" y="92" width="4" height="6" />
              <rect x="129" y="89" width="2" height="3" />
              <rect x="206" y="92" width="4" height="6" />
              <rect x="207" y="89" width="2" height="3" />
            </g>
          </g>

          {/* LAYER 4: Cozy Rooftop Conservatory Terrace & Deck */}
          {/* Wooden Pergola Top Beam & Side Posts */}
          <rect x="0" y="0" width="320" height="8" fill="#322130" />
          <rect x="0" y="6" width="320" height="2" fill="#593c4a" />
          <rect x="6" y="8" width="8" height="122" fill="#3b2738" />
          <rect x="12" y="8" width="2" height="122" fill="#6b4a56" />
          <rect x="306" y="8" width="8" height="122" fill="#3b2738" />
          <rect x="306" y="8" width="2" height="122" fill="#6b4a56" />
          {/* Background pergola support pillars */}
          <rect x="108" y="8" width="4" height="106" fill="#362436" opacity="0.65" />
          <rect x="212" y="8" width="4" height="106" fill="#362436" opacity="0.65" />

          {/* Hanging Fern / Ivy Vines from Pergola Beam */}
          <g fill="#2e5257">
            <rect x="22" y="8" width="6" height="8" />
            <rect x="24" y="16" width="6" height="8" />
            <rect x="22" y="24" width="4" height="6" />
            <rect x="34" y="8" width="4" height="10" />
            <rect x="32" y="18" width="6" height="6" />
            <rect x="280" y="8" width="6" height="10" />
            <rect x="278" y="18" width="6" height="8" />
            <rect x="288" y="8" width="6" height="12" />
            <rect x="290" y="20" width="4" height="8" />
          </g>
          <g fill="#5b8f7d">
            <rect x="24" y="10" width="4" height="4" />
            <rect x="26" y="18" width="4" height="4" />
            <rect x="282" y="10" width="4" height="4" />
            <rect x="290" y="12" width="4" height="4" />
          </g>
          {/* Tiny hanging blush blossoms */}
          <rect x="26" y="26" width="2" height="2" fill="#e8a2be" />
          <rect x="282" y="22" width="2" height="2" fill="#f5b89a" />

          {/* Warm String Fairy Lights Draped Across Balcony */}
          <path
            d="M12 18 Q62 34 110 18 Q160 32 214 18 Q262 34 306 18"
            fill="none"
            stroke="#4d3544"
            strokeWidth="1.2"
          />
          {[
            [36, 25],
            [62, 28],
            [86, 25],
            [134, 24],
            [162, 27],
            [188, 24],
            [236, 25],
            [260, 28],
            [284, 25],
          ].map(([cx, cy], i) => (
            <g key={i} className="animate-lamp" style={{ animationDelay: `${i * 0.35}s` }}>
              <circle cx={cx} cy={cy} r="7" fill="url(#fairyGlow)" />
              <rect x={cx - 1} y={cy - 1} width="3" height="3" fill="#fce8a8" />
              <rect x={cx} y={cy} width="1" height="1" fill="#fff9e8" />
            </g>
          ))}

          {/* Timber Balcony Railing */}
          <rect x="0" y="104" width="320" height="4" fill="#6e4b56" />
          <rect x="0" y="104" width="320" height="1" fill="#9c7374" />
          <rect x="0" y="108" width="320" height="2" fill="#3a2636" />
          {/* Railing balusters */}
          <g fill="#422c3c">
            {[28, 52, 76, 100, 124, 148, 172, 196, 220, 244, 268, 292].map((bx) => (
              <rect key={bx} x={bx} y="108" width="4" height="16" />
            ))}
          </g>

          {/* Warm Cedar Deck Floor */}
          <rect x="0" y="122" width="320" height="58" fill="#342333" />
          <rect x="0" y="122" width="320" height="2" fill="#5e404e" />
          {/* Horizontal plank lines */}
          <g fill="#261926">
            <rect x="0" y="132" width="320" height="2" />
            <rect x="0" y="144" width="320" height="2" />
            <rect x="0" y="156" width="320" height="2" />
            <rect x="0" y="168" width="320" height="2" />
          </g>
          {/* Warm plank highlights */}
          <g fill="#463042" opacity="0.6">
            <rect x="18" y="126" width="46" height="4" />
            <rect x="150" y="136" width="62" height="4" />
            <rect x="242" y="148" width="54" height="4" />
            <rect x="78" y="160" width="48" height="4" />
          </g>

          {/* Cozy Woven Pixel Rug */}
          <g>
            <rect x="92" y="148" width="136" height="24" fill="#573957" />
            <rect x="96" y="150" width="128" height="20" fill="#734b6b" />
            <rect x="102" y="154" width="116" height="12" fill="#8f5c78" />
            {/* Cream geometric weave */}
            <rect x="110" y="158" width="8" height="4" fill="#e8d8b7" opacity="0.7" />
            <rect x="130" y="158" width="8" height="4" fill="#e8d8b7" opacity="0.7" />
            <rect x="156" y="158" width="8" height="4" fill="#f5b89a" opacity="0.75" />
            <rect x="182" y="158" width="8" height="4" fill="#e8d8b7" opacity="0.7" />
            <rect x="202" y="158" width="8" height="4" fill="#e8d8b7" opacity="0.7" />
            {/* Rug fringe */}
            <g fill="#e8d8b7" opacity="0.7">
              <rect x="90" y="150" width="2" height="2" />
              <rect x="90" y="156" width="2" height="2" />
              <rect x="90" y="162" width="2" height="2" />
              <rect x="90" y="168" width="2" height="2" />
              <rect x="228" y="150" width="2" height="2" />
              <rect x="228" y="156" width="2" height="2" />
              <rect x="228" y="162" width="2" height="2" />
              <rect x="228" y="168" width="2" height="2" />
            </g>
          </g>

          {/* Left Potted Lavender Bush (Environmental Storytelling) */}
          <g>
            <rect x="18" y="136" width="22" height="16" fill="#7c4e5b" />
            <rect x="16" y="132" width="26" height="4" fill="#9c646c" />
            <rect x="20" y="120" width="18" height="12" fill="#3a5e61" />
            <rect x="24" y="114" width="10" height="8" fill="#5e9482" />
            <rect x="22" y="114" width="4" height="4" fill="#cbbcf6" />
            <rect x="32" y="116" width="4" height="4" fill="#e8a2be" />
            <rect x="26" y="110" width="4" height="4" fill="#cbbcf6" />
          </g>

          {/* Cozy Sleeping Cat on Plum Cushion + Steaming Tea Stool */}
          <g>
            {/* Cushion */}
            <rect x="102" y="152" width="26" height="10" fill="#5f4685" />
            <rect x="104" y="150" width="22" height="8" fill="#7d61a6" />
            {/* Sleeping Cat Sprite */}
            <rect x="108" y="144" width="16" height="8" fill="#fbf2dc" />
            <rect x="108" y="140" width="4" height="4" fill="#fbf2dc" />
            <rect x="116" y="140" width="4" height="4" fill="#fbf2dc" />
            <rect x="110" y="142" width="2" height="2" fill="#e8a2be" />
            <rect x="116" y="142" width="2" height="2" fill="#e8a2be" />
            {/* Sleepy eyes */}
            <rect x="110" y="146" width="3" height="1" fill="#3b2738" />
            <rect x="115" y="146" width="3" height="1" fill="#3b2738" />
            {/* Lilac tail patch */}
            <g className="animate-cat-tail">
              <rect x="122" y="148" width="6" height="3" fill="#cbbcf6" />
              <rect x="126" y="146" width="3" height="2" fill="#cbbcf6" />
            </g>

            {/* Small wooden tea stool */}
            <rect x="136" y="152" width="16" height="4" fill="#755059" />
            <rect x="138" y="156" width="2" height="8" fill="#4d323e" />
            <rect x="148" y="156" width="2" height="8" fill="#4d323e" />
            {/* Steaming Mug */}
            <rect x="140" y="146" width="8" height="6" fill="#e8a2be" />
            <rect x="148" y="148" width="2" height="3" fill="#e8a2be" />
            <rect x="141" y="146" width="6" height="2" fill="#fbf2dc" />
            <g className="animate-steam" fill="#fbf2dc">
              <rect x="142" y="141" width="2" height="2" />
              <rect x="145" y="138" width="2" height="2" />
            </g>
          </g>

          {/* INTERACTIVE OBJECT 1: GLOWING WISHING STAR (LET IT FADE) */}
          <g
            className="world-hotspot"
            style={{ opacity: hovered && hovered !== 'fade' ? 0.85 : 1, transition: 'opacity 200ms ease' }}
          >
            {/* Glowing star aura */}
            <circle
              cx="60"
              cy="68"
              r="30"
              fill="url(#starPortalHalo)"
              opacity={hovered === 'fade' ? 1 : 0.65}
            />
            {/* Wooden lantern pedestal on terrace below star */}
            <rect x="52" y="114" width="16" height="24" fill="#4d3444" />
            <rect x="48" y="110" width="24" height="4" fill="#755059" />
            <rect x="54" y="118" width="12" height="12" fill="#3b2738" />
            {/* Soft beam rising from pedestal to star */}
            <rect x="56" y="84" width="8" height="26" fill="#fce8a8" opacity="0.12" />
            {/* Floating Wishing Star Sprite */}
            <g className="animate-float-slow">
              <rect x="58" y="48" width="4" height="36" fill="#f6cf70" />
              <rect x="44" y="62" width="32" height="8" fill="#f6cf70" />
              <rect x="50" y="54" width="20" height="24" fill="#fce8a8" />
              <rect x="54" y="58" width="12" height="16" fill="#fff8e0" />
              {/* Tiny cute eyes */}
              <rect x="56" y="66" width="2" height="2" fill="#593c28" />
              <rect x="62" y="66" width="2" height="2" fill="#593c28" />
              {/* Tiny floating sparkle pixels */}
              <rect x="40" y="52" width="2" height="2" fill="#fbf2dc" />
              <rect x="78" y="56" width="2" height="2" fill="#fad6c2" />
              <rect x="42" y="80" width="2" height="2" fill="#cbbcf6" />
              <rect x="76" y="78" width="2" height="2" fill="#fce8a8" />
            </g>
          </g>

          {/* INTERACTIVE OBJECT 2: COZY CREATIVE ART DESK (PLAY & UNWIND) */}
          <g
            className="world-hotspot"
            style={{ opacity: hovered && hovered !== 'play' ? 0.85 : 1, transition: 'opacity 200ms ease' }}
          >
            {/* Warm brass lamp light pool over desk */}
            <circle
              cx="188"
              cy="108"
              r="36"
              fill="url(#deskLampPool)"
              opacity={hovered === 'play' ? 1 : 0.72}
            />
            {/* Desk Legs */}
            <rect x="148" y="118" width="6" height="32" fill="#3b2636" />
            <rect x="216" y="118" width="6" height="32" fill="#3b2636" />
            <rect x="154" y="128" width="62" height="4" fill="#2d1d2b" />
            {/* Desk Top */}
            <rect x="142" y="110" width="86" height="10" fill="#6e4b56" />
            <rect x="140" y="108" width="90" height="4" fill="#9c706f" />
            {/* Brass Desk Lamp */}
            <rect x="206" y="104" width="12" height="4" fill="#c9923a" />
            <rect x="212" y="90" width="2" height="14" fill="#e5b860" />
            <rect x="202" y="84" width="12" height="6" fill="#e5b860" />
            <rect x="200" y="88" width="10" height="4" fill="#fce8a8" />
            {/* Open Sketchbook & Palette */}
            <rect x="158" y="104" width="26" height="6" fill="#fbf2dc" />
            <rect x="170" y="104" width="2" height="6" fill="#c7b18e" />
            <rect x="162" y="106" width="6" height="2" fill="#e8a2be" />
            <rect x="174" y="106" width="6" height="2" fill="#8ec5eb" />
            {/* Ceramic Mug with Paintbrushes */}
            <rect x="188" y="98" width="10" height="10" fill="#8ec5eb" />
            <rect x="190" y="92" width="2" height="6" fill="#c99268" />
            <rect x="190" y="90" width="2" height="2" fill="#e8a2be" />
            <rect x="194" y="90" width="2" height="8" fill="#c99268" />
            <rect x="194" y="88" width="2" height="2" fill="#f6cf70" />
            {/* Tiny pastel bubbles drifting softly upward from desk */}
            <g className="animate-float-slow">
              <circle cx="152" cy="90" r="5" fill="#e8a2be" opacity="0.32" />
              <circle cx="152" cy="90" r="5" fill="none" stroke="#fad6c2" strokeWidth="1" />
              <rect x="150" y="88" width="2" height="1" fill="#fbf2dc" />
            </g>
            <g className="animate-float-slow" style={{ animationDelay: '-2.2s' }}>
              <circle cx="168" cy="80" r="4" fill="#cbbcf6" opacity="0.34" />
              <circle cx="168" cy="80" r="4" fill="none" stroke="#e7ddfb" strokeWidth="1" />
              <rect x="166" y="78" width="2" height="1" fill="#fbf2dc" />
            </g>
            {/* Desk stool tucked underneath */}
            <rect x="168" y="128" width="26" height="6" fill="#573b49" />
            <rect x="170" y="126" width="22" height="4" fill="#e8a2be" opacity="0.8" />
            <rect x="172" y="134" width="4" height="14" fill="#3b2636" />
            <rect x="186" y="134" width="4" height="14" fill="#3b2636" />
          </g>

          {/* INTERACTIVE OBJECT 3: MAGICAL GLASS GRATITUDE JAR */}
          <g
            className="world-hotspot"
            style={{ opacity: hovered && hovered !== 'jar' ? 0.85 : 1, transition: 'opacity 200ms ease' }}
          >
            {/* Jar glow halo */}
            <circle
              cx="268"
              cy="98"
              r="30"
              fill="url(#jarWarmHalo)"
              opacity={hovered === 'jar' ? 1 : 0.7}
            />
            {/* Tall timber display shelf / windowsill table */}
            <rect x="242" y="116" width="52" height="32" fill="#462f3e" />
            <rect x="238" y="112" width="60" height="6" fill="#755059" />
            <rect x="238" y="112" width="60" height="2" fill="#9c706f" />
            <rect x="246" y="124" width="44" height="14" fill="#342230" />
            {/* Tiny potted sprout on shelf left */}
            <rect x="242" y="102" width="12" height="10" fill="#8f5c6c" />
            <rect x="246" y="94" width="4" height="8" fill="#669483" />
            <rect x="242" y="96" width="4" height="4" fill="#96c7a7" />
            <rect x="250" y="94" width="4" height="4" fill="#96c7a7" />
            {/* Flickering candle on shelf right */}
            <rect x="284" y="102" width="8" height="10" fill="#fbf2dc" />
            <rect x="286" y="96" width="4" height="6" fill="#f6cf70" className="animate-lamp" />
            <rect x="287" y="97" width="2" height="3" fill="#fff9e8" />
            {/* Corked Glass Gratitude Jar */}
            <rect x="260" y="84" width="16" height="4" fill="#c79e6b" />
            <rect x="258" y="88" width="20" height="2" fill="#c7e5f7" opacity="0.8" />
            <rect x="254" y="90" width="28" height="22" fill="#8ec5eb" opacity="0.28" />
            <rect x="254" y="90" width="2" height="22" fill="#e7ddfb" opacity="0.82" />
            <rect x="280" y="90" width="2" height="22" fill="#e7ddfb" opacity="0.82" />
            <rect x="254" y="110" width="28" height="2" fill="#fbf2dc" opacity="0.82" />
            {/* Folded pastel paper notes inside jar */}
            <rect x="258" y="104" width="7" height="5" fill="#f5b89a" />
            <rect x="266" y="103" width="8" height="6" fill="#fce8a8" />
            <rect x="260" y="99" width="8" height="4" fill="#cbbcf6" />
            <rect x="269" y="98" width="6" height="4" fill="#96c7a7" />
            {/* Glass shimmer highlight */}
            <rect x="257" y="93" width="2" height="10" fill="#fbf2dc" opacity="0.65" />
            {/* Gentle floating fireflies around jar */}
            <g className="animate-firefly">
              <rect x="250" y="76" width="2" height="2" fill="#fce8a8" />
              <rect x="286" y="80" width="2" height="2" fill="#fad6c2" />
            </g>
            <g className="animate-firefly" style={{ animationDelay: '-2.6s' }}>
              <rect x="268" y="70" width="2" height="2" fill="#fce8a8" />
            </g>
          </g>
        </svg>

        {/* Quiet poetic welcome title nested naturally inside the twilight sky */}
        <div className="pointer-events-none absolute inset-x-0 top-4 z-10 flex flex-col items-center px-4 text-center sm:top-6">
          <h1 className="font-pixel text-xl text-[#fbf2dc] drop-shadow-[0_3px_10px_rgba(18,12,36,0.9)] sm:text-3xl md:text-4xl">
            PAUSE.
          </h1>
          <p className="mt-1 text-[11px] font-medium text-[#fae8d2] drop-shadow-[0_2px_8px_rgba(18,12,36,0.95)] sm:text-sm">
            A little corner of calm in a busy world.
          </p>
        </div>

        {/* Interactive Hotspot 1: Glowing Star -> Let It Fade */}
        <button
          type="button"
          onClick={() => onEnterView('fade')}
          onMouseEnter={() => setHovered('fade')}
          onFocus={() => setHovered('fade')}
          onBlur={() => setHovered(null)}
          onMouseLeave={() => setHovered(null)}
          aria-label="Enter Let It Fade — breathing star sanctuary"
          className="world-hotspot absolute left-[6%] top-[24%] z-20 flex h-[54%] w-[26%] cursor-pointer flex-col items-center justify-end rounded-lg pb-1 focus-visible:outline-2 focus-visible:outline-[#f6cf70]"
        >
          <span className="world-signpost hidden rounded-md px-2.5 py-1 text-center sm:inline-block">
            <span className="font-pixel block text-[10px] text-[#fce8a8] whitespace-nowrap">
              Let It Fade
            </span>
          </span>
        </button>

        {/* Interactive Hotspot 2: Art Desk -> Play & Unwind */}
        <button
          type="button"
          onClick={() => onEnterView('play', 'bubbles')}
          onMouseEnter={() => setHovered('play')}
          onFocus={() => setHovered('play')}
          onBlur={() => setHovered(null)}
          onMouseLeave={() => setHovered(null)}
          aria-label="Enter Play & Unwind — cozy creative art desk"
          className="world-hotspot absolute left-[42%] top-[40%] z-20 flex h-[48%] w-[31%] cursor-pointer flex-col items-center justify-end rounded-lg pb-1 focus-visible:outline-2 focus-visible:outline-[#f6cf70]"
        >
          <span className="world-signpost hidden rounded-md px-2.5 py-1 text-center sm:inline-block">
            <span className="font-pixel block text-[10px] text-[#f5b89a] whitespace-nowrap">
              Play &amp; Unwind
            </span>
          </span>
        </button>

        {/* Interactive Hotspot 3: Glass Jar -> Gratitude Jar */}
        <button
          type="button"
          onClick={() => onEnterView('jar')}
          onMouseEnter={() => setHovered('jar')}
          onFocus={() => setHovered('jar')}
          onBlur={() => setHovered(null)}
          onMouseLeave={() => setHovered(null)}
          aria-label="Enter Gratitude Jar — moonlit shelf"
          className="world-hotspot absolute left-[74%] top-[36%] z-20 flex h-[52%] w-[21%] cursor-pointer flex-col items-center justify-end rounded-lg pb-1 focus-visible:outline-2 focus-visible:outline-[#f6cf70]"
        >
          <span className="world-signpost hidden rounded-md px-2.5 py-1 text-center sm:inline-block">
            <span className="font-pixel block text-[10px] text-[#cbbcf6] whitespace-nowrap">
              Gratitude Jar
            </span>
          </span>
        </button>
      </div>

      {/* Diegetic hover caption on desktop + effortless mobile wooden signposts */}
      <div className="hidden text-center sm:block">
        <p className="text-sm text-[#e8d8b7]/90" aria-live="polite">
          {hoverCue}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:hidden" aria-label="Sanctuary areas">
        <button
          type="button"
          onClick={() => {
            audioEngine.playChime(587.33);
            onEnterView('fade');
          }}
          className="world-signpost rounded-md px-2 py-2.5 text-center cursor-pointer"
        >
          <span className="font-pixel block text-[10px] text-[#fce8a8]">Let It Fade</span>
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playChime(523.25);
            onEnterView('play', 'bubbles');
          }}
          className="world-signpost rounded-md px-2 py-2.5 text-center cursor-pointer"
        >
          <span className="font-pixel block text-[10px] text-[#f5b89a]">Play</span>
        </button>
        <button
          type="button"
          onClick={() => {
            audioEngine.playChime(659.25);
            onEnterView('jar');
          }}
          className="world-signpost rounded-md px-2 py-2.5 text-center cursor-pointer"
        >
          <span className="font-pixel block text-[10px] text-[#cbbcf6]">Jar</span>
        </button>
      </div>
    </div>
  );
}
