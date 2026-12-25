export type SanctuaryView = 'home' | 'fade' | 'play' | 'jar';

export type PlayGameId = 'bubbles' | 'colour' | 'doodle';

export type MoodId =
  | 'tired'
  | 'overwhelmed'
  | 'anxious'
  | 'low'
  | 'calm'
  | 'hopeful';

export interface MoodOption {
  id: MoodId;
  label: string;
  description: string;
  color: string;
}

export type SoundTrackId = 'rain' | 'ocean' | 'night' | 'music' | 'silence';

export interface SoundTrackOption {
  id: SoundTrackId;
  label: string;
  subtitle: string;
}

export type NoteColorId = 'cream' | 'blush' | 'lavender' | 'mint' | 'gold' | 'sky';

export interface GratitudeNote {
  id: string;
  text: string;
  color: NoteColorId;
  createdAt: string;
}

export interface AiRecommendation {
  activityId: 'fade' | 'bubbles' | 'colour' | 'doodle' | 'jar';
  title: string;
  message: string;
  source: 'gemini' | 'fallback';
}

export interface AiAffirmationsResponse {
  affirmations: string[];
  source: 'gemini' | 'fallback';
}

export interface AiDoodlePromptResponse {
  prompt: string;
  tip: string;
  source: 'gemini' | 'fallback';
}

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'tired',
    label: 'Tired',
    description: 'Running on low battery',
    color: '#c4b5fd',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    description: 'Too many tabs open',
    color: '#e9a6c6',
  },
  {
    id: 'anxious',
    label: 'Anxious',
    description: 'Mind moving a bit fast',
    color: '#f6d27a',
  },
  {
    id: 'low',
    label: 'Low',
    description: 'Quiet, heavy kind of day',
    color: '#93c5fd',
  },
  {
    id: 'calm',
    label: 'Calm',
    description: 'Steady and okay',
    color: '#a7f3d0',
  },
  {
    id: 'hopeful',
    label: 'Hopeful',
    description: 'A gentle spark today',
    color: '#fde68a',
  },
];

export const SOUND_TRACKS: SoundTrackOption[] = [
  { id: 'rain', label: 'Soft Rain', subtitle: 'Quiet drops on glass' },
  { id: 'ocean', label: 'Ocean Waves', subtitle: 'Slow evening tide' },
  { id: 'night', label: 'Night Ambience', subtitle: 'Breeze & distant crickets' },
  { id: 'music', label: 'Soft Keys', subtitle: 'Dreamy ambient chords' },
  { id: 'silence', label: 'Silence', subtitle: 'Just the quiet room' },
];

export const NOTE_COLORS: {
  id: NoteColorId;
  label: string;
  bg: string;
  border: string;
  fold: string;
  text: string;
}[] = [
  {
    id: 'cream',
    label: 'Moon Cream',
    bg: '#f7efd8',
    border: '#d6c59f',
    fold: '#e8dbb8',
    text: '#382f22',
  },
  {
    id: 'blush',
    label: 'Dusty Pink',
    bg: '#f4cde0',
    border: '#c98faa',
    fold: '#e6b2cc',
    text: '#3a2230',
  },
  {
    id: 'lavender',
    label: 'Lavender',
    bg: '#d9cef8',
    border: '#9e8fd4',
    fold: '#c3b5ec',
    text: '#292140',
  },
  {
    id: 'mint',
    label: 'Soft Mint',
    bg: '#c7ecdc',
    border: '#89bfa8',
    fold: '#addbc6',
    text: '#1f362d',
  },
  {
    id: 'gold',
    label: 'Star Gold',
    bg: '#f9e3a3',
    border: '#caa958',
    fold: '#edd082',
    text: '#3b2f13',
  },
  {
    id: 'sky',
    label: 'Night Mist',
    bg: '#c9def9',
    border: '#88a9d6',
    fold: '#b1ccf0',
    text: '#1d2d45',
  },
];

export const PASTEL_PALETTE: { hex: string; name: string }[] = [
  { hex: '#f4eefc', name: 'Moonlight Cream' },
  { hex: '#f9e3a3', name: 'Warm Starlight' },
  { hex: '#f6d27a', name: 'Honey Gold' },
  { hex: '#f8b89b', name: 'Peach Glow' },
  { hex: '#e9a6c6', name: 'Dusty Pink' },
  { hex: '#d8b4fe', name: 'Soft Lilac' },
  { hex: '#b6a4f0', name: 'Twilight Lavender' },
  { hex: '#93c5fd', name: 'Sky Periwinkle' },
  { hex: '#99e2d0', name: 'Seafoam Mint' },
  { hex: '#b8e0a8', name: 'Garden Sage' },
  { hex: '#6c5aa3', name: 'Dusk Plum' },
  { hex: '#34275b', name: 'Midnight Indigo' },
  { hex: '#231a40', name: 'Deep Violet' },
  { hex: '#140f26', name: 'Ink Night' },
];
