import type {
  MoodId,
  AiRecommendation,
  AiAffirmationsResponse,
  AiDoodlePromptResponse,
} from './types.ts';

export const FALLBACK_RECOMMENDATIONS: Record<MoodId, Omit<AiRecommendation, 'source'>> = {
  tired: {
    activityId: 'fade',
    title: 'Try a 1-minute Let It Fade pause',
    message:
      'When your energy is low, you do not have to push harder. Put on soft rain and let a quiet minute do the lifting.',
  },
  overwhelmed: {
    activityId: 'bubbles',
    title: 'Pop a few gentle bubbles in Play & Unwind',
    message:
      'No decisions, no timers, no tabs to sort—just a couple of minutes clearing space with soft pastel bubbles.',
  },
  anxious: {
    activityId: 'fade',
    title: 'Step into Let It Fade',
    message:
      'Set one loud thought inside the glowing star and watch it dim while you take a few slow, easy breaths.',
  },
  low: {
    activityId: 'jar',
    title: 'Visit your Gratitude Jar',
    message:
      'Revisit one small good moment you tucked away, or jot down something tiny—even warm socks or finished coffee counts.',
  },
  calm: {
    activityId: 'colour',
    title: 'Unwind with Colour Your World',
    message:
      'Since things feel steady right now, enjoy a quiet little scene and fill it with soft twilight colours.',
  },
  hopeful: {
    activityId: 'doodle',
    title: 'Sketch something playful in Doodle Away',
    message:
      'Keep that warm spark going with a low-pressure prompt and a few minutes of imperfect, fun doodling.',
  },
};

export const FALLBACK_AFFIRMATIONS: Record<MoodId, string[]> = {
  tired: [
    'Resting for a minute is still part of moving forward.',
    'You do not have to finish everything before you pause.',
    'Even a small exhale counts as taking care of yourself.',
    'Tomorrow has space for what did not get done tonight.',
  ],
  overwhelmed: [
    'You only have to meet this one minute right now.',
    'It is okay to set your to-do list down for a brief pause.',
    'Unfinished tasks do not decide your worth as a person.',
    'One slow breath can make a crowded mind a little roomier.',
  ],
  anxious: [
    'A busy mind is not a promise that something bad will happen.',
    'You are allowed to take this moment one gentle step at a time.',
    'This feeling is passing weather, not the whole sky.',
    'You do not need every answer tonight.',
  ],
  low: [
    'Quiet, heavy days are allowed to be simple and slow.',
    'You are doing enough by simply making it through today.',
    'Small comforts still count, even when everything feels muted.',
    'Warmth and lighter moments will find their way back.',
  ],
  calm: [
    'Enjoy this quiet pocket of steadiness while it is here.',
    'You are allowed to simply appreciate a peaceful minute.',
    'Small pauses like this help keep your days gentle.',
    'Carry a bit of this softness into whatever comes next.',
  ],
  hopeful: [
    'Notice the spark you feel right now—it belongs to you.',
    'Small steps are quietly building toward good things.',
    'Let yourself enjoy being proud of how far you have come.',
    'You are allowed to look forward to gentle days ahead.',
  ],
};

export const FALLBACK_DOODLE_PROMPTS: Record<
  MoodId,
  Array<{ prompt: string; tip: string }>
> = {
  tired: [
    {
      prompt: 'A sleepy cloud wearing a tiny knitted scarf',
      tip: 'Use big soft loops—no neat lines needed.',
    },
    {
      prompt: 'A cozy mug of something warm resting by a crescent moon',
      tip: 'Try drawing the steam as wiggly lavender ribbons.',
    },
    {
      prompt: 'A cat curled up inside an oversized teacup',
      tip: 'Start with two gentle circles and add floppy ears.',
    },
  ],
  overwhelmed: [
    {
      prompt: 'A tiny paper boat floating on calm pastel waves',
      tip: 'Fill the whole sky with slow, sweeping horizontal strokes.',
    },
    {
      prompt: 'A quiet garden bench under drifting starlight',
      tip: 'Tap gentle dots with the pixel brush to scatter stars.',
    },
    {
      prompt: 'A neat row of three mismatched potted plants',
      tip: 'Keep it playful—wobbly leaves look the cosiest.',
    },
  ],
  anxious: [
    {
      prompt: 'A friendly snail carrying a glowing lantern shell',
      tip: 'Draw one slow spiral in the middle and build outward.',
    },
    {
      prompt: 'Soft raindrop umbrellas sheltering tiny sprouts',
      tip: 'Repeat simple curve shapes to give your hands a rhythm.',
    },
    {
      prompt: 'A floating island with one round tree and a swing',
      tip: 'Mix dusty pink and soft mint for a dreamy feel.',
    },
  ],
  low: [
    {
      prompt: 'A window looking out at a gentle purple night sky',
      tip: 'Add one tiny warm yellow lamp on the sill.',
    },
    {
      prompt: 'A small bird perched on a crescent moon',
      tip: 'Round, simple silhouettes feel comforting to sketch.',
    },
    {
      prompt: 'A little jar holding five glowing fireflies',
      tip: 'Try the glow brush for soft warm dots inside the jar.',
    },
  ],
  calm: [
    {
      prompt: 'A sleeping fox nestled beneath lavender blossoms',
      tip: 'Layer soft lilac dots around the edges.',
    },
    {
      prompt: 'A cozy mushroom house with round lit windows',
      tip: 'Give the roof bright cream polka dots.',
    },
    {
      prompt: 'Constellations shaped like your favorite snack',
      tip: 'Connect star dots with thin golden lines.',
    },
  ],
  hopeful: [
    {
      prompt: 'A sprouting flower growing between stepping stones',
      tip: 'Use honey gold for a cheerful little glow behind the petals.',
    },
    {
      prompt: 'A paper airplane trailing tiny confetti stars',
      tip: 'Let the trail curve all the way across the canvas.',
    },
    {
      prompt: 'A hilltop bicycle parked under pastel twilight clouds',
      tip: 'Imperfect wheels give sketches extra charm.',
    },
  ],
};

export function getFallbackRecommendation(mood: MoodId): AiRecommendation {
  return { ...FALLBACK_RECOMMENDATIONS[mood], source: 'fallback' };
}

export function getFallbackAffirmations(mood: MoodId): AiAffirmationsResponse {
  return { affirmations: [...FALLBACK_AFFIRMATIONS[mood]], source: 'fallback' };
}

export function getFallbackDoodlePrompt(
  mood: MoodId,
  previousPrompt?: string
): AiDoodlePromptResponse {
  const pool = FALLBACK_DOODLE_PROMPTS[mood];
  const filtered = previousPrompt
    ? pool.filter((item) => item.prompt !== previousPrompt)
    : pool;
  const list = filtered.length > 0 ? filtered : pool;
  const choice = list[Math.floor(Math.random() * list.length)];
  return { ...choice, source: 'fallback' };
}
