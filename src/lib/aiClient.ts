import type {
  MoodId,
  AiRecommendation,
  AiAffirmationsResponse,
  AiDoodlePromptResponse,
} from './types';
import {
  getFallbackAffirmations,
  getFallbackDoodlePrompt,
  getFallbackRecommendation,
} from './fallbacks';

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export async function fetchMoodRecommendation(
  mood: MoodId
): Promise<AiRecommendation> {
  try {
    return await postJson<AiRecommendation>('/api/ai/recommend', { mood });
  } catch {
    return getFallbackRecommendation(mood);
  }
}

export async function fetchAffirmations(
  mood: MoodId,
  worry: string,
  allowWorryContext: boolean
): Promise<AiAffirmationsResponse> {
  try {
    return await postJson<AiAffirmationsResponse>('/api/ai/affirmations', {
      mood,
      worry: allowWorryContext ? worry : undefined,
      allowWorryContext,
    });
  } catch {
    return getFallbackAffirmations(mood);
  }
}

export async function fetchDoodlePrompt(
  mood: MoodId,
  previousPrompt?: string
): Promise<AiDoodlePromptResponse> {
  try {
    return await postJson<AiDoodlePromptResponse>('/api/ai/doodle-prompt', {
      mood,
      previousPrompt,
    });
  } catch {
    return getFallbackDoodlePrompt(mood, previousPrompt);
  }
}
