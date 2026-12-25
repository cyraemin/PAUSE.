import type { MoodId } from '../lib/types';

/**
 * Cute pixel-art mood companions inspired by cozy diary icons.
 */
export function PixelMoodIcon({ mood }: { mood: MoodId }) {
  switch (mood) {
    case 'tired':
      return (
        <svg viewBox="0 0 24 24" className="pixel-art h-8 w-8" aria-hidden="true">
          <rect x="6" y="10" width="12" height="7" fill="#cbbcf6" />
          <rect x="8" y="7" width="8" height="3" fill="#e7ddfb" />
          <rect x="4" y="12" width="16" height="4" fill="#b19ef5" />
          <rect x="8" y="13" width="3" height="1" fill="#231a40" />
          <rect x="13" y="13" width="3" height="1" fill="#231a40" />
          <rect x="17" y="4" width="4" height="1" fill="#fce8a8" />
          <rect x="18" y="5" width="2" height="1" fill="#fce8a8" />
          <rect x="17" y="6" width="4" height="1" fill="#fce8a8" />
        </svg>
      );
    case 'overwhelmed':
      return (
        <svg viewBox="0 0 24 24" className="pixel-art h-8 w-8" aria-hidden="true">
          <rect x="6" y="10" width="12" height="7" fill="#e8a2be" />
          <rect x="8" y="7" width="8" height="3" fill="#fad6c2" />
          <rect x="4" y="12" width="16" height="4" fill="#d991ae" />
          <rect x="8" y="12" width="2" height="2" fill="#2d1930" />
          <rect x="14" y="12" width="2" height="2" fill="#2d1930" />
          <rect x="10" y="15" width="4" height="1" fill="#2d1930" />
          <rect x="5" y="5" width="2" height="2" fill="#fce8a8" />
          <rect x="18" y="5" width="2" height="2" fill="#cbbcf6" />
        </svg>
      );
    case 'anxious':
      return (
        <svg viewBox="0 0 24 24" className="pixel-art h-8 w-8" aria-hidden="true">
          <rect x="10" y="3" width="4" height="18" fill="#f6cf70" />
          <rect x="4" y="9" width="16" height="6" fill="#f6cf70" />
          <rect x="7" y="6" width="10" height="12" fill="#fce8a8" />
          <rect x="9" y="11" width="2" height="2" fill="#3a2810" />
          <rect x="13" y="11" width="2" height="2" fill="#3a2810" />
          <rect x="11" y="14" width="2" height="1" fill="#3a2810" />
        </svg>
      );
    case 'low':
      return (
        <svg viewBox="0 0 24 24" className="pixel-art h-8 w-8" aria-hidden="true">
          <rect x="6" y="8" width="12" height="7" fill="#8ec5eb" />
          <rect x="8" y="6" width="8" height="2" fill="#c7e5f7" />
          <rect x="4" y="10" width="16" height="4" fill="#78b1db" />
          <rect x="8" y="11" width="2" height="1" fill="#1d2d45" />
          <rect x="14" y="11" width="2" height="1" fill="#1d2d45" />
          <rect x="10" y="13" width="4" height="1" fill="#1d2d45" />
          <rect x="8" y="17" width="2" height="3" fill="#c7e5f7" />
          <rect x="14" y="18" width="2" height="3" fill="#c7e5f7" />
        </svg>
      );
    case 'calm':
      return (
        <svg viewBox="0 0 24 24" className="pixel-art h-8 w-8" aria-hidden="true">
          <rect x="8" y="4" width="8" height="16" fill="#96c7a7" />
          <rect x="6" y="6" width="12" height="12" fill="#89bd9c" />
          <rect x="9" y="10" width="2" height="2" fill="#1a3a32" />
          <rect x="13" y="10" width="2" height="2" fill="#1a3a32" />
          <rect x="10" y="14" width="4" height="1" fill="#1a3a32" />
          <rect x="7" y="13" width="2" height="1" fill="#e8a2be" />
          <rect x="15" y="13" width="2" height="1" fill="#e8a2be" />
        </svg>
      );
    case 'hopeful':
      return (
        <svg viewBox="0 0 24 24" className="pixel-art h-8 w-8" aria-hidden="true">
          <rect x="11" y="14" width="2" height="7" fill="#96c7a7" />
          <rect x="13" y="16" width="3" height="2" fill="#96c7a7" />
          <rect x="8" y="5" width="8" height="9" fill="#fce8a8" />
          <rect x="6" y="7" width="12" height="5" fill="#f6cf70" />
          <rect x="9" y="8" width="2" height="2" fill="#3a2810" />
          <rect x="13" y="8" width="2" height="2" fill="#3a2810" />
          <rect x="10" y="11" width="4" height="1" fill="#3a2810" />
        </svg>
      );
  }
}

/**
 * Glowing pixel-art wishing star used inside Let It Fade.
 */
export function GlowingStarShape({ opacity = 1 }: { opacity?: number }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className="pixel-art h-full w-full drop-shadow-[0_0_26px_rgba(246,207,112,0.58)]"
      style={{ opacity }}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" fill="#f6cf70" opacity="0.22" />
      <circle cx="32" cy="32" r="21" fill="#f5b89a" opacity="0.16" />
      <rect x="28" y="4" width="8" height="56" fill="#e5b860" />
      <rect x="6" y="26" width="52" height="12" fill="#e5b860" />
      <rect x="14" y="16" width="36" height="32" fill="#f6cf70" />
      <rect x="18" y="12" width="28" height="40" fill="#f6cf70" />
      <rect x="10" y="22" width="44" height="20" fill="#f6cf70" />
      <rect x="20" y="18" width="24" height="28" fill="#fce8a8" />
      <rect x="16" y="24" width="32" height="16" fill="#fce8a8" />
      <rect x="24" y="22" width="16" height="20" fill="#fff8e0" />
    </svg>
  );
}
